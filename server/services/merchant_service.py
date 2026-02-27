"""
Merchant Service — Business logic for mock merchant operations.
Handles payment verification, order status, and receipt acknowledgement.
"""

from datetime import datetime, timezone
from models.merchant_order_model import MerchantOrder
from simulation.scenarios import apply_scenario_delay, should_add_warning


def verify_payment(transaction_id):
    """
    Verify if the merchant received payment for a transaction.
    This is the key check the dispute agent needs from the merchant side.
    """
    # Simulate realistic API delay
    apply_scenario_delay(transaction_id, "verification")
    
    order = MerchantOrder.find_by_transaction_id(transaction_id)
    if not order:
        return None, "Transaction not found in merchant records"

    result = {
        "transaction_id": order["transaction_id"],
        "payment_status": order["payment_status"],
        "amount": order["amount"],
        "currency": order["currency"],
        "merchant_name": order["merchant_name"],
        "merchant_upi": order["merchant_upi"],
        "verified_at": datetime.now(timezone.utc).isoformat()
    }
    
    # Add warnings for special scenarios
    warnings = should_add_warning(transaction_id, order["amount"])
    if warnings:
        result["warnings"] = warnings
    
    return result, None


def get_order_status(order_id):
    """
    Check the status of a merchant order by order ID.
    """
    # Simulate realistic API delay
    apply_scenario_delay(order_id, "status_check")
    
    order = MerchantOrder.find_by_order_id(order_id)
    if not order:
        return None, "Order not found in merchant records"

    return {
        "order_id": order["order_id"],
        "transaction_id": order["transaction_id"],
        "order_status": order["order_status"],
        "payment_status": order["payment_status"],
        "amount": order["amount"],
        "merchant_name": order["merchant_name"],
        "acknowledged": order["acknowledged"],
        "checked_at": datetime.now(timezone.utc).isoformat()
    }, None


def confirm_receipt(transaction_id):
    """
    Merchant confirms they received payment for a transaction.
    """
    order = MerchantOrder.find_by_transaction_id(transaction_id)
    if not order:
        return None, "Transaction not found in merchant records"

    if order["acknowledged"]:
        return None, "Receipt already acknowledged for this transaction"

    MerchantOrder.acknowledge_receipt(transaction_id)
    MerchantOrder.update_payment_status(transaction_id, "RECEIVED")

    return {
        "transaction_id": transaction_id,
        "order_id": order["order_id"],
        "acknowledged": True,
        "payment_status": "RECEIVED",
        "confirmed_at": datetime.now(timezone.utc).isoformat()
    }, None


def get_all_orders(payment_status=None, limit=100):
    """
    Get all merchant orders, optionally filtered by payment status.
    """
    filters = {}
    if payment_status:
        filters["payment_status"] = payment_status
    return MerchantOrder.find_all(filters, limit)
