import sqlite3
from pathlib import Path

DB_PATH = Path("data/ledger.db")

def migrate():
    if not DB_PATH.exists():
        print("DB doesn't exist, nothing to migrate.")
        return
        
    conn = sqlite3.connect(DB_PATH)
    cols = ["sender_address", "recipient_address", "line_items_json"]
    for col in cols:
        try:
            conn.execute(f"ALTER TABLE invoices ADD COLUMN {col} TEXT")
            print(f"Added {col}")
        except sqlite3.OperationalError as e:
            if "duplicate column name" in str(e):
                print(f"{col} already exists")
            else:
                print(f"Error adding {col}: {e}")
    conn.commit()
    conn.close()

if __name__ == "__main__":
    migrate()
