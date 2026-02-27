"""
Create test transactions for a specific user
Usage: python create_user_transactions.py <email>
Example: python create_user_transactions.py client@gmail.com
"""
import sys
from models.transaction_model import create_transaction

if len(sys.argv) < 2:
    print("❌ Error: Please provide user email")
    print("Usage: python create_user_transactions.py <email>")
    sys.exit(1)

user_email = sys.argv[1]
username = user_email.split('@')[0]
user_upi = f"{username}@upi"

print(f"\n🔨 Creating test transactions for {user_email}...")
print(f"   UPI ID: {user_upi}\n")

# Create 3 test transactions
transactions = [
    {
        'sender_upi': user_upi,
        'receiver_upi': 'merchant@phonepe',
        'amount': 1500.00,
        'status': 'DEBITED'
    },
    {
        'sender_upi': user_upi,
        'receiver_upi': 'shop@paytm',
        'amount': 850.50,
        'status': 'DEBITED'
    },
    {
        'sender_upi': user_upi,
        'receiver_upi': 'store@googlepay',
        'amount': 2500.00,
        'status': 'NOT_DEBITED'
    }
]

created_ids = []
for i, txn_data in enumerate(transactions, 1):
    try:
        txn_id = create_transaction(txn_data)
        created_ids.append(txn_id)
        print(f"   ✓ Transaction {i}: {txn_id} - ₹{txn_data['amount']} ({txn_data['status']})")
    except Exception as e:
        print(f"   ✗ Failed to create transaction {i}: {e}")

print(f"\n✅ Created {len(created_ids)} transactions successfully!")
print(f"\n📱 Now refresh your dashboard to see the transactions.")
