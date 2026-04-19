from __future__ import annotations

import hashlib
import hmac as _hmac
import os
from datetime import datetime
from pathlib import Path
from typing import Any

from services.audit_service import create_audit_event
from services.storage import fetch_all, fetch_one, insert_and_get_id, row_to_dict, rows_to_dicts

# Set PROOF_SIGNING_KEY in your .env for production
_SIGNING_KEY = os.getenv("PROOF_SIGNING_KEY", "2ask-ledger-proof-key-v2-change-in-prod").encode()


def hash_bytes(content: bytes) -> str:
    return hashlib.sha256(content).hexdigest()


def hash_file(path: str | Path) -> str:
    return hash_bytes(Path(path).read_bytes())


def _canonical(entity_type: str, entity_id: str, document_hash: str, anchored_at: str) -> str:
    return f"2ask:v2:{entity_type}:{entity_id}:{document_hash}:{anchored_at}"


def _sign(canonical: str) -> str:
    return _hmac.new(_SIGNING_KEY, canonical.encode(), hashlib.sha256).hexdigest()


def _derive_tx_id(entity_type: str, entity_id: str, sig: str) -> str:
    prefix = entity_type[:3].upper()
    return f"2ASK-{prefix}-{sig[:8].upper()}-{sig[8:16].upper()}-{sig[16:24].upper()}"


def create_proof_record(
    entity_type: str,
    entity_id: str,
    document_hash: str,
    signer: str | None = None,
    anchor_type: str = "hmac_sha256",
) -> dict[str, Any]:
    anchored_at = datetime.utcnow().isoformat()
    canonical = _canonical(entity_type, entity_id, document_hash, anchored_at)
    hmac_sig = _sign(canonical)
    tx_id = _derive_tx_id(entity_type, entity_id, hmac_sig)
    ipfs_cid = f"Qm{hashlib.sha256(document_hash.encode()).hexdigest()[:44]}"

    proof_id = insert_and_get_id(
        """
        INSERT INTO proof_records
            (entity_type, entity_id, document_hash, anchored_at, anchor_type,
             tx_id, ipfs_cid, signer, verification_status, hmac_signature)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (entity_type, entity_id, document_hash, anchored_at, anchor_type,
         tx_id, ipfs_cid, signer, "verified", hmac_sig),
    )
    create_audit_event(
        1, "proof", str(proof_id), "proof_anchored",
        {"entity_type": entity_type, "entity_id": entity_id, "tx_id": tx_id},
    )
    return get_proof_by_id(proof_id)


def get_proof_by_id(proof_id: int) -> dict[str, Any]:
    return row_to_dict(fetch_one("SELECT * FROM proof_records WHERE id = ?", (proof_id,)))


def get_proof_by_hash(document_hash: str) -> dict[str, Any] | None:
    return row_to_dict(fetch_one(
        "SELECT * FROM proof_records WHERE document_hash = ? ORDER BY anchored_at DESC LIMIT 1",
        (document_hash,),
    ))


def verify_proof_record(proof: dict[str, Any]) -> dict[str, Any]:
    """
    Recomputes the HMAC-SHA256 over the canonical proof string and compares it
    against the stored signature using a timing-safe comparison. Also verifies
    the deterministic tx_id is consistent with the signature.
    """
    stored_hmac = proof.get("hmac_signature")
    if not stored_hmac:
        return {
            "valid": False,
            "hmac_match": False,
            "tx_id_match": False,
            "reason": "legacy_record_no_hmac",
        }

    canonical = _canonical(
        proof["entity_type"], proof["entity_id"],
        proof["document_hash"], proof["anchored_at"],
    )
    expected_hmac = _sign(canonical)
    hmac_match = _hmac.compare_digest(stored_hmac, expected_hmac)

    expected_tx = _derive_tx_id(proof["entity_type"], proof["entity_id"], expected_hmac)
    tx_match = proof.get("tx_id") == expected_tx

    return {
        "valid": hmac_match and tx_match,
        "hmac_match": hmac_match,
        "tx_id_match": tx_match,
        "canonical_input": canonical,
        "reason": "ok" if (hmac_match and tx_match) else "signature_mismatch",
    }


def verify_chain_integrity() -> dict[str, Any]:
    """
    Walks every proof record ordered by creation time, recomputes each HMAC,
    and reports pass/fail per record. Any tampered row fails independently.
    """
    records = rows_to_dicts(fetch_all(
        "SELECT * FROM proof_records ORDER BY anchored_at ASC"
    ))
    results = []
    for r in records:
        check = verify_proof_record(r)
        results.append({
            "proof_id": r["id"],
            "entity": f"{r['entity_type']}:{r['entity_id']}",
            "tx_id": r.get("tx_id", ""),
            "anchored_at": r["anchored_at"],
            "valid": check["valid"],
            "hmac_match": check.get("hmac_match"),
            "tx_id_match": check.get("tx_id_match"),
            "reason": check.get("reason"),
        })

    passed = sum(1 for r in results if r["valid"])
    failed = len(results) - passed
    return {
        "chain_valid": failed == 0,
        "total_records": len(records),
        "passed": passed,
        "failed": failed,
        "records": results,
    }


def get_proof_history(entity_type: str, entity_id: str) -> list[dict[str, Any]]:
    rows = fetch_all(
        "SELECT * FROM proof_records WHERE entity_type = ? AND entity_id = ? ORDER BY anchored_at DESC",
        (entity_type, entity_id),
    )
    return rows_to_dicts(rows)


def list_proofs(limit: int = 50) -> list[dict[str, Any]]:
    rows = fetch_all("SELECT * FROM proof_records ORDER BY anchored_at DESC LIMIT ?", (limit,))
    return rows_to_dicts(rows)
