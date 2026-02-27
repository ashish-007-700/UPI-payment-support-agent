"""Quick test to verify models are working correctly."""

from models.bank_transaction_model import BankTransaction
from models.merchant_order_model import MerchantOrder
from database.db import bank_transactions_col, merchant_orders_col


def test_bank_transaction():
    print("=== Testing BankTransaction ===")

    txn = BankTransaction.create({
        "transaction_id": "TXN_TEST_001",
        "amount": 500.00,
        "status": "DEBITED",
        "sender_upi": "testuser@upi",
        "receiver_upi": "testmerchant@upi"
    })
    print(f"  Created: {txn['transaction_id']} | Status: {txn['status']} | Amount: {txn['amount']}")

    found = BankTransaction.find_by_transaction_id("TXN_TEST_001")
    assert found is not None, "FAIL: Could not find transaction"
    print(f"  Found:   {found['transaction_id']} | Status: {found['status']}")

    updated = BankTransaction.update_status("TXN_TEST_001", "NOT_DEBITED")
    assert updated, "FAIL: Could not update status"
    after = BankTransaction.find_by_transaction_id("TXN_TEST_001")
    print(f"  Updated: Status = {after['status']}")

    count = BankTransaction.count()
    print(f"  Count:   {count}")
    print("  PASSED\n")


def test_merchant_order():
    print("=== Testing MerchantOrder ===")

    order = MerchantOrder.create({
        "transaction_id": "TXN_TEST_001",
        "amount": 500.00,
        "payment_status": "NOT_RECEIVED",
        "merchant_name": "Test Shop"
    })
    print(f"  Created: {order['transaction_id']} | Order: {order['order_id']} | Payment: {order['payment_status']}")

    found = MerchantOrder.find_by_transaction_id("TXN_TEST_001")
    assert found is not None, "FAIL: Could not find order"
    print(f"  Found:   {found['transaction_id']} | Payment: {found['payment_status']}")

    MerchantOrder.update_payment_status("TXN_TEST_001", "RECEIVED")
    after = MerchantOrder.find_by_transaction_id("TXN_TEST_001")
    print(f"  Updated: Payment = {after['payment_status']}")

    MerchantOrder.acknowledge_receipt("TXN_TEST_001")
    ack = MerchantOrder.find_by_transaction_id("TXN_TEST_001")
    print(f"  Acknowledged: {ack['acknowledged']}")

    count = MerchantOrder.count()
    print(f"  Count:   {count}")
    print("  PASSED\n")


def cleanup():
    bank_transactions_col.delete_many({"transaction_id": "TXN_TEST_001"})
    merchant_orders_col.delete_many({"transaction_id": "TXN_TEST_001"})
    print("=== Test data cleaned up ===")


if __name__ == "__main__":
    try:
        test_bank_transaction()
        test_merchant_order()
        cleanup()
        print("\nALL TESTS PASSED!")
    except Exception as e:
        cleanup()
        print(f"\nTEST FAILED: {e}")
