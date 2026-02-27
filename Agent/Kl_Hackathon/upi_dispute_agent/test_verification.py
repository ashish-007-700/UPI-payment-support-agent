from models.transaction_model import get_transaction
from services.bank_service import check_bank_status
from services.merchant_service import check_merchant_status

transaction_id = "TXN3C22D4"

print("=" * 60)
print("TESTING VERIFICATION LOGIC")
print("=" * 60)

print(f"\n1. Fetching local transaction for {transaction_id}:")
local_txn = get_transaction(transaction_id)
if local_txn:
    print(f"   ✓ Transaction found:")
    print(f"     Status: {local_txn['status']}")
    print(f"     Amount: {local_txn['amount']}")
    print(f"     Sender: {local_txn['sender_upi']}")
    print(f"     Receiver: {local_txn['receiver_upi']}")
else:
    print(f"   ✗ Transaction NOT found")

print(f"\n2. Calling bank API:")
bank_data = check_bank_status(transaction_id)
print(f"   Result: {bank_data}")
print(f"   Type: {type(bank_data)}")
print(f"   Truthy: {bool(bank_data)}")

print(f"\n3. Calling merchant API:")
merchant_data = check_merchant_status(transaction_id)
print(f"   Result: {merchant_data}")
print(f"   Type: {type(merchant_data)}")
print(f"   Truthy: {bool(merchant_data)}")

print(f"\n4. Testing fallback logic:")
if not bank_data or not merchant_data:
    print("   ✓ Fallback condition triggered!")
    
    if not bank_data:
        print("   Creating mock bank_data from local transaction...")
        bank_data = {
            "transaction_id": local_txn["transaction_id"],
            "status": local_txn["status"],
            "amount": local_txn["amount"],
            "sender_upi": local_txn["sender_upi"],
            "receiver_upi": local_txn["receiver_upi"],
            "timestamp": str(local_txn.get("created_at", ""))
        }
        print(f"   Mock bank_data: {bank_data}")
    
    if not merchant_data:
        print("   Creating mock merchant_data...")
        payment_status = "NOT_RECEIVED"
        merchant_data = {
            "transaction_id": local_txn["transaction_id"],
            "payment_status": payment_status,
            "amount": local_txn["amount"],
            "order_status": "PENDING"
        }
        print(f"   Mock merchant_data: {merchant_data}")
else:
    print("   ✗ Fallback NOT triggered (external APIs returned data)")

print(f"\n5. Testing decision logic:")
from utils.decision_matrix import decide
decision = decide(bank_data, merchant_data)
print(f"   Decision: {decision}")

print("\n" + "=" * 60)
