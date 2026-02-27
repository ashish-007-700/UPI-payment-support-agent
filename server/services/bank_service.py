"""
Bank Service — Business logic for mock bank operations.
Handles transaction verification, debit checks, and refund processing.
"""

import uuid
from datetime import datetime, timezone
from models.bank_transaction_model import BankTransaction
from simulation.scenarios import apply_scenario_delay, should_add_warning


def verify_transaction(transaction_id):
    """
    Verify a bank transaction by its ID.
    Returns full transaction details as the bank sees it.
    """
    # Simulate realistic API delay
    apply_scenario_delay(transaction_id, "verification")
    
    txn = BankTransaction.find_by_transaction_id(transaction_id)
    if not txn:
        return None, "Transaction not found in bank records"

    result = {
        "transaction_id": txn["transaction_id"],
        "status": txn["status"],
        "amount": txn["amount"],
        "currency": txn["currency"],
        "sender_upi": txn["sender_upi"],
        "receiver_upi": txn["receiver_upi"],
        "timestamp": txn["timestamp"],
        "verified_at": datetime.now(timezone.utc).isoformat()
    }
    
    # Add warnings for special scenarios
    warnings = should_add_warning(transaction_id, txn["amount"])
    if warnings:
        result["warnings"] = warnings
    
    return result, None


def check_debit(transaction_id):
    """
    Check if money was actually debited from the sender's account.
    This is the key check the dispute agent needs.
    """
    # Simulate realistic API delay
    apply_scenario_delay(transaction_id, "verification")
    
    txn = BankTransaction.find_by_transaction_id(transaction_id)
    if not txn:
        return None, "Transaction not found in bank records"

    debited = txn["status"] == "DEBITED"
    return {
        "transaction_id": txn["transaction_id"],
        "debited": debited,
        "status": txn["status"],
        "amount": txn["amount"],
        "sender_account": txn["sender_account"],
        "checked_at": datetime.now(timezone.utc).isoformat()
    }, None


def initiate_refund(transaction_id, amount=None):
    """
    Initiate a refund for a given transaction.
    Returns a refund_id that can be used to track refund status.
    """
    # Simulate realistic refund processing delay (slower than verification)
    apply_scenario_delay(transaction_id, "refund")
    
    txn = BankTransaction.find_by_transaction_id(transaction_id)
    if not txn:
        return None, "Transaction not found in bank records"

    if txn["status"] != "DEBITED":
        return None, f"Cannot refund — transaction status is {txn['status']}, expected DEBITED"

    if txn["refund_status"] in ["PROCESSING", "COMPLETED"]:
        return None, f"Refund already {txn['refund_status']} with refund_id: {txn['refund_id']}"

    refund_amount = amount or txn["amount"]
    refund_id = f"REF{uuid.uuid4().hex[:12].upper()}"

    BankTransaction.update_refund(transaction_id, refund_id, "PROCESSING")

    return {
        "refund_id": refund_id,
        "transaction_id": transaction_id,
        "refund_amount": refund_amount,
        "status": "PROCESSING",
        "initiated_at": datetime.now(timezone.utc).isoformat()
    }, None


def get_refund_status(refund_id):
    """
    Check the status of a refund by its refund ID.
    """
    # Search for the transaction with this refund_id
    txns = BankTransaction.find_all({"refund_id": refund_id})
    if not txns:
        return None, "Refund ID not found"

    txn = txns[0]
    return {
        "refund_id": refund_id,
        "transaction_id": txn["transaction_id"],
        "refund_status": txn["refund_status"],
        "amount": txn["amount"],
        "checked_at": datetime.now(timezone.utc).isoformat()
    }, None


def complete_refund(refund_id):
    """
    Mark a refund as completed (simulates bank processing the refund).
    """
    txns = BankTransaction.find_all({"refund_id": refund_id})
    if not txns:
        return None, "Refund ID not found"

    txn = txns[0]
    if txn["refund_status"] == "COMPLETED":
        return None, "Refund already completed"

    BankTransaction.update_refund(txn["transaction_id"], refund_id, "COMPLETED")
    BankTransaction.update_status(txn["transaction_id"], "REFUNDED")

    return {
        "refund_id": refund_id,
        "transaction_id": txn["transaction_id"],
        "status": "COMPLETED",
        "completed_at": datetime.now(timezone.utc).isoformat()
    }, None


def get_all_transactions(status=None, limit=100):
    """
    Get all bank transactions, optionally filtered by status.
    """
    filters = {}
    if status:
        filters["status"] = status
    return BankTransaction.find_all(filters, limit)
