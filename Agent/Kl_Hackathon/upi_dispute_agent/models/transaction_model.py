from database.db import db
from datetime import datetime
import uuid

collection = db["transactions"]


# ---------------------------------------------------------
# Create Transaction
# ---------------------------------------------------------
def create_transaction(data):
    """
    Creates a new transaction.
    Generates transaction_id internally.
    """

    # Generate unique business transaction ID
    transaction_id = f"TXN{uuid.uuid4().hex[:6].upper()}"

    transaction = {
        "transaction_id": transaction_id,
        "sender_upi": data.get("sender_upi"),
        "receiver_upi": data.get("receiver_upi"),
        "amount": data.get("amount"),
        "status": data.get("status", "DEBITED"),  # Align with dispute logic
        "created_at": datetime.utcnow(),
        "is_disputed": False,
        "refund_status": None,
        "refund_id": None
    }

    collection.insert_one(transaction)

    return transaction_id


# ---------------------------------------------------------
# Get Transaction
# ---------------------------------------------------------
def get_transaction(transaction_id):
    """
    Fetch a transaction by transaction_id.
    """
    if not transaction_id:
        return None

    return collection.find_one({"transaction_id": transaction_id})


# ---------------------------------------------------------
# Mark Transaction as Disputed
# ---------------------------------------------------------
def mark_as_disputed(transaction_id):
    """
    Marks transaction as disputed.
    """
    result = collection.update_one(
        {"transaction_id": transaction_id},
        {"$set": {"is_disputed": True}}
    )

    return result.modified_count > 0


# ---------------------------------------------------------
# Update Transaction Status
# ---------------------------------------------------------
def update_transaction_status(transaction_id, new_status):
    """
    Updates transaction status (DEBITED, REFUNDED, etc.)
    """
    result = collection.update_one(
        {"transaction_id": transaction_id},
        {"$set": {"status": new_status}}
    )

    return result.modified_count > 0


# ---------------------------------------------------------
# Get User Transactions
# ---------------------------------------------------------
def get_user_transactions(user_email, limit=50):
    """
    Fetch all transactions for a user (as sender or receiver).
    Returns list sorted by created_at descending.
    """
    # Extract username from email and create flexible pattern matching
    # This matches any UPI ID containing the username (e.g., "rahul@paytm", "rahul@upi", etc.)
    username = user_email.split('@')[0]
    
    transactions = collection.find({
        "$or": [
            {"sender_upi": {"$regex": f"^{username}@", "$options": "i"}},
            {"receiver_upi": {"$regex": f"^{username}@", "$options": "i"}}
        ]
    }).sort("created_at", -1).limit(limit)
    
    result = []
    for txn in transactions:
        txn['_id'] = str(txn['_id'])  # Convert ObjectId to string
        result.append(txn)
    
    return result


# ---------------------------------------------------------
# Get All Transactions (for testing/admin)
# ---------------------------------------------------------
def get_all_transactions(limit=100):
    """
    Fetch all transactions.
    """
    transactions = collection.find().sort("created_at", -1).limit(limit)
    
    result = []
    for txn in transactions:
        txn['_id'] = str(txn['_id'])
        result.append(txn)
    
    return result