from database.db import db

# Check transactions collection
transactions_collection = db["transactions"]

print("=" * 60)
print("CHECKING TRANSACTIONS COLLECTION")
print("=" * 60)

# Count documents
count = transactions_collection.count_documents({})
print(f"\n📊 Total documents in 'transactions' collection: {count}")

# Get all transactions
if count > 0:
    print("\n💳 Transactions found:")
    for txn in transactions_collection.find().limit(10):
        print(f"\n  Transaction ID: {txn.get('transaction_id')}")
        print(f"  Sender: {txn.get('sender_upi')}")
        print(f"  Receiver: {txn.get('receiver_upi')}")
        print(f"  Amount: ₹{txn.get('amount')}")
        print(f"  Status: {txn.get('status')}")
else:
    print("\n⚠️  No transactions found in collection")

# List all collections in database
print(f"\n📂 All collections in database:")
for collection_name in db.list_collection_names():
    doc_count = db[collection_name].count_documents({})
    print(f"  • {collection_name}: {doc_count} documents")
