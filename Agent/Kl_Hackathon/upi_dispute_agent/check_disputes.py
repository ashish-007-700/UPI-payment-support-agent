from database.db import db
from models.transaction_model import get_user_transactions
from models.dispute_model import get_all_disputes

print("=" * 60)
print("CHECKING DATABASE STATE")
print("=" * 60)

# Check disputes collection
disputes_collection = db["disputes"]
all_disputes = list(disputes_collection.find())
print(f"\n1. Total disputes in database: {len(all_disputes)}")
for i, dispute in enumerate(all_disputes, 1):
    print(f"\nDispute {i}:")
    print(f"  Transaction ID: {dispute.get('transaction_id')}")
    print(f"  Status: {dispute.get('status')}")
    print(f"  Reason: {dispute.get('reason')}")
    print(f"  Created: {dispute.get('created_at')}")

# Check transactions for specific user
print("\n" + "=" * 60)
user_email = "client@gmail.com"
print(f"2. Transactions for {user_email}:")
user_txns = get_user_transactions(user_email, limit=50)
print(f"   Total: {len(user_txns)}")
for txn in user_txns:
    print(f"   - {txn['transaction_id']}: {txn['sender_upi']} -> {txn['receiver_upi']}, Status: {txn['status']}, Disputed: {txn.get('is_disputed', False)}")

# Check if disputes match user transactions
print("\n" + "=" * 60)
print("3. Matching disputes to user transactions:")
txn_ids = [txn['transaction_id'] for txn in user_txns]
print(f"   User transaction IDs: {txn_ids}")
matching_disputes = [d for d in all_disputes if d.get('transaction_id') in txn_ids]
print(f"   Matching disputes: {len(matching_disputes)}")
for dispute in matching_disputes:
    print(f"   - {dispute.get('transaction_id')}: {dispute.get('status')}")

# Check the actual query used by get_user_disputes
print("\n" + "=" * 60)
print("4. Testing get_user_disputes function:")
from models.dispute_model import get_user_disputes
user_disputes = get_user_disputes(user_email, limit=50)
print(f"   Result: {len(user_disputes)} disputes")
for dispute in user_disputes:
    print(f"   - {dispute.get('transaction_id')}: {dispute.get('status')}")

print("\n" + "=" * 60)
