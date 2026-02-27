from database.db import db
from datetime import datetime

collection = db["disputes"]

def create_dispute(transaction_id, reason):
    dispute = {
        "transaction_id": transaction_id,
        "reason": reason,
        "status": "PENDING_VERIFICATION",
        "created_at": datetime.utcnow(),
        "resolved_at": None
    }

    result = collection.insert_one(dispute)
    return str(result.inserted_id)


def get_dispute(transaction_id):
    return collection.find_one({"transaction_id": transaction_id})


def update_dispute_status(transaction_id, status):
    update_data = {"status": status}

    if status in ["RESOLVED_REFUND", "CLOSED", "REFUND_FAILED"]:
        update_data["resolved_at"] = datetime.utcnow()

    collection.update_one(
        {"transaction_id": transaction_id},
        {"$set": update_data}
    )


def get_user_disputes(user_email, limit=50):
    """
    Fetch all disputes for a user's transactions.
    """
    # Import here to avoid circular dependency
    from models.transaction_model import get_user_transactions
    
    # Get user's transaction IDs
    user_transactions = get_user_transactions(user_email, limit=200)
    transaction_ids = [txn['transaction_id'] for txn in user_transactions]
    
    if not transaction_ids:
        return []
    
    # Get disputes for those transactions
    disputes = collection.find({
        "transaction_id": {"$in": transaction_ids}
    }).sort("created_at", -1).limit(limit)
    
    result = []
    for dispute in disputes:
        dispute['_id'] = str(dispute['_id'])
        result.append(dispute)
    
    return result


def get_all_disputes(limit=100):
    """
    Fetch all disputes (for admin/testing).
    """
    disputes = collection.find().sort("created_at", -1).limit(limit)
    
    result = []
    for dispute in disputes:
        dispute['_id'] = str(dispute['_id'])
        result.append(dispute)
    
    return result