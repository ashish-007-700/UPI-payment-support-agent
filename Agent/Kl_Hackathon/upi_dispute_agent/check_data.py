"""
Quick script to check what users and data exist in the database
"""
from models.transaction_model import get_all_transactions
from models.dispute_model import get_all_disputes
from database.db import db

print("\n" + "="*60)
print("DATABASE DATA CHECK")
print("="*60)

# Check users
users_collection = db["users"]
users = list(users_collection.find({}, {"email": 1, "name": 1, "user_id": 1, "_id": 0}).limit(10))
print(f"\n📧 REGISTERED USERS ({len(users)}):")
for user in users:
    print(f"   • {user.get('email')} (Name: {user.get('name')}, ID: {user.get('user_id')})")

# Check transactions
all_transactions = get_all_transactions(100)
print(f"\n💳 ALL TRANSACTIONS ({len(all_transactions)}):")
if len(all_transactions) == 0:
    print("   ⚠️  No transactions found in database!")
else:
    # Group by sender_upi
    by_sender = {}
    for txn in all_transactions:
        sender = txn.get('sender_upi', 'Unknown')
        if sender not in by_sender:
            by_sender[sender] = []
        by_sender[sender].append(txn)
    
    for sender, txns in by_sender.items():
        print(f"\n   From: {sender}")
        for txn in txns[:3]:  # Show first 3
            print(f"      - {txn.get('transaction_id')}: ₹{txn.get('amount')} to {txn.get('receiver_upi')} ({txn.get('status')})")
        if len(txns) > 3:
            print(f"      ... and {len(txns) - 3} more")

# Check disputes
all_disputes = get_all_disputes(100)
print(f"\n⚠️  ALL DISPUTES ({len(all_disputes)}):")
if len(all_disputes) == 0:
    print("   ✓ No disputes found")
else:
    for dispute in all_disputes[:5]:
        print(f"   • {dispute.get('transaction_id')}: {dispute.get('status')} - {dispute.get('reason')[:50]}...")

print("\n" + "="*60)
print("RECOMMENDATION:")
print("="*60)

if len(users) > 0:
    test_user = users[0]
    print(f"\n1. Login with: {test_user.get('email')}")
    
    # Check if this user has transactions
    user_email = test_user.get('email')
    username = user_email.split('@')[0]
    user_upi = f"{username}@upi"
    
    user_txns = [t for t in all_transactions if user_upi in [t.get('sender_upi'), t.get('receiver_upi')]]
    
    if len(user_txns) == 0:
        print(f"   ⚠️  This user has NO transactions!")
        print(f"\n2. Create test transactions for: {user_upi}")
        print(f"\n   Run this in PowerShell:")
        print(f"""
   cd "c:\\Users\\nbhuv\\OneDrive\\Desktop\\Hack\\Agent\\Kl_Hackathon\\upi_dispute_agent"
   python -c "from models.transaction_model import create_transaction; tid = create_transaction({{'sender_upi': '{user_upi}', 'receiver_upi': 'merchant@upi', 'amount': 500, 'status': 'DEBITED'}}); print(f'Created: {{tid}}')"
        """)
    else:
        print(f"   ✓ This user has {len(user_txns)} transaction(s)")
        print("\n2. The data should appear on the dashboard!")

print("\n" + "="*60 + "\n")
