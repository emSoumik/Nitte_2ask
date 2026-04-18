import sqlite3
import os
import shutil
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]
DB_PATH = BASE_DIR / "data" / "ledger.db"
VECTOR_DB_DIR = BASE_DIR / "vector_db"
MANIFEST_PATH = VECTOR_DB_DIR / "index_manifest.json"

def reset_db():
    # 1. Clear SQL Database
    if DB_PATH.exists():
        conn = sqlite3.connect(DB_PATH)
        # Clear all transactional data but keep users
        tables = [
            "transactions",
            "invoices",
            "uploaded_documents",
            "audit_events",
            "proof_records",
            "insights",
            "document_chunks"
        ]
        for table in tables:
            try:
                conn.execute(f"DELETE FROM {table}")
            except sqlite3.OperationalError:
                pass
        conn.commit()
        conn.close()
        print("SQL Database records cleared.")
    
    # 2. Clear Vector DB
    if VECTOR_DB_DIR.exists():
        try:
            shutil.rmtree(VECTOR_DB_DIR)
            print("Vector database directory removed.")
        except Exception as e:
            print(f"Error removing vector db: {e}")
            
    # 3. Clear Uploads (optional but good for 'zero state')
    uploads_dir = BASE_DIR / "uploads"
    if uploads_dir.exists():
        for f in uploads_dir.iterdir():
            if f.is_file():
                try:
                    f.unlink()
                except Exception:
                    pass
        print("Uploads folder cleared.")

    print("\n[SUCCESS] 2ASK Ledger reset to absolute zero state.")

if __name__ == "__main__":
    reset_db()
