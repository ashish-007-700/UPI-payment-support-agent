from app import create_app

app = create_app()
print("\n=== Registered Routes ===")
for rule in app.url_map.iter_rules():
    if 'transaction' in str(rule) or 'dispute' in str(rule):
        print(f"{rule} - {list(rule.methods)}")

print("\n=== Testing Route Registration ===")
print(f"Total routes: {len(list(app.url_map.iter_rules()))}")
