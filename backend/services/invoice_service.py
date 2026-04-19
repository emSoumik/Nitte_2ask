from __future__ import annotations

from datetime import datetime
from pathlib import Path
import json
import fitz
import base64
import tempfile

from models.schemas import InvoiceCreateRequest
from services.audit_service import create_audit_event
from services.proof_service import create_proof_record, hash_file, hash_bytes
from services.rag_service import index_document_text
from services.storage import GENERATED_DIR, fetch_one, insert_and_get_id, row_to_dict, execute


def _invoice_number() -> str:
    return f"2ASK-{datetime.utcnow().strftime('%Y')}-{datetime.utcnow().strftime('%H%M%S')}"


def _generate_pdf(invoice_number: str, payload: InvoiceCreateRequest, user: dict) -> str:
    pdf_path = GENERATED_DIR / f"{invoice_number}.pdf"
    doc = fitz.open()
    page = doc.new_page(width=595, height=842) # A4

    # Theme Colors
    c_bg = (0.98, 0.97, 0.94) # Elegant Cream/Off-white
    c_black = (0.05, 0.05, 0.05)
    c_muted = (0.4, 0.4, 0.4)
    c_divider = (0.8, 0.8, 0.8)

    # Background
    page.draw_rect(fitz.Rect(0, 0, 595, 842), color=None, fill=c_bg)

    # Header: "Invoice"
    # Large, bold, statement font
    page.insert_text((50, 100), "Invoice", fontsize=64, fontname="hebo", color=c_black)
    
    # Date and Number (Right aligned)
    issue_date_str = payload.issue_date.strftime("%d %B %Y")
    page.insert_text((545, 85), issue_date_str, fontsize=11, fontname="helv", color=c_black, align=2)
    page.insert_text((545, 100), f"Invoice No. {invoice_number}", fontsize=11, fontname="hebo", color=c_black, align=2)

    # Divider
    page.draw_line((50, 130), (545, 130), color=c_divider, width=0.5)

    # Billed To Section
    y_billed = 160
    page.insert_text((50, y_billed), "Billed to:", fontsize=11, fontname="hebo", color=c_black)
    y_billed += 20
    page.insert_text((50, y_billed), payload.client_name, fontsize=12, fontname="helv", color=c_black)
    if payload.client_email:
        y_billed += 15
        page.insert_text((50, y_billed), payload.client_email, fontsize=10, fontname="helv", color=c_muted)
    if payload.recipient_address:
        y_billed += 15
        # Split address if multiline
        for part in payload.recipient_address.split('\n'):
            page.insert_text((50, y_billed), part.strip(), fontsize=10, fontname="helv", color=c_muted)
            y_billed += 12

    # Divider below Billing
    page.draw_line((50, 240), (545, 240), color=c_divider, width=0.5)

    # Table Headers
    y_table = 405
    page.insert_text((50, y_table), "Description", fontsize=11, fontname="hebo", color=c_black)
    page.insert_text((400, y_table), "Rate", fontsize=11, fontname="hebo", color=c_black, align=2)
    page.insert_text((470, y_table), "Hours", fontsize=11, fontname="hebo", color=c_black, align=2)
    page.insert_text((545, y_table), "Amount", fontsize=11, fontname="hebo", color=c_black, align=2)
    
    page.draw_line((50, y_table + 10), (545, y_table + 10), color=c_black, width=1)

    # Table Items
    y = y_table + 30
    for item in payload.items:
        page.insert_text((50, y), item.description, fontsize=11, fontname="helv", color=c_black)
        page.insert_text((400, y), f"Rs {item.unit_price:,.2f}", fontsize=11, fontname="helv", color=c_black, align=2)
        page.insert_text((470, y), f"{item.quantity:g}", fontsize=11, fontname="helv", color=c_black, align=2)
        page.insert_text((545, y), f"Rs {(item.quantity * item.unit_price):,.2f}", fontsize=11, fontname="helv", color=c_black, align=2)
        y += 24
        page.draw_line((50, y-6), (545, y-6), color=c_divider, width=0.5)
        y += 10
        if y > 600: break # Safety

    # Totals Section (Right side)
    y += 10
    gst_amount = payload.subtotal * payload.gst_percent / 100
    total_amount = payload.subtotal + gst_amount

    page.insert_text((470, y), "Subtotal", fontsize=11, fontname="hebo", color=c_black, align=2)
    page.insert_text((545, y), f"Rs {payload.subtotal:,.2f}", fontsize=11, fontname="helv", color=c_black, align=2)
    y += 24
    page.insert_text((470, y), f"Tax ({payload.gst_percent:g}%)", fontsize=11, fontname="hebo", color=c_black, align=2)
    page.insert_text((545, y), f"Rs {gst_amount:,.2f}", fontsize=11, fontname="helv", color=c_black, align=2)
    
    y += 15
    page.draw_line((420, y), (545, y), color=c_black, width=0.8)
    y += 20
    page.insert_text((470, y), "Total", fontsize=12, fontname="hebo", color=c_black, align=2)
    page.insert_text((545, y), f"Rs {total_amount:,.2f}", fontsize=14, fontname="hebo", color=c_black, align=2)

    # Footer Section
    # Divider for Footer
    page.draw_line((50, 750), (545, 750), color=c_divider, width=0.5)

    # Bottom Part 1: Payment Information
    y_footer = 780
    page.insert_text((50, y_footer), "Payment Information", fontsize=11, fontname="helv-bold", color=c_black)
    y_footer += 20
    page.insert_text((50, y_footer), user.get('bank_name') or 'Bank Details Not Provided', fontsize=10, fontname="helv", color=c_black)
    y_footer += 14
    page.insert_text((50, y_footer), f"Account No: {user.get('bank_account_number') or 'N/A'}", fontsize=9, fontname="helv", color=c_muted)
    y_footer += 12
    page.insert_text((50, y_footer), f"IFSC/SWIFT: {user.get('bank_ifsc') or 'N/A'}", fontsize=9, fontname="helv", color=c_muted)

    # Bottom Part 2: Sender Info (Right aligned)
    y_sender = 780
    page.insert_text((545, y_sender), user.get('name') or '2ASK Ledger', fontsize=11, fontname="helv-bold", color=c_black, align=2)
    y_sender += 20
    if user.get('address'):
        for part in user.get('address').split('\n'):
            page.insert_text((545, y_sender), part.strip(), fontsize=9, fontname="helv", color=c_muted, align=2)
            y_sender += 12
    if user.get('phone_number'):
        page.insert_text((545, y_sender), user.get('phone_number'), fontsize=9, fontname="helv", color=c_muted, align=2)
        y_sender += 12
    if user.get('email'):
        page.insert_text((545, y_sender), user.get('email'), fontsize=9, fontname="helv", color=c_muted, align=2)
        y_sender += 12
    if user.get('gst_number'):
        page.insert_text((545, y_sender), f"GSTIN: {user.get('gst_number')}", fontsize=9, fontname="helv-bold", color=c_black, align=2)

    # Digital Trust Mark (Center-Bottom)
    page.insert_text((297, 820), f"2ASK VERIFIED LEDGER DOCUMENT | SHA-256: {payload.content_hash[:24]}...{payload.content_hash[-8:]}", fontsize=6, fontname="helv", color=c_divider, align=1)
    page.insert_text((297, 830), f"TX: {payload.content_hash[:32].upper()}", fontsize=5, fontname="helv", color=c_divider, align=1)

    doc.save(pdf_path)
    doc.close()
    return str(pdf_path.resolve())


def _embed_pdf_hash_metadata(pdf_path: str | Path, invoice_number: str, user: dict, source_hash: str) -> None:
    with fitz.open(pdf_path) as doc:
        metadata = doc.metadata or {}
        metadata.update(
            {
                "title": invoice_number,
                "author": user.get("name") or "2ASK Ledger",
                "subject": f"2ASK Ledger invoice hash: {source_hash}",
                "keywords": f"2ASK Ledger,invoice,sha256:{source_hash}",
                "creator": "2ASK Ledger",
                "producer": "2ASK Ledger PDF Engine",
            }
        )
        doc.set_metadata(metadata)
        doc.saveIncr()


def create_invoice(payload: InvoiceCreateRequest, user_id: int = 1) -> dict:
    # Use fetch_one and row_to_dict to get the full user profile including new bank/identity fields
    user = row_to_dict(fetch_one("SELECT * FROM users WHERE id = ?", (user_id,))) or {}
    
    if not user.get("gst_registered"):
        payload.gst_percent = 0.0
        
    invoice_number = _invoice_number()
    
    # Pre-generate a semantic content hash for the footer
    items_str = "|".join([f"{i.description}:{i.quantity}" for i in payload.items])
    content_payload = f"{invoice_number}|{payload.client_name}|{payload.subtotal}|{items_str}"
    payload.content_hash = hash_bytes(content_payload.encode())
    
    # Pass the full user object to the PDF generator
    pdf_path = _generate_pdf(invoice_number, payload, user=user)
    gst_amount = round(payload.subtotal * payload.gst_percent / 100, 2)
    total_amount = round(payload.subtotal + gst_amount, 2)
    metadata_hash = hash_file(pdf_path)
    _embed_pdf_hash_metadata(pdf_path, invoice_number, user, metadata_hash)
    doc_hash = hash_file(pdf_path)

    invoice_id = insert_and_get_id(
        """
        INSERT INTO invoices (
            user_id, invoice_number, client_name, client_email, sender_address, recipient_address,
            issue_date, due_date, subtotal, gst_percent, gst_amount, total_amount, 
            status, notes, line_items_json, pdf_path, hash, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            invoice_number,
            payload.client_name,
            payload.client_email,
            user.get('address'), # Use user's saved address
            payload.recipient_address,
            payload.issue_date.isoformat(),
            payload.due_date.isoformat(),
            payload.subtotal,
            payload.gst_percent,
            gst_amount,
            total_amount,
            "draft",
            payload.notes,
            json.dumps([i.dict() for i in payload.items]),
            pdf_path,
            doc_hash,
            datetime.utcnow().isoformat(),
        ),
    )

    proof = create_proof_record("invoice", str(invoice_id), doc_hash, signer=user.get("wallet_address"))
    execute("UPDATE invoices SET proof_id = ? WHERE id = ?", (proof["id"], invoice_id))
    
    index_document_text(
        invoice_id,
        invoice_number,
        (
            f"Invoice {invoice_number} to {payload.client_name}. Items: {', '.join([i.description for i in payload.items])}. "
            f"Total: Rs {total_amount:,.2f}."
        ),
        source_type="invoice_document",
    )
    
    # Return the full invoice record from DB to satisfy response_model
    return row_to_dict(fetch_one("SELECT * FROM invoices WHERE id = ?", (invoice_id,)))


def update_invoice_status(invoice_id: int, status: str, user_id: int = 1) -> dict:
    execute("UPDATE invoices SET status = ? WHERE id = ?", (status, invoice_id))
    
    invoice = row_to_dict(fetch_one("SELECT * FROM invoices WHERE id = ?", (invoice_id,)))
    
    # If marked as paid, create a corresponding transaction for the ledger
    if status == "paid" and invoice:
        insert_and_get_id(
            """
            INSERT INTO transactions (user_id, date, description, amount, direction, category, confidence, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                datetime.utcnow().date().isoformat(),
                f"Payment Received: Invoice {invoice['invoice_number']} - {invoice['client_name']}",
                invoice["total_amount"],
                "credit",
                "income",
                1.0,
                datetime.utcnow().isoformat(),
            ),
        )

    action_map = {
        "sent": "invoice_sent",
        "reminder_sent": "payment_reminder_sent",
        "paid": "payment_marked_paid",
    }
    create_audit_event(user_id, "invoice", str(invoice_id), action_map.get(status, "invoice_updated"), {"status": status})
    return invoice
