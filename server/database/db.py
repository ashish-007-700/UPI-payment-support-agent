from pymongo import MongoClient
from config import Config

# MongoDB connection
client = MongoClient(Config.MONGO_URI)
db = client[Config.DB_NAME]

# --- Member 2 collections (Mock Bank & Merchant) ---
bank_transactions_col = db["bank_transactions"]
merchant_orders_col = db["merchant_orders"]


def get_db():
    """Return the database instance."""
    return db


def test_connection():
    """Test if MongoDB connection is alive."""
    try:
        client.admin.command("ping")
        return {"status": "connected", "database": Config.DB_NAME}
    except Exception as e:
        return {"status": "failed", "error": str(e)}
