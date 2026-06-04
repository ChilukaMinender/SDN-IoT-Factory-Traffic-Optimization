from tinydb import TinyDB
import json

# Open your TinyDB JSON file
db = TinyDB('network_data.json')  # <-- make sure this matches your actual TinyDB file

# Print Simulations Table
print("=== Simulations Table ===")
for item in db.table('simulations').all():
    print(json.dumps(item, indent=2))

# Print Results Table
print("\n=== Results Table ===")
for item in db.table('results').all():
    print(json.dumps(item, indent=2))
