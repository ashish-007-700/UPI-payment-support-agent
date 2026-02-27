from datetime import datetime, timezone
from database.db import merchant_orders_col


class MerchantOrder:
    """
    Represents a merchant-side payment/order record.
    This is what the merchant "knows" about a transaction.
    """

    VALID_STATUSES = ["RECEIVED", "NOT_RECEIVED", "PENDING"]

    @staticmethod
    def create(data):
        """Insert a new merchant order record."""
        document = {
            "transaction_id": data["transaction_id"],
            "order_id": data.get("order_id", f"ORD{data['transaction_id'][3:]}"),
            "merchant_upi": data.get("merchant_upi", "merchant@upi"),
            "merchant_name": data.get("merchant_name", "Test Merchant"),
            "customer_upi": data.get("customer_upi", "customer@upi"),
            "amount": float(data["amount"]),
            "currency": data.get("currency", "INR"),
            "payment_status": data.get("payment_status", "PENDING"),  # RECEIVED | NOT_RECEIVED | PENDING
            "order_status": data.get("order_status", "PENDING"),  # PENDING | CONFIRMED | CANCELLED
            "acknowledged": data.get("acknowledged", False),
            "timestamp": data.get("timestamp", datetime.now(timezone.utc).isoformat()),
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }
        result = merchant_orders_col.insert_one(document)
        document["_id"] = str(result.inserted_id)
        return document

    @staticmethod
    def find_by_transaction_id(transaction_id):
        """Find a merchant order by transaction ID."""
        order = merchant_orders_col.find_one({"transaction_id": transaction_id})
        if order:
            order["_id"] = str(order["_id"])
        return order

    @staticmethod
    def find_by_order_id(order_id):
        """Find a merchant order by its order ID."""
        order = merchant_orders_col.find_one({"order_id": order_id})
        if order:
            order["_id"] = str(order["_id"])
        return order

    @staticmethod
    def find_all(filters=None, limit=100):
        """Find all merchant orders with optional filters."""
        query = filters or {}
        orders = list(merchant_orders_col.find(query).limit(limit))
        for order in orders:
            order["_id"] = str(order["_id"])
        return orders

    @staticmethod
    def update_payment_status(transaction_id, new_status):
        """Update the payment status of a merchant order."""
        result = merchant_orders_col.update_one(
            {"transaction_id": transaction_id},
            {"$set": {
                "payment_status": new_status,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        return result.modified_count > 0

    @staticmethod
    def acknowledge_receipt(transaction_id):
        """Mark a transaction as acknowledged by the merchant."""
        result = merchant_orders_col.update_one(
            {"transaction_id": transaction_id},
            {"$set": {
                "acknowledged": True,
                "updated_at": datetime.now(timezone.utc).isoformat()
            }}
        )
        return result.modified_count > 0

    @staticmethod
    def count(filters=None):
        """Count merchant orders with optional filters."""
        query = filters or {}
        return merchant_orders_col.count_documents(query)
