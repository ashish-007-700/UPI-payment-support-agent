from datetime import datetime, timezone
from database.db import bank_transactions_col


class BankTransaction:
    """
    Represents a bank-side UPI transaction record.
    This is what the bank "knows" about a transaction.
    """

    VALID_STATUSES = ["DEBITED", "NOT_DEBITED", "PENDING", "FAILED"]

    @staticmethod
    def create(data):
        """Insert a new bank transaction record."""
        document = {
            "transaction_id": data["transaction_id"],
            "sender_account": data.get("sender_account", "XXXX1234"),
            "receiver_account": data.get("receiver_account", "XXXX5678"),
            "sender_upi": data.get("sender_upi", "customer@upi"),
            "receiver_upi": data.get("receiver_upi", "merchant@upi"),
            "amount": float(data["amount"]),
            "currency": data.get("currency", "INR"),
            "status": data.get("status", "PENDING"),  # DEBITED | NOT_DEBITED | PENDING | FAILED
            "transaction_type": data.get("transaction_type", "UPI_PAYMENT"),
            "timestamp": data.get("timestamp", datetime.now(timezone.utc).isoformat()),
            "refund_status": data.get("refund_status", None),  # None | PROCESSING | COMPLETED | FAILED
            "refund_id": data.get("refund_id", None),
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }
        result = bank_transactions_col.insert_one(document)
        document["_id"] = str(result.inserted_id)
        return document

    @staticmethod
    def find_by_transaction_id(transaction_id):
        """Find a bank transaction by its transaction ID."""
        txn = bank_transactions_col.find_one({"transaction_id": transaction_id})
        if txn:
            txn["_id"] = str(txn["_id"])
        return txn

    @staticmethod
    def find_all(filters=None, limit=100):
        """Find all bank transactions with optional filters."""
        query = filters or {}
        transactions = list(bank_transactions_col.find(query).limit(limit))
        for txn in transactions:
            txn["_id"] = str(txn["_id"])
        return transactions

    @staticmethod
    def update_status(transaction_id, new_status):
        """Update the status of a bank transaction."""
        result = bank_transactions_col.update_one(
            {"transaction_id": transaction_id},
            {"$set": {
                "status": new_status,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        return result.modified_count > 0

    @staticmethod
    def update_refund(transaction_id, refund_id, refund_status):
        """Update refund info on a bank transaction."""
        result = bank_transactions_col.update_one(
            {"transaction_id": transaction_id},
            {"$set": {
                "refund_id": refund_id,
                "refund_status": refund_status,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        return result.modified_count > 0

    @staticmethod
    def count(filters=None):
        """Count bank transactions with optional filters."""
        query = filters or {}
        return bank_transactions_col.count_documents(query)
