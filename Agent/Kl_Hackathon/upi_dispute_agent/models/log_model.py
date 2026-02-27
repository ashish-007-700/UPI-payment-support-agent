from datetime import datetime
from database.db import db

collection = db["logs"]

def create_log(transaction_id, action, details):
    log = {
        "transaction_id": transaction_id,
        "action": action,
        "details": details,
        "timestamp": datetime.utcnow()
    }

    collection.insert_one(log)