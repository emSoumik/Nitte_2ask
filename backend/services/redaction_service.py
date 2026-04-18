import re
from typing import List, Dict, Any


def redact_sensitive(text: str) -> tuple[str, List[Dict[str, Any]]]:
    """
    Masks PII like GSTIN, PAN, Phone numbers, and Bank Accounts.
    Returns tuple: (redacted_text, list_of_replacements)
    """
    if not text:
        return text, []
    
    redactions = []
    original_text = text
    
    # PAN: 5 uppercase letters, 4 digits, 1 uppercase letter
    pan_pattern = r'\b[A-Z]{5}\d{4}[A-Z]\b'
    for match in re.finditer(pan_pattern, text):
        redactions.append({
            "type": "PAN",
            "original": match.group(0),
            "position": match.span(),
            "replacement": "[PAN_REDACTED]"
        })
    text = re.sub(pan_pattern, '[PAN_REDACTED]', text)
    
    # GSTIN: Indian GST Identification Number
    gstin_pattern = r'\b\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}Z[A-Z\d]{1}\b'
    for match in re.finditer(gstin_pattern, original_text):
        redactions.append({
            "type": "GSTIN",
            "original": match.group(0),
            "position": match.span(),
            "replacement": "[GSTIN_REDACTED]"
        })
    text = re.sub(gstin_pattern, '[GSTIN_REDACTED]', text)
    
    # Bank Account Numbers (9 to 18 digits)
    account_pattern = r'\b\d{9,18}\b'
    for match in re.finditer(account_pattern, original_text):
        value = match.group(0)
        # Avoid redacting dates like 2024-01-15
        if re.match(r'\d{4}-\d{2}-\d{2}', value) or re.match(r'\d{2}/\d{2}/\d{4}', value):
            continue
        redactions.append({
            "type": "BANK_ACCOUNT",
            "original": value,
            "position": match.span(),
            "replacement": "[ACCOUNT_REDACTED]"
        })
    text = re.sub(account_pattern, '[ACCOUNT_REDACTED]', text)
    
    # Indian Phone Numbers
    phone_pattern = r'\b(?:(?:\+|0{0,2})91(\s*[-]?\s*)?|[0]?)?[6789]\d{9}\b'
    for match in re.finditer(phone_pattern, original_text):
        redactions.append({
            "type": "PHONE",
            "original": match.group(0),
            "position": match.span(),
            "replacement": "[PHONE_REDACTED]"
        })
    text = re.sub(phone_pattern, '[PHONE_REDACTED]', text)
    
    # Email addresses
    email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
    for match in re.finditer(email_pattern, original_text):
        redactions.append({
            "type": "EMAIL",
            "original": match.group(0),
            "position": match.span(),
            "replacement": "[EMAIL_REDACTED]"
        })
    text = re.sub(email_pattern, '[EMAIL_REDACTED]', text)
    
    # Aadhaar Numbers (12 digits with optional spaces/hyphens)
    aadhaar_pattern = r'\b\d{4}\s?-?\s?\d{4}\s?-?\s?\d{4}\b'
    for match in re.finditer(aadhaar_pattern, original_text):
        redactions.append({
            "type": "AADHAAR",
            "original": match.group(0),
            "position": match.span(),
            "replacement": "[AADHAAR_REDACTED]"
        })
    text = re.sub(aadhaar_pattern, '[AADHAAR_REDACTED]', text)
    
    return text, redactions


def collect_redactions(text: str) -> List[Dict[str, Any]]:
    """
    Collects all PII redactions from text without modifying it.
    Returns list of redaction metadata.
    """
    _, redactions = redact_sensitive(text)
    return redactions
