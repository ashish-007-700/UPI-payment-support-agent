"""
Seed Script — Populates database with realistic transaction scenarios.
Run this to create demo data for the hackathon presentation.
"""

import sys
from pathlib import Path

# Add parent directory to path so we can import models
sys.path.append(str(Path(__file__).parent.parent))

from datetime import datetime, timezone, timedelta
from models.bank_transaction_model import BankTransaction
from models.merchant_order_model import MerchantOrder
from database.db import bank_transactions_col, merchant_orders_col


def clear_all_data():
    """Clear existing data before seeding."""
    print("Clearing existing data...")
    bank_transactions_col.delete_many({})
    merchant_orders_col.delete_many({})
    print("✓ Data cleared\n")


def generate_timestamp(days_ago=0, hours_ago=0):
    """Generate a timestamp for realistic data."""
    dt = datetime.now(timezone.utc) - timedelta(days=days_ago, hours=hours_ago)
    return dt.isoformat()


def seed_scenario_1_money_lost():
    """
    Scenario 1: Money Lost (AUTO-REFUND case)
    Bank says: DEBITED
    Merchant says: NOT_RECEIVED
    → Agent should trigger auto-refund
    """
    print("Seeding Scenario 1: Money Lost (Auto-Refund)")
    
    BankTransaction.create({
        "transaction_id": "TXN20260301001",
        "amount": 1500.00,
        "status": "DEBITED",
        "sender_upi": "customer1@paytm",
        "receiver_upi": "electronics@gpay",
        "sender_account": "HDFC1234",
        "receiver_account": "ICICI5678",
        "timestamp": generate_timestamp(days_ago=1, hours_ago=3)
    })
    
    MerchantOrder.create({
        "transaction_id": "TXN20260301001",
        "order_id": "ORD20260301001",
        "amount": 1500.00,
        "payment_status": "NOT_RECEIVED",
        "merchant_name": "TechZone Electronics",
        "merchant_upi": "electronics@gpay",
        "customer_upi": "customer1@paytm",
        "timestamp": generate_timestamp(days_ago=1, hours_ago=3)
    })
    print("  ✓ TXN20260301001: ₹1500 - DEBITED but NOT_RECEIVED\n")


def seed_scenario_2_clean_success():
    """
    Scenario 2: Clean Success (No dispute needed)
    Bank says: DEBITED
    Merchant says: RECEIVED
    → No action needed
    """
    print("Seeding Scenario 2: Clean Success Transaction")
    
    BankTransaction.create({
        "transaction_id": "TXN20260301002",
        "amount": 799.00,
        "status": "DEBITED",
        "sender_upi": "customer2@phonepe",
        "receiver_upi": "bookstore@paytm",
        "sender_account": "SBI9876",
        "receiver_account": "AXIS4321",
        "timestamp": generate_timestamp(days_ago=0, hours_ago=2)
    })
    
    MerchantOrder.create({
        "transaction_id": "TXN20260301002",
        "order_id": "ORD20260301002",
        "amount": 799.00,
        "payment_status": "RECEIVED",
        "merchant_name": "Bookworm Store",
        "merchant_upi": "bookstore@paytm",
        "customer_upi": "customer2@phonepe",
        "acknowledged": True,
        "timestamp": generate_timestamp(days_ago=0, hours_ago=2)
    })
    print("  ✓ TXN20260301002: ₹799 - DEBITED and RECEIVED\n")


def seed_scenario_3_never_debited():
    """
    Scenario 3: Transaction Failed at Bank (Close dispute, no action)
    Bank says: NOT_DEBITED
    Merchant says: NOT_RECEIVED
    → Close dispute, money never left account
    """
    print("Seeding Scenario 3: Transaction Failed (Never Debited)")
    
    BankTransaction.create({
        "transaction_id": "TXN20260301003",
        "amount": 350.00,
        "status": "NOT_DEBITED",
        "sender_upi": "customer3@gpay",
        "receiver_upi": "grocery@phonepe",
        "sender_account": "PNB2468",
        "receiver_account": "BOB1357",
        "timestamp": generate_timestamp(days_ago=2, hours_ago=5)
    })
    
    MerchantOrder.create({
        "transaction_id": "TXN20260301003",
        "order_id": "ORD20260301003",
        "amount": 350.00,
        "payment_status": "NOT_RECEIVED",
        "merchant_name": "QuickMart Grocery",
        "merchant_upi": "grocery@phonepe",
        "customer_upi": "customer3@gpay",
        "timestamp": generate_timestamp(days_ago=2, hours_ago=5)
    })
    print("  ✓ TXN20260301003: ₹350 - NOT_DEBITED and NOT_RECEIVED\n")


def seed_scenario_4_double_debit():
    """
    Scenario 4: Double Debit (Partial refund needed)
    Two bank records, one merchant record
    """
    print("Seeding Scenario 4: Double Debit Case")
    
    BankTransaction.create({
        "transaction_id": "TXN20260301004A",
        "amount": 2500.00,
        "status": "DEBITED",
        "sender_upi": "customer4@paytm",
        "receiver_upi": "fashion@gpay",
        "sender_account": "HDFC5555",
        "receiver_account": "ICICI6666",
        "timestamp": generate_timestamp(days_ago=1, hours_ago=8)
    })
    
    BankTransaction.create({
        "transaction_id": "TXN20260301004B",
        "amount": 2500.00,
        "status": "DEBITED",
        "sender_upi": "customer4@paytm",
        "receiver_upi": "fashion@gpay",
        "sender_account": "HDFC5555",
        "receiver_account": "ICICI6666",
        "timestamp": generate_timestamp(days_ago=1, hours_ago=8)
    })
    
    MerchantOrder.create({
        "transaction_id": "TXN20260301004A",
        "order_id": "ORD20260301004",
        "amount": 2500.00,
        "payment_status": "RECEIVED",
        "merchant_name": "Fashion Hub",
        "merchant_upi": "fashion@gpay",
        "customer_upi": "customer4@paytm",
        "acknowledged": True,
        "timestamp": generate_timestamp(days_ago=1, hours_ago=8)
    })
    print("  ✓ TXN20260301004A/B: ₹2500 debited twice, received once\n")


def seed_scenario_5_amount_mismatch():
    """
    Scenario 5: Amount Mismatch (Manual review needed)
    Bank says: DEBITED ₹1000
    Merchant says: RECEIVED ₹950
    """
    print("Seeding Scenario 5: Amount Mismatch")
    
    BankTransaction.create({
        "transaction_id": "TXN20260301005",
        "amount": 1000.00,
        "status": "DEBITED",
        "sender_upi": "customer5@phonepe",
        "receiver_upi": "restaurant@paytm",
        "sender_account": "SBI7777",
        "receiver_account": "AXIS8888",
        "timestamp": generate_timestamp(days_ago=0, hours_ago=6)
    })
    
    MerchantOrder.create({
        "transaction_id": "TXN20260301005",
        "order_id": "ORD20260301005",
        "amount": 950.00,  # Mismatch!
        "payment_status": "RECEIVED",
        "merchant_name": "Spice Garden Restaurant",
        "merchant_upi": "restaurant@paytm",
        "customer_upi": "customer5@phonepe",
        "timestamp": generate_timestamp(days_ago=0, hours_ago=6)
    })
    print("  ✓ TXN20260301005: ₹1000 debited, ₹950 received (mismatch)\n")


def seed_scenario_6_pending_status():
    """
    Scenario 6: Payment Pending at Bank
    Bank says: PENDING
    Merchant says: NOT_RECEIVED
    → Wait and recheck later
    """
    print("Seeding Scenario 6: Pending Transaction")
    
    BankTransaction.create({
        "transaction_id": "TXN20260301006",
        "amount": 450.00,
        "status": "PENDING",
        "sender_upi": "customer6@gpay",
        "receiver_upi": "pharmacy@phonepe",
        "sender_account": "PNB3333",
        "receiver_account": "BOB4444",
        "timestamp": generate_timestamp(days_ago=0, hours_ago=1)
    })
    
    MerchantOrder.create({
        "transaction_id": "TXN20260301006",
        "order_id": "ORD20260301006",
        "amount": 450.00,
        "payment_status": "PENDING",
        "merchant_name": "MedPlus Pharmacy",
        "merchant_upi": "pharmacy@phonepe",
        "customer_upi": "customer6@gpay",
        "timestamp": generate_timestamp(days_ago=0, hours_ago=1)
    })
    print("  ✓ TXN20260301006: ₹450 - PENDING on both sides\n")


def seed_scenario_7_multiple_disputes():
    """
    Scenario 7: Multiple money-lost cases for stress testing
    """
    print("Seeding Scenario 7: Multiple Auto-Refund Cases")
    
    cases = [
        ("TXN20260301007", 5000.00, "customer7@paytm", "laptop@gpay", "Laptop World", "HDFC1111"),
        ("TXN20260301008", 300.00, "customer8@phonepe", "snacks@paytm", "Snack Shack", "SBI2222"),
        ("TXN20260301009", 12500.00, "customer9@gpay", "travel@phonepe", "FlyHigh Travels", "ICICI3333"),
    ]
    
    for txn_id, amount, sender, receiver, merchant_name, account in cases:
        BankTransaction.create({
            "transaction_id": txn_id,
            "amount": amount,
            "status": "DEBITED",
            "sender_upi": sender,
            "receiver_upi": receiver,
            "sender_account": account,
            "receiver_account": "MERCHANT999",
            "timestamp": generate_timestamp(days_ago=0, hours_ago=4)
        })
        
        MerchantOrder.create({
            "transaction_id": txn_id,
            "order_id": f"ORD{txn_id[3:]}",
            "amount": amount,
            "payment_status": "NOT_RECEIVED",
            "merchant_name": merchant_name,
            "merchant_upi": receiver,
            "customer_upi": sender,
            "timestamp": generate_timestamp(days_ago=0, hours_ago=4)
        })
    
    print(f"  ✓ {len(cases)} more auto-refund cases added\n")


def seed_all():
    """Run all seed scenarios."""
    print("\n" + "="*60)
    print("       SEEDING MOCK BANK & MERCHANT DATA")
    print("="*60 + "\n")
    
    clear_all_data()
    
    seed_scenario_1_money_lost()
    seed_scenario_2_clean_success()
    seed_scenario_3_never_debited()
    seed_scenario_4_double_debit()
    seed_scenario_5_amount_mismatch()
    seed_scenario_6_pending_status()
    seed_scenario_7_multiple_disputes()
    
    bank_count = BankTransaction.count()
    merchant_count = MerchantOrder.count()
    
    print("="*60)
    print(f"✓ Seeding Complete!")
    print(f"  Bank Transactions: {bank_count}")
    print(f"  Merchant Orders: {merchant_count}")
    print("="*60 + "\n")


if __name__ == "__main__":
    seed_all()
