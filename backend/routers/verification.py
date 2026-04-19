from fastapi import APIRouter, Body, File, HTTPException, UploadFile

from models.schemas import ChainVerificationResponse, VerificationCheckDetail, VerificationResponse
from services.audit_service import create_audit_event
from services.proof_service import (
    get_proof_by_hash,
    hash_bytes,
    verify_chain_integrity,
    verify_proof_record,
)

router = APIRouter(prefix="/verification", tags=["Verification"])


@router.post("/document", response_model=VerificationResponse)
async def verify_document(file: UploadFile = File(...)):
    content = await file.read()
    document_hash = hash_bytes(content)
    proof = get_proof_by_hash(document_hash)
    create_audit_event(
        1, "verification", file.filename or "uploaded",
        "document_verified", {"hash": document_hash, "matched": bool(proof)},
    )

    if not proof:
        return {
            "verified": False,
            "document_hash": document_hash,
            "proof_record": None,
            "integrity_check": None,
            "message": "Hash not found in ledger. This document was not issued or archived by 2ASK Ledger.",
        }

    check = verify_proof_record(proof)
    return {
        "verified": check["valid"],
        "document_hash": document_hash,
        "proof_record": proof,
        "integrity_check": VerificationCheckDetail(**{
            k: check.get(k) for k in ("hmac_match", "tx_id_match", "canonical_input", "reason")
        }),
        "message": (
            "HMAC-SHA256 signature verified. Document hash matches anchored record and tx_id is consistent."
            if check["valid"] else
            "Signature mismatch. The proof record may have been tampered with."
        ),
    }


@router.post("/hash", response_model=VerificationResponse)
async def verify_by_hash(document_hash: str = Body(..., embed=True)):
    proof = get_proof_by_hash(document_hash)
    create_audit_event(
        1, "verification", document_hash, "hash_verified", {"matched": bool(proof)}
    )

    if not proof:
        return {
            "verified": False,
            "document_hash": document_hash,
            "proof_record": None,
            "integrity_check": None,
            "message": "No proof record found for this hash.",
        }

    check = verify_proof_record(proof)
    return {
        "verified": check["valid"],
        "document_hash": document_hash,
        "proof_record": proof,
        "integrity_check": VerificationCheckDetail(**{
            k: check.get(k) for k in ("hmac_match", "tx_id_match", "canonical_input", "reason")
        }),
        "message": (
            "HMAC-SHA256 signature verified. Proof record is authentic and untampered."
            if check["valid"] else
            "Signature mismatch detected on stored proof record."
        ),
    }


@router.get("/chain", response_model=ChainVerificationResponse)
def verify_chain():
    result = verify_chain_integrity()
    create_audit_event(
        1, "verification", "chain", "chain_integrity_checked",
        {"total": result["total_records"], "passed": result["passed"], "failed": result["failed"]},
    )
    return result
