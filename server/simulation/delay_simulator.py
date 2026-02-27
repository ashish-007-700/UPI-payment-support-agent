"""
Delay Simulator — Adds realistic network/processing delays to API responses.
Makes the mock APIs behave more like real external bank/merchant servers.
"""

import time
import random


def simulate_network_delay(min_ms=100, max_ms=800):
    """
    Simulate network latency between systems.
    Real bank APIs have variable response times.
    """
    delay = random.uniform(min_ms / 1000, max_ms / 1000)
    time.sleep(delay)


def simulate_processing_delay(operation_type="verification"):
    """
    Simulate server processing time based on operation complexity.
    """
    delays = {
        "verification": (0.2, 0.5),    # 200-500ms to check records
        "refund": (0.5, 1.5),          # 500-1500ms to process refund
        "status_check": (0.1, 0.3),    # 100-300ms for simple lookups
    }
    
    min_delay, max_delay = delays.get(operation_type, (0.1, 0.5))
    time.sleep(random.uniform(min_delay, max_delay))


def simulate_peak_hour_delay():
    """
    During 'peak hours', APIs respond slower.
    For demo purposes, 20% chance of slow response.
    """
    if random.random() < 0.2:  # 20% chance
        time.sleep(random.uniform(1.0, 2.0))
        return True
    return False


def should_timeout():
    """
    Simulate rare timeout scenarios (2% chance).
    In real systems, APIs occasionally timeout.
    """
    return random.random() < 0.02  # 2% chance


def simulate_eventual_consistency():
    """
    Simulate distributed systems behavior where data takes time to sync.
    Some percentage of requests might see stale data.
    """
    # For demo, we won't actually implement stale data, 
    # but this adds a realistic delay
    if random.random() < 0.1:  # 10% chance
        time.sleep(random.uniform(0.5, 1.5))
        return True
    return False
