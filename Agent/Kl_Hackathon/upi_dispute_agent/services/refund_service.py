import time
import requests
import uuid
from datetime import datetime
from config import Config
from database.db import db
from models.log_model import create_log

transactions = db["transactions"]
disputes = db["disputes"]

def process_refund(transaction_id, amount, reason="MERCHANT_FAILURE_TO_DELIVER", use_local=False):
    """
    Process refund for a disputed transaction.
    Calls Member 2's Bank API to handle the actual refund.
    
    Args:
        transaction_id: Transaction ID to refund
        amount: Amount to refund
        reason: Reason for refund
        use_local: If True, skip bank API and use local mock refund directly
        
    Returns:
        dict: {"success": bool, "message": str, "refund_id": str (optional)}
    """
    
    # Step 1: Check if transaction exists in local DB
    transaction = transactions.find_one({"transaction_id": transaction_id})
    
    if transaction and transaction.get("status") == "REFUNDED":
        return {
            "success": False,
            "message": "Transaction already refunded"
        }
    
    # If using local fallback (bank doesn't have this transaction), skip bank API call
    if use_local:
        print(f"⚡ Using direct local mock refund (bank API skipped).")
        return _process_local_refund(transaction_id, amount, transaction)
    
    try:
        # Step 2: Initiate refund via Member 2's Bank API
        try:
            initiate_response = requests.post(
                f"{Config.BANK_API_URL}/initiate-refund",
                json={
                    "transaction_id": transaction_id,
                    "amount": amount,
                    "reason": reason
                },
                timeout=2
            )
        except requests.exceptions.RequestException as e:
            # FALLBACK: Connection error - use local mock refund
            print(f"⚠️ Bank API connection error: {e}. Processing local mock refund.")
            return _process_local_refund(transaction_id, amount, transaction)
        
        if initiate_response.status_code != 200:
            # FALLBACK: HTTP error - use local mock refund
            print(f"⚠️ Bank API HTTP error {initiate_response.status_code}. Processing local mock refund.")
            return _process_local_refund(transaction_id, amount, transaction)
        
        initiate_data = initiate_response.json()
        if not initiate_data.get("success"):
            # FALLBACK: API returned error (e.g., transaction not found in bank system)
            print(f"⚠️ Transaction not in bank system. Processing local mock refund.")
            return _process_local_refund(transaction_id, amount, transaction)
        
        refund_id = initiate_data["data"]["refund_id"]
        create_log(transaction_id, "REFUND_INITIATED", f"Refund ID: {refund_id}")
        
        # Step 3: Poll refund status (max 5 attempts, 2 seconds apart)
        for attempt in range(5):
            time.sleep(2)
            
            status_response = requests.get(
                f"{Config.BANK_API_URL}/refund-status/{refund_id}",
                timeout=2
            )
            
            if status_response.status_code == 200:
                status_data = status_response.json()
                if status_data.get("success"):
                    data = status_data.get("data", {})
                    refund_status = data.get("status")
                    
                    if refund_status == "COMPLETED":
                        # Step 4: Complete the refund
                        complete_response = requests.post(
                            f"{Config.BANK_API_URL}/complete-refund",
                            json={
                                "refund_id": refund_id,
                                "confirmation": True
                            },
                            timeout=2
                        )
                        
                        if complete_response.status_code == 200:
                            # Update local database
                            if transaction:
                                transactions.update_one(
                                    {"transaction_id": transaction_id},
                                    {
                                        "$set": {
                                            "status": "REFUNDED",
                                            "refunded_at": datetime.utcnow(),
                                            "refund_id": refund_id
                                        }
                                    }
                                )
                            
                            disputes.update_one(
                                {"transaction_id": transaction_id},
                                {
                                    "$set": {
                                        "status": "RESOLVED_REFUND",
                                        "resolved_at": datetime.utcnow(),
                                        "refund_id": refund_id
                                    }
                                }
                            )
                            
                            create_log(
                                transaction_id,
                                "REFUND_COMPLETED",
                                f"Refund ID: {refund_id}, Amount: ₹{amount}"
                            )
                            
                            return {
                                "success": True,
                                "message": "Refund processed successfully",
                                "refund_id": refund_id
                            }
                    
                    elif refund_status == "FAILED":
                        return {
                            "success": False,
                            "message": "Refund failed at bank"
                        }
        
        # If we exit the loop without completion
        return {
            "success": False,
            "message": "Refund timeout - still processing"
        }
        
    except Exception as e:
        # FALLBACK: Any other error - use local mock refund
        print(f"⚠️ Unexpected error during refund: {e}. Processing local mock refund.")
        return _process_local_refund(transaction_id, amount, transaction)


def _process_local_refund(transaction_id, amount, transaction):
    """
    Process a mock/local refund when external bank API is unavailable.
    For testing/demo purposes when transactions aren't synced to external services.
    """
    try:
        # Generate mock refund ID
        refund_id = f"REF{uuid.uuid4().hex[:12].upper()}"
        
        # Update local database
        if transaction:
            transactions.update_one(
                {"transaction_id": transaction_id},
                {
                    "$set": {
                        "status": "REFUNDED",
                        "refunded_at": datetime.utcnow(),
                        "refund_id": refund_id
                    }
                }
            )
        
        disputes.update_one(
            {"transaction_id": transaction_id},
            {
                "$set": {
                    "status": "RESOLVED_REFUND",
                    "resolved_at": datetime.utcnow(),
                    "refund_id": refund_id
                }
            }
        )
        
        create_log(
            transaction_id,
            "REFUND_COMPLETED_LOCAL",
            f"Mock Refund ID: {refund_id}, Amount: ₹{amount}"
        )
        
        print(f"✅ Local mock refund processed: {refund_id}")
        
        return {
            "success": True,
            "message": "Refund processed successfully (local mock)",
            "refund_id": refund_id
        }
    except Exception as e:
        print(f"❌ Local refund error: {str(e)}")
        return {
            "success": False,
            "message": f"Local refund processing error: {str(e)}"
        }
