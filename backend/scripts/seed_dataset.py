import sys
from pathlib import Path
from datetime import date, datetime, timedelta
import random

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(backend_dir))

from services.storage import execute, insert_and_get_id, initialize_database
from services.audit_service import create_audit_event
from services.proof_service import create_proof_record, hash_bytes

def create_demo_invoice(client, amount, gst_rate, status, days_offset):
    issue_date = date.today() + timedelta(days=days_offset)
    due_date = issue_date + timedelta(days=15)
    
    subtotal = amount
    gst_amount = subtotal * (gst_rate / 100)
    total = subtotal + gst_amount
    
    # Mock PDF path and hash
    pdf_content = f"Invoice for {client} - Total: {total}".encode()
    doc_hash = hash_bytes(pdf_content)
    
    inv_id = insert_and_get_id(
        """
        INSERT INTO invoices (user_id, invoice_number, client_name, client_email, issue_date, due_date, subtotal, gst_percent, gst_amount, total_amount, status, notes, pdf_path, hash, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (1, f"INV-{abs(days_offset)}", client, f"billing@{client.lower().replace(' ', '')}.com", issue_date.isoformat(), due_date.isoformat(), subtotal, gst_rate, gst_amount, total, status, "For software services", "/mock/path.pdf", doc_hash, datetime.utcnow().isoformat())
    )
    
    proof = create_proof_record("invoice", str(inv_id), doc_hash, signer="0x2ask...f3a9")
    
    execute("UPDATE invoices SET proof_id = ? WHERE id = ?", (proof["id"], inv_id))
    
    create_audit_event(1, "invoice", str(inv_id), "invoice_generated", {"client": client, "amount": total})
    
    return inv_id

def create_transaction(desc, amount, direction, category, days_offset):
    t_date = date.today() + timedelta(days=days_offset)
    insert_and_get_id(
        """
        INSERT INTO transactions (user_id, document_id, date, description, amount, direction, category, confidence, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (1, None, t_date.isoformat(), desc, amount, direction, category, 0.95, datetime.utcnow().isoformat())
    )

def main():
    print("Initializing Database...")
    initialize_database()
    
    print("Clearing old ledger data for a clean presentation...")
    execute("DELETE FROM invoices")
    execute("DELETE FROM transactions")
    execute("DELETE FROM audit_events")
    execute("DELETE FROM proof_records")
    
    print("Injecting new datasets...")
    
    # --- 1. Update GST Reserve via Unpaid Invoices ---
    # Unpaid invoices automatically increase the estimated GST liability in `compute_gst_summary`
    create_demo_invoice("Nexus Tech", 85000, 18.0, "sent", -5) # Pending
    create_demo_invoice("Acme Corp", 120000, 18.0, "overdue", -20) # Overdue (will trigger warnings)
    create_demo_invoice("Stark Industries", 50000, 18.0, "paid", -30) # Paid (GST already collected)
    
    # --- 2. Create Transactions for Income & Expenses ---
    # Income (to boost the overall total to look healthy)
    create_transaction("Stark Industries - INV-30 Payment", 59000, "credit", "income", -28)
    create_transaction("Upwork Escrow Release", 130000, "credit", "income", -10)
    create_transaction("Toptal LLC Direct Deposit", 85000, "credit", "income", -2)

    # Expenses (to show expense categorization)
    create_transaction("AWS Cloud Hosting", 12500, "debit", "software", -15)
    create_transaction("Figma Subscription", 1200, "debit", "software", -14)
    create_transaction("WeWork Coworking space", 25000, "debit", "rent", -10)
    create_transaction("Meta Ads Billing", 45000, "debit", "marketing", -5)
    create_transaction("Zomato Swiggy Food", 3500, "debit", "food", -1)
    
    # Tax/Compliance specific expense
    create_transaction("Advance Tax Payment Q2", 30000, "debit", "tax", -25)
    create_transaction("CA Professional Fees", 8500, "debit", "other", -24)

    print("\n--- Custom Dataset Seed Complete ---")
    print("Go refresh your dashboard. You will now see:")
    print("1. An updated Cash Flow (Income vs Expenses)")
    print("2. A massive spike in your Estimated GST Liability (because we created Pending/Overdue 18% GST invoices)")
    print("3. Warnings on the CFO page regarding the 'overdue' Acme Corp invoice!")

if __name__ == "__main__":
    main()
