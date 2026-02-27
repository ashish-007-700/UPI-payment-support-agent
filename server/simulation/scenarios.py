"""
Scenarios Manager — Predefined behavior patterns for different transaction types.
Makes the demo predictable yet realistic.
"""

from simulation.delay_simulator import (
    simulate_network_delay,
    simulate_processing_delay,
    simulate_peak_hour_delay
)
from simulation.edge_cases import (
    is_high_value_transaction,
    is_duplicate_transaction,
    requires_manual_review
)


# Transaction-specific scenario configurations
SCENARIO_CONFIGS = {
    "TXN20260301001": {
        "description": "Money lost - standard auto-refund case",
        "delay": "normal",
        "complexity": "simple"
    },
    "TXN20260301004A": {
        "description": "Double debit - first transaction",
        "delay": "normal",
        "complexity": "complex"
    },
    "TXN20260301004B": {
        "description": "Double debit - duplicate transaction",
        "delay": "slow",  # Slower because system detects duplicate
        "complexity": "complex"
    },
    "TXN20260301005": {
        "description": "Amount mismatch - requires review",
        "delay": "normal",
        "complexity": "complex"
    },
    "TXN20260301006": {
        "description": "Pending transaction - still processing",
        "delay": "very_slow",  # Still being processed
        "complexity": "simple"
    },
    "TXN20260301007": {
        "description": "High-value laptop purchase",
        "delay": "slow",  # Extra verification time
        "complexity": "complex"
    },
    "TXN20260301009": {
        "description": "Very high-value travel booking",
        "delay": "very_slow",  # Fraud checks applied
        "complexity": "complex"
    }
}


def apply_scenario_delay(transaction_id, operation_type="verification"):
    """
    Apply appropriate delay based on transaction scenario.
    """
    config = SCENARIO_CONFIGS.get(transaction_id, {"delay": "normal"})
    delay_type = config["delay"]
    
    # Base processing delay
    simulate_processing_delay(operation_type)
    
    # Additional scenario-specific delays
    if delay_type == "slow":
        simulate_network_delay(500, 1200)
    elif delay_type == "very_slow":
        simulate_network_delay(1000, 2000)
    else:  # normal
        simulate_network_delay(100, 500)
    
    # Random peak hour delays
    if simulate_peak_hour_delay():
        pass  # Already added delay in the function


def get_scenario_metadata(transaction_id, bank_txn, merchant_order):
    """
    Return additional metadata about the transaction scenario.
    Useful for logging and debugging during demo.
    """
    config = SCENARIO_CONFIGS.get(transaction_id, {})
    
    metadata = {
        "scenario_description": config.get("description", "Standard transaction"),
        "complexity": config.get("complexity", "simple"),
        "is_high_value": is_high_value_transaction(bank_txn.get("amount", 0) if bank_txn else 0),
        "is_duplicate": is_duplicate_transaction(transaction_id)
    }
    
    # Check if requires manual review
    if bank_txn and merchant_order:
        needs_review, reason = requires_manual_review(
            bank_txn.get("status"),
            merchant_order.get("payment_status"),
            bank_txn.get("amount"),
            merchant_order.get("amount")
        )
        metadata["requires_manual_review"] = needs_review
        metadata["review_reason"] = reason
    
    return metadata


def should_add_warning(transaction_id, amount):
    """
    Determine if API response should include a warning message.
    """
    warnings = []
    
    if is_high_value_transaction(amount):
        warnings.append("High-value transaction - additional verification applied")
    
    if is_duplicate_transaction(transaction_id):
        warnings.append("Duplicate transaction pattern detected")
    
    if transaction_id == "TXN20260301006":
        warnings.append("Transaction still processing - status may change")
    
    return warnings if warnings else None
