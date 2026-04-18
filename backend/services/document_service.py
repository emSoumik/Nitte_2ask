from __future__ import annotations

import csv
import io
import re
from datetime import date, datetime
from pathlib import Path
from typing import Any

import fitz

from services.rag_service import index_document_text
from services.audit_service import create_audit_event
from services.proof_service import create_proof_record, hash_bytes
from services.storage import UPLOAD_DIR, fetch_one, insert_and_get_id, row_to_dict


def classify_document(file_name: str, content: bytes) -> str:
    lowered = file_name.lower()
    text_sample = ""
    if lowered.endswith(".pdf"):
        try:
            with fitz.open(stream=content, filetype="pdf") as doc:
                preview_pages = []
                for index, page in enumerate(doc):
                    if index >= 2:
                        break
                    preview_pages.append(page.get_text())
                text_sample = " ".join(preview_pages).lower()
        except Exception:
            text_sample = ""
    if "invoice" in lowered or "invoice" in text_sample:
        return "invoice_pdf"
    if lowered.endswith(".csv"):
        return "bank_statement_csv"
    if "statement" in lowered or "account" in text_sample or "withdrawal" in text_sample:
        return "bank_statement_pdf"
    if "gst" in lowered or "gst" in text_sample:
        return "gst_supporting_doc"
    return "expense_doc"


def save_upload(file_name: str, content: bytes) -> str:
    timestamp = datetime.utcnow().strftime("%Y%m%d%H%M%S%f")
    safe_name = re.sub(r"[^a-zA-Z0-9._-]", "_", file_name)
    path = UPLOAD_DIR / f"{timestamp}_{safe_name}"
    path.write_bytes(content)
    return str(path.resolve())


def parse_transactions_from_csv(content: bytes) -> list[dict[str, Any]]:
    reader = csv.DictReader(io.StringIO(content.decode("utf-8")))
    transactions = []
    for row in reader:
        description = (
            row.get("description")
            or row.get("narration")
            or row.get("particulars")
            or row.get("details")
            or "Bank transaction"
        )
        # Handle "Professional Ledger" columns
        client = row.get("client") or row.get("client_name") or row.get("beneficiary")
        category_hint = row.get("category") or row.get("type") or row.get("tag")
        
        if client:
            description = f"{description} | Client: {client}"
        if category_hint:
            description = f"{description} ({category_hint})"

        amount_raw = row.get("amount") or row.get("debit") or row.get("credit") or "0"
        amount = _safe_amount(amount_raw)
        direction = _infer_direction(row, amount)
        txn_date = row.get("date") or row.get("txn_date") or row.get("transaction_date") or datetime.utcnow().date().isoformat()
        transactions.append(
            {
                "date": _normalize_date(txn_date),
                "description": description.strip(),
                "amount": abs(amount),
                "direction": direction,
            }
        )
    return transactions


def parse_transactions_from_pdf(content: bytes) -> list[dict[str, Any]]:
    lines: list[str] = []
    with fitz.open(stream=content, filetype="pdf") as doc:
        for page in doc:
            lines.extend(page.get_text().splitlines())
    transactions = []
    # Refined patterns for better extraction
    # Matches DD/MM/YYYY, DD-MM-YYYY, DD MMM YYYY, etc.
    date_pattern = re.compile(
        r"(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{1,2}\s(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s\d{2,4})",
        re.IGNORECASE
    )
    # Matches amounts with commas/dots, rupee symbol prefix, and negative sign
    amount_pattern = re.compile(r"(?:Rs\.?|₹|INR)?\s?(-?\d[\d,]*\.?\d{0,2})", re.IGNORECASE)
    for line in lines:
        if not date_pattern.search(line):
            continue
        amounts = amount_pattern.findall(line.replace("₹", ""))
        if not amounts:
            continue
        
        # Heuristic: The last numerical value on a line is often the balance or amount
        # We take the middle one if it looks like a debit/credit column
        raw_amount = amounts[-1]
        amount = abs(_safe_amount(raw_amount))
        
        if amount < 0.01:
            continue
            
        date_match = date_pattern.search(line)
        detected_date = _normalize_date(date_match.group(1))
        
        # Sanity check: Date should not be in the future (demo safe)
        try:
            if date.fromisoformat(detected_date) > date.today():
                 detected_date = date.today().isoformat()
        except ValueError:
            detected_date = date.today().isoformat()

        description = line[date_match.end():].strip(" -") if date_match else line.strip()
        direction = "credit" if any(token in line.lower() for token in ["cr", "credit", "deposit", "received", "inward"]) else "debit"
        
        transactions.append(
            {
                "date": detected_date,
                "description": description or "Statement item",
                "amount": amount,
                "direction": direction,
            }
        )
    return transactions[:200]


def _normalize_date(value: str) -> str:
    value = value.strip()
    # Support common Indian/Intl formats: DD-MM-YYYY, YYYY-MM-DD, DD/MM/YY, etc.
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%d/%m/%y", "%m/%d/%Y", "%b %d, %Y", "%d %b %Y"):
        try:
            return datetime.strptime(value, fmt).date().isoformat()
        except ValueError:
            continue
    return date.today().isoformat()


def _safe_amount(value: str) -> float:
    cleaned = re.sub(r"[^\d.\-]", "", str(value))
    try:
        return float(cleaned or 0)
    except ValueError:
        return 0.0


def _infer_direction(row: dict[str, Any], amount: float) -> str:
    if row.get("credit"):
        return "credit"
    if row.get("debit"):
        return "debit"
    value = " ".join(str(v).lower() for v in row.values())
    if any(token in value for token in ["credit", "received", "deposit", "cr"]):
        return "credit"
    return "debit" if amount >= 0 else "credit"


def summarize_document(document_type: str, transactions_count: int) -> str:
    if document_type.startswith("bank_statement"):
        return f"Parsed {transactions_count} bank transactions and prepared them for categorization."
    if document_type == "invoice_pdf":
        return "Indexed uploaded invoice PDF and created a tamper-evident document hash."
    return "Stored supporting financial document with proof-ready hashing."


def extract_text_for_indexing(file_name: str, content: bytes, document_type: str, parsed_transactions: list[dict[str, Any]]) -> str:
    if document_type == "bank_statement_csv":
        lines = [
            f"{txn['date']} | {txn['description']} | {txn['direction']} | Rs {txn['amount']:.2f}"
            for txn in parsed_transactions[:200]
        ]
        return "\n".join(lines)

    if file_name.lower().endswith(".pdf"):
        try:
            with fitz.open(stream=content, filetype="pdf") as doc:
                pages = [page.get_text() for page in doc]
            return "\n".join(page for page in pages if page.strip())
        except Exception:
            return ""
    return ""


def register_document(user_id: int, file_name: str, content: bytes) -> dict[str, Any]:
    document_type = classify_document(file_name, content)
    path = save_upload(file_name, content)
    doc_hash = hash_bytes(content)

    parsed_transactions = []
    if document_type == "bank_statement_csv":
        parsed_transactions = parse_transactions_from_csv(content)
    elif document_type == "bank_statement_pdf":
        parsed_transactions = parse_transactions_from_pdf(content)

    doc_id = insert_and_get_id(
        """
        INSERT INTO uploaded_documents (user_id, file_name, file_type, document_type, file_path, hash, parsed_status, extracted_summary, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            file_name,
            Path(file_name).suffix.lower().replace(".", "") or "bin",
            document_type,
            path,
            doc_hash,
            "parsed" if document_type.startswith("bank_statement") else "stored",
            summarize_document(document_type, len(parsed_transactions)),
            datetime.utcnow().isoformat(),
        ),
    )

    proof = None
    if document_type in {"invoice_pdf", "bank_statement_pdf"}:
        user = row_to_dict(fetch_one("SELECT * FROM users WHERE id = ?", (user_id,)))
        proof = create_proof_record("document", str(doc_id), doc_hash, signer=user.get("wallet_address"))

    create_audit_event(
        user_id,
        "document",
        str(doc_id),
        "document_uploaded",
        {"file_name": file_name, "document_type": document_type},
    )
    if parsed_transactions:
        create_audit_event(
            user_id,
            "document",
            str(doc_id),
            "document_parsed",
            {"transactions_count": len(parsed_transactions)},
        )

    extracted_text = extract_text_for_indexing(file_name, content, document_type, parsed_transactions)
    if extracted_text.strip():
        index_document_text(doc_id, file_name, extracted_text, source_type="uploaded_document")
        from services.gemma_service import extract_document_json
        extract_document_json(extracted_text)

    document = row_to_dict(fetch_one("SELECT * FROM uploaded_documents WHERE id = ?", (doc_id,)))
    return {
        "document": document,
        "parsed_transactions": parsed_transactions,
        "proof_record": proof,
    }


def delete_document(doc_id: int):
    # Cascading deletes in code since foreign keys are optional in this setup
    from services.storage import execute
    
    # 1. Delete associated transactions
    execute("DELETE FROM transactions WHERE document_id = ?", (doc_id,))
    
    # 2. Delete associated RAG chunks
    execute("DELETE FROM document_chunks WHERE document_id = ? AND source_type = 'uploaded_document'", (doc_id,))
    
    # 3. Delete the document entry
    execute("DELETE FROM uploaded_documents WHERE id = ?", (doc_id,))
    
    return True
