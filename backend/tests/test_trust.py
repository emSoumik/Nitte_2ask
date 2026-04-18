import hashlib
from services.proof_service import hash_bytes, create_proof_record, get_proof_by_hash

def test_hash_consistency():
    content = b"Freelancer Invoice #101 - Amount: Rs 5000"
    h1 = hash_bytes(content)
    h2 = hash_bytes(content)
    assert h1 == h2
    
def test_tamper_detection():
    # 1. Create original content and hash
    original_content = b"Original record: Payment from Client A"
    original_hash = hash_bytes(original_content)
    
    # 2. Simulate anchoring in trust layer
    proof = create_proof_record("test_doc", "1", original_hash)
    assert proof["document_hash"] == original_hash
    
    # 3. Modify content (tamper)
    tampered_content = b"Original record: Payment from Client B" # Changed A to B
    tampered_hash = hash_bytes(tampered_content)
    
    # 4. Verify that proof lookup for tampered content fails or mismatch is detected
    lookup = get_proof_by_hash(tampered_hash)
    assert lookup is None, "Tampered content should not have a matching proof record"
    
    # 5. Verify original still matches
    original_lookup = get_proof_by_hash(original_hash)
    assert original_lookup is not None
    assert original_lookup["document_hash"] == original_hash

if __name__ == "__main__":
    # Simple manual runner for demo purposes
    print("Running Trust Layer Tests...")
    try:
        test_hash_consistency()
        print("[PASS] Hash Consistency")
        test_tamper_detection()
        print("[PASS] Tamper Detection")
        print("\nAll trust tests passed. Integrity layer is robust.")
    except Exception as e:
        print(f"[ERROR] {e}")
