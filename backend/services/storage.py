from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterable, Sequence

BASE_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = BASE_DIR / "data"
UPLOAD_DIR = BASE_DIR / "uploads"
GENERATED_DIR = BASE_DIR / "generated"
DB_PATH = DATA_DIR / "ledger.db"


def _connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


@contextmanager
def get_db():
    conn = _connect()
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def initialize_database() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    GENERATED_DIR.mkdir(parents=True, exist_ok=True)

    with get_db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT UNIQUE,
                phone_number TEXT,
                address TEXT,
                hashed_password TEXT,
                profession TEXT NOT NULL,
                gst_registered INTEGER NOT NULL,
                gst_number TEXT,
                bank_name TEXT,
                bank_account_number TEXT,
                bank_ifsc TEXT,
                preferred_currency TEXT NOT NULL,
                wallet_address TEXT,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS uploaded_documents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                file_name TEXT NOT NULL,
                file_type TEXT NOT NULL,
                document_type TEXT NOT NULL,
                file_path TEXT NOT NULL,
                file_content BLOB,
                hash TEXT NOT NULL,
                parsed_status TEXT NOT NULL,
                extracted_summary TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                document_id INTEGER,
                date TEXT NOT NULL,
                description TEXT NOT NULL,
                amount REAL NOT NULL,
                direction TEXT NOT NULL,
                category TEXT NOT NULL,
                confidence REAL NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS invoices (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                invoice_number TEXT NOT NULL,
                client_name TEXT NOT NULL,
                client_email TEXT,
                sender_address TEXT,
                recipient_address TEXT,
                issue_date TEXT NOT NULL,
                due_date TEXT NOT NULL,
                subtotal REAL NOT NULL,
                gst_percent REAL NOT NULL,
                gst_amount REAL NOT NULL,
                total_amount REAL NOT NULL,
                status TEXT NOT NULL,
                notes TEXT,
                line_items_json TEXT,
                pdf_path TEXT NOT NULL,
                hash TEXT NOT NULL,
                proof_id INTEGER,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS audit_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                entity_type TEXT NOT NULL,
                entity_id TEXT NOT NULL,
                action TEXT NOT NULL,
                metadata_json TEXT NOT NULL,
                timestamp TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS proof_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                entity_type TEXT NOT NULL,
                entity_id TEXT NOT NULL,
                document_hash TEXT NOT NULL,
                anchored_at TEXT NOT NULL,
                anchor_type TEXT NOT NULL,
                tx_id TEXT,
                ipfs_cid TEXT,
                signer TEXT,
                verification_status TEXT NOT NULL,
                hmac_signature TEXT
            );

            CREATE TABLE IF NOT EXISTS insights (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                insight_type TEXT NOT NULL,
                title TEXT NOT NULL,
                explanation TEXT NOT NULL,
                priority TEXT NOT NULL,
                why_it_matters TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS document_chunks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                document_id INTEGER,
                source_type TEXT NOT NULL,
                source_label TEXT NOT NULL,
                chunk_text TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            """
        )
        # Migrate existing DBs
        for migration in [
            "ALTER TABLE uploaded_documents ADD COLUMN file_content BLOB",
            "ALTER TABLE proof_records ADD COLUMN hmac_signature TEXT",
        ]:
            try:
                conn.execute(migration)
            except Exception:
                pass

        # Ensure default demo user exists
        existing = conn.execute("SELECT id FROM users WHERE id = 1").fetchone()
        if not existing:
            conn.execute(
                """
                INSERT INTO users (id, name, email, profession, gst_registered, preferred_currency, wallet_address, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (1, "Sanjay SG", "sanjay@2ask.dev", "Freelance Fullstack Developer", 1, "INR", "0x2ask...f3a9", "2024-01-01T00:00:00")
            )

def execute(query: str, params: Sequence[Any] = ()) -> None:
    with get_db() as conn:
        conn.execute(query, params)


def fetch_one(query: str, params: Sequence[Any] = ()) -> sqlite3.Row | None:
    with get_db() as conn:
        return conn.execute(query, params).fetchone()


def fetch_all(query: str, params: Sequence[Any] = ()) -> list[sqlite3.Row]:
    with get_db() as conn:
        return conn.execute(query, params).fetchall()


def insert_and_get_id(query: str, params: Sequence[Any]) -> int:
    with get_db() as conn:
        cur = conn.execute(query, params)
        return int(cur.lastrowid)


def bulk_insert(query: str, rows: Iterable[Sequence[Any]]) -> None:
    with get_db() as conn:
        conn.executemany(query, rows)


def row_to_dict(row: sqlite3.Row | None) -> dict[str, Any] | None:
    if row is None:
        return None
    data = dict(row)
    for key in ("metadata_json",):
        if key in data and isinstance(data[key], str):
            data[key] = json.loads(data[key])
    return data


def rows_to_dicts(rows: list[sqlite3.Row]) -> list[dict[str, Any]]:
    return [row_to_dict(row) for row in rows if row is not None]




def seed_demo_data() -> None:
    """Populates the database with the hackathon demo narrative data."""
    from datetime import datetime, timedelta
    
    # 1. Clear existing data
    with get_db() as conn:
        conn.execute("DELETE FROM transactions")
        conn.execute("DELETE FROM invoices")
        conn.execute("DELETE FROM uploaded_documents")
        conn.execute("DELETE FROM audit_events")
        conn.execute("DELETE FROM proof_records")
        conn.execute("DELETE FROM insights")
        conn.execute("DELETE FROM document_chunks")
        
    user_id = 1
    now = datetime.utcnow()
    
    # 2. Seed Transactions (Rs 2,40,000 Income, Rs 1,55,000 Expense)
    txns = [
        # Income (Credits) - Total: 2,40,000
        (user_id, None, (now - timedelta(days=15)).date().isoformat(), "Client Payment: Project Alpha", 120000.0, "credit", "income", 0.99, now.isoformat()),
        (user_id, None, (now - timedelta(days=10)).date().isoformat(), "Upwork Escrow Release", 85000.0, "credit", "income", 0.98, now.isoformat()),
        (user_id, None, (now - timedelta(days=5)).date().isoformat(), "Toptal Payout", 35000.0, "credit", "income", 0.98, now.isoformat()),
        
        # Expenses (Debits) - Total: 1,55,000
        (user_id, None, (now - timedelta(days=25)).date().isoformat(), "WeWork Rent", 45000.0, "debit", "rent", 0.95, now.isoformat()),
        (user_id, None, (now - timedelta(days=20)).date().isoformat(), "AWS Hosting", 12000.0, "debit", "software", 0.95, now.isoformat()),
        (user_id, None, (now - timedelta(days=18)).date().isoformat(), "Google Ads Billing", 55000.0, "debit", "marketing", 0.95, now.isoformat()),
        (user_id, None, (now - timedelta(days=12)).date().isoformat(), "App Store Subscription", 8000.0, "debit", "software", 0.95, now.isoformat()),
        (user_id, None, (now - timedelta(days=8)).date().isoformat(), "GST Payment Q1", 35000.0, "debit", "tax", 0.99, now.isoformat()),
    ]
    
    bulk_insert(
        """
        INSERT INTO transactions (user_id, document_id, date, description, amount, direction, category, confidence, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        txns
    )
    
    # 3. Seed Invoices
    invoices = [
        # Paid
        (user_id, "2ASK-2026-001", "Acme Corp", "finance@acme.com", "2026-04-01", "2026-04-15", 40000.0, 18.0, 7200.0, 47200.0, "paid", "Project Beta Phase 1", "[]", "seed/inv1.pdf", "hash1", now.isoformat()),
        # Sent (Outstanding)
        (user_id, "2ASK-2026-002", "Globex Inc", "billing@globex.com", "2026-04-10", "2026-04-24", 75000.0, 18.0, 13500.0, 88500.0, "sent", "Platform Migration", "[]", "seed/inv2.pdf", "hash2", now.isoformat()),
        # Overdue
        (user_id, "2ASK-2026-003", "Stark Ind", "pepper@stark.com", "2026-03-20", "2026-04-05", 150000.0, 18.0, 27000.0, 177000.0, "sent", "Iron Suit UI Kit", "[]", "seed/inv3.pdf", "hash3", now.isoformat()),
    ]
    
    bulk_insert(
        """
        INSERT INTO invoices (
            user_id, invoice_number, client_name, client_email, issue_date, due_date, subtotal, 
            gst_percent, gst_amount, total_amount, status, notes, line_items_json, pdf_path, hash, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        invoices
    )
    
    # 4. Seed Audit Events
    audit_events = [
        (user_id, "system", "0", "database_seeded", '{"narrative": "hackathon_demo"}', now.isoformat()),
        (user_id, "invoice", "2ASK-2026-002", "invoice_sent", '{"client": "Globex Inc"}', (now - timedelta(days=9)).isoformat()),
        (user_id, "invoice", "2ASK-2026-003", "invoice_overdue", '{"client": "Stark Ind"}', (now - timedelta(days=14)).isoformat()),
    ]
    
    bulk_insert(
        """
        INSERT INTO audit_events (user_id, entity_type, entity_id, action, metadata_json, timestamp)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        audit_events
    )
    
    print(f"Seeded {len(txns)} transactions and {len(invoices)} invoices successfully.")
