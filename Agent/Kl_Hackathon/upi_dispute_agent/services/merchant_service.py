import requests
from config import Config

def check_merchant_status(transaction_id):
    """
    Calls Member 2's Merchant API to verify payment and order status.
    Returns the full merchant data including order_status and delivery_status.
    """
    try:
        response = requests.get(
            f"{Config.MERCHANT_API_URL}/verify-payment/{transaction_id}",
            timeout=0.5
        )
        
        if response.status_code == 200:
            data = response.json()
            if data.get("success"):
                return data.get("data")
        
        # If API call fails, return None (will trigger manual review)
        print(f"Merchant API Error: {response.status_code}")
        return None
        
    except requests.exceptions.RequestException as e:
        print(f"Merchant API Connection Error: {e}")
        return None


