import sqlite3

# Connect to your SQLite DB
conn = sqlite3.connect("auth.db")
cursor = conn.cursor()

# Fetch all users
cursor.execute("SELECT * FROM users")
users = cursor.fetchall()

# Print all users nicely
print("Registered Users:")
print("ID | Username | Email | Password Hash")
print("----------------------------------------")
for user in users:
    print(f"{user[0]} | {user[1]} | {user[2]} | {user[3]}")

conn.close()
