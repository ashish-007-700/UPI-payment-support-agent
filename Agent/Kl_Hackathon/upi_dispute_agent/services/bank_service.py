import requests
from config import Config

def check_bank_status(transaction_id):
    """
    Calls Member 2's Bank API to verify transaction status.
    Returns the full bank data for decision making.
    """
    try:
        response = requests.get(
            f"{Config.BANK_API_URL}/verify/{transaction_id}",
            timeout=0.5
        )
        
        if response.status_code == 200:
            data = response.json()
            if data.get("success"):
                return data.get("data")
        
        # If API call fails, return None (will trigger manual review)
        print(f"Bank API Error: {response.status_code}")
        return None
        
    except requests.exceptions.RequestException as e:
        print(f"Bank API Connection Error: {e}")
        return None
