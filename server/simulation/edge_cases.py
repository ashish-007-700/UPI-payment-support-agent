"""
Edge Cases Handler — Defines and identifies special transaction scenarios.
These make the demo more interesting and realistic.
"""


def is_duplicate_transaction(transaction_id):
    """
    Check if this is a duplicate transaction scenario.
    Real systems sometimes process the same payment twice.
    """
    # Check for patterns like TXN20260301004A and TXN20260301004B
    return transaction_id.endswith(('A', 'B', 'C'))


def is_amount_mismatch_scenario(bank_amount, merchant_amount):
    """
    Detect if there's a discrepancy in amounts.
    This happens when currency conversion fails or partial payments occur.
    """
    if bank_amount is None or merchant_amount is None:
        return False
    
    # Allow 1% tolerance for rounding errors
    difference = abs(bank_amount - merchant_amount)
    tolerance = bank_amount * 0.01
    
    return difference > tolerance


def is_high_value_transaction(amount):
    """
    Identify transactions that need extra scrutiny.
    Banks typically flag transactions above certain thresholds.
    """
    return amount >= 10000.00  # ₹10,000 or more


def is_pending_status_scenario(bank_status, merchant_status):
    """
    Detect if transaction is still being processed.
    These should not trigger immediate refunds.
    """
    pending_statuses = ["PENDING", "PROCESSING", "IN_PROGRESS"]
    return bank_status in pending_statuses or merchant_status in pending_statuses


def requires_manual_review(bank_status, merchant_status, bank_amount, merchant_amount):
    """
    Determine if a transaction needs human intervention.
    Complex cases that the agent cannot auto-resolve.
    """
    # Case 1: Both say different things but both are positive actions
    if bank_status == "DEBITED" and merchant_status == "RECEIVED":
        if is_amount_mismatch_scenario(bank_amount, merchant_amount):
            return True, "Amount mismatch between bank and merchant"
    
    # Case 2: Bank says not debited but merchant says received (fraud risk)
    if bank_status in ["NOT_DEBITED", "FAILED"] and merchant_status == "RECEIVED":
        return True, "Merchant received payment but bank has no debit record - fraud alert"
    
    # Case 3: High value transaction with any discrepancy
    if is_high_value_transaction(bank_amount or merchant_amount or 0):
        if bank_status != merchant_status or is_amount_mismatch_scenario(bank_amount, merchant_amount):
            return True, "High-value transaction requires manual verification"
    
    return False, None


def get_risk_level(transaction_id, amount, bank_status, merchant_status):
    """
    Assign a risk level to the transaction for demo purposes.
    """
    if is_high_value_transaction(amount):
        return "HIGH"
    
    if is_duplicate_transaction(transaction_id):
        return "MEDIUM"
    
    if bank_status in ["NOT_DEBITED", "FAILED"] and merchant_status == "RECEIVED":
        return "CRITICAL"
    
    return "LOW"


def should_apply_fraud_check(transaction_id, amount):
    """
    Determine if additional fraud checks are needed.
    For demo purposes, adds realism to high-value transactions.
    """
    # Check high-value transactions
    if is_high_value_transaction(amount):
        return True
    
    # Check duplicate patterns
    if is_duplicate_transaction(transaction_id):
        return True
    
    return False
