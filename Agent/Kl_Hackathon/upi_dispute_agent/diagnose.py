import sys
import traceback

print("=== Diagnostic Check ===\n")

print("1. Importing Flask...")
try:
    from flask import Flask, request
    print("   ✓ Flask imported")
except Exception as e:
    print(f"   ✗ Error: {e}")
    traceback.print_exc()

print("\n2. Importing CORS...")
try:
    from flask_cors import CORS
    print("   ✓ CORS imported")
except Exception as e:
    print(f"   ✗ Error: {e}")

print("\n3. Importing transaction_model functions...")
try:
    from models.transaction_model import (
        create_transaction, 
        mark_as_disputed, 
        get_transaction,
        get_user_transactions,
        get_all_transactions
    )
    print("   ✓ All transaction functions imported")
except Exception as e:
    print(f"   ✗ Error: {e}")
    traceback.print_exc()

print("\n4. Importing dispute_model functions...")
try:
    from models.dispute_model import (
        create_dispute,
        get_user_disputes,
        get_all_disputes
    )
    print("   ✓ All dispute functions imported")
except Exception as e:
    print(f"   ✗ Error: {e}")
    traceback.print_exc()

print("\n5. Creating Flask app...")
try:
    from app import create_app
    app = create_app()
    print("   ✓ App created successfully")
    
    print("\n6. Checking routes ending with '/transactions'...")
    trans_routes = [str(rule) for rule in app.url_map.iter_rules() if str(rule).endswith('/transactions')]
    if trans_routes:
        print(f"   ✓ Found {len(trans_routes)} matching routes:")
        for route in trans_routes:
            print(f"     - {route}")
    else:
        print("   ✗ No routes found matching '/transactions'")
    
    print("\n7. All registered routes:")
    for rule in app.url_map.iter_rules():
        print(f"   {rule} -> {rule.endpoint}")
        
except Exception as e:
    print(f"   ✗ Error: {e}")
    traceback.print_exc()

print("\n=== End Diagnostic ===")
