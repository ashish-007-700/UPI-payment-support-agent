from services.bank_service import check_bank_status
from services.merchant_service import check_merchant_status
from services.refund_service import process_refund
from utils.decision_matrix import decide
from models.dispute_model import update_dispute_status
from models.log_model import create_log
from models.transaction_model import get_transaction
from concurrent.futures import ThreadPoolExecutor


def verify_dispute(transaction_id):
    """
    Main verification orchestrator for dispute resolution.
    
    Args:
        transaction_id: Transaction ID to verify
        
    Returns:
        dict: Verification result with decision and status
    """

    try:
        # Step 1: Get bank & merchant verification data concurrently
        with ThreadPoolExecutor(max_workers=2) as executor:
            bank_future = executor.submit(check_bank_status, transaction_id)
            merchant_future = executor.submit(check_merchant_status, transaction_id)
            bank_data = bank_future.result()
            merchant_data = merchant_future.result()

        # FALLBACK: If external APIs fail, use local transaction data
        used_local_fallback = False
        if not bank_data or not merchant_data:
            print(f"⚠️ External APIs unavailable. Using local transaction data.")
            used_local_fallback = True
            local_txn = get_transaction(transaction_id)
            
            if local_txn:
                # Mock bank data from local transaction
                if not bank_data:
                    bank_data = {
                        "transaction_id": local_txn["transaction_id"],
                        "status": local_txn["status"],  # DEBITED or NOT_DEBITED
                        "amount": local_txn["amount"],
                        "sender_upi": local_txn["sender_upi"],
                        "receiver_upi": local_txn["receiver_upi"],
                        "timestamp": str(local_txn.get("created_at", ""))
                    }
                
                # Mock merchant data based on transaction status
                if not merchant_data:
                    # If DEBITED, assume merchant should have received (but didn't per dispute)
                    # If NOT_DEBITED, merchant definitely didn't receive
                    payment_status = "NOT_RECEIVED" if local_txn["status"] == "DEBITED" else "NOT_RECEIVED"
                    merchant_data = {
                        "transaction_id": local_txn["transaction_id"],
                        "payment_status": payment_status,
                        "amount": local_txn["amount"],
                        "order_status": "PENDING"
                    }

        print(f"Bank Data: {bank_data}")
        print(f"Merchant Data: {merchant_data}")

        create_log(
            transaction_id,
            "VERIFICATION_STARTED",
            f"Bank: {bank_data.get('status') if bank_data else 'ERROR'}, Merchant: {merchant_data.get('payment_status') if merchant_data else 'ERROR'}"
        )

        # Step 2: AI Decision
        decision = decide(bank_data, merchant_data)
        print(f"Decision: {decision}")

        # Step 3: Execute based on decision
        result = {
            "transaction_id": transaction_id,
            "decision": decision,
            "bank_data": bank_data,
            "merchant_data": merchant_data
        }

        if decision == "REFUND":
            amount = bank_data.get("amount") if bank_data else 0
            refund_result = process_refund(transaction_id, amount, use_local=used_local_fallback)
            print(f"Refund Result: {refund_result}")

            if refund_result.get("success"):
                update_dispute_status(transaction_id, "RESOLVED_REFUND")
                result["refund_status"] = "SUCCESS"
                result["refund_id"] = refund_result.get("refund_id")
            else:
                update_dispute_status(transaction_id, "REFUND_FAILED")
                result["refund_status"] = "FAILED"
                result["refund_error"] = refund_result.get("message")

        elif decision == "NO_REFUND":
            update_dispute_status(transaction_id, "CLOSED")
            result["resolution"] = "Dispute rejected - transaction valid"

        else:  # MANUAL_REVIEW
            update_dispute_status(transaction_id, "MANUAL_REVIEW")
            result["resolution"] = "Requires manual review"

        create_log(
            transaction_id,
            "VERIFICATION_COMPLETED",
            f"Decision: {decision}"
        )
        
        return result

    except Exception as e:
        print(f"Verification Error: {str(e)}")
        update_dispute_status(transaction_id, "MANUAL_REVIEW")
        
        return {
            "transaction_id": transaction_id,
            "decision": "MANUAL_REVIEW",
            "error": str(e),
            "resolution": "Error occurred - manual review required"
        }
