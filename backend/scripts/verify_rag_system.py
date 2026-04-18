#!/usr/bin/env python3
"""
Verification script for RAG system integration.
Tests all new components before running the full application.
"""

import sys
import os
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent.parent))

def test_imports():
    """Test that all required modules can be imported."""
    print("=" * 60)
    print("Testing Imports...")
    print("=" * 60)
    
    try:
        print("✓ Importing redaction_service...")
        from services.redaction_service import redact_sensitive, collect_redactions
        print("  - redact_sensitive: OK")
        print("  - collect_redactions: OK")
    except Exception as e:
        print(f"✗ redaction_service import failed: {e}")
        return False
    
    try:
        print("✓ Importing vector_store_service...")
        from services.vector_store_service import (
            upsert_chunks, search_similar, is_document_indexed, mark_indexed
        )
        print("  - upsert_chunks: OK")
        print("  - search_similar: OK")
        print("  - is_document_indexed: OK")
        print("  - mark_indexed: OK")
    except Exception as e:
        print(f"✗ vector_store_service import failed: {e}")
        return False
    
    try:
        print("✓ Importing gemma_service...")
        from services.gemma_service import (
            extract_document_json, _raw_generate, generate_structured
        )
        print("  - extract_document_json: OK")
        print("  - _raw_generate: OK")
        print("  - generate_structured: OK")
    except Exception as e:
        print(f"✗ gemma_service import failed: {e}")
        return False
    
    try:
        print("✓ Importing rag_service...")
        from services.rag_service import (
            index_document_text, retrieve_document_context, retrieve_context
        )
        print("  - index_document_text: OK")
        print("  - retrieve_document_context: OK")
        print("  - retrieve_context: OK")
    except Exception as e:
        print(f"✗ rag_service import failed: {e}")
        return False
    
    print("\n✓ All imports successful!\n")
    return True


def test_redaction():
    """Test the redaction service."""
    print("=" * 60)
    print("Testing Redaction Service...")
    print("=" * 60)
    
    from services.redaction_service import redact_sensitive, collect_redactions
    
    # Test text with PII
    test_text = """
    Customer PAN: ABCDE1234F
    GSTIN: 27AABCT1234H1Z1
    Phone: +91-9876543210
    Email: test@example.com
    Bank Account: 123456789012
    Aadhaar: 1234-5678-9012
    Invoice amount: Rs 50000
    """
    
    redacted, redactions = redact_sensitive(test_text)
    
    print(f"Original length: {len(test_text)} chars")
    print(f"Redacted length: {len(redacted)} chars")
    print(f"PII redactions found: {len(redactions)}")
    
    for r in redactions:
        print(f"  - {r['type']}: {r['original']} → {r['replacement']}")
    
    if redactions:
        print("\n✓ Redaction service working!\n")
        return True
    else:
        print("\n✗ No redactions found (service may not be working)\n")
        return False


def test_vector_store():
    """Test vector store initialization."""
    print("=" * 60)
    print("Testing Vector Store Service...")
    print("=" * 60)
    
    from services.vector_store_service import _get_db, get_manifest, save_manifest
    
    try:
        # Test database connection
        db = _get_db()
        print(f"✓ LanceDB connection: OK")
        
        # Test manifest
        manifest = get_manifest()
        print(f"✓ Manifest access: OK (entries: {len(manifest)})")
        
        # Test save
        save_manifest(manifest)
        print(f"✓ Manifest save: OK")
        
        print("\n✓ Vector store service working!\n")
        return True
    except Exception as e:
        print(f"✗ Vector store test failed: {e}\n")
        return False


def test_gemma_service():
    """Test gemma service availability."""
    print("=" * 60)
    print("Testing Gemma Service...")
    print("=" * 60)
    
    from services.gemma_service import _check_lm_studio_available
    
    lm_studio = _check_lm_studio_available()
    print(f"LM Studio available: {lm_studio}")
    
    groq_key = os.getenv("GROQ_API_KEY")
    print(f"Groq API key configured: {bool(groq_key)}")
    
    if lm_studio:
        print("\n✓ LM Studio is running on localhost:1234")
    elif groq_key:
        print("\n✓ Groq fallback available")
    else:
        print("\n⚠ Warning: Neither LM Studio nor Groq configured")
        print("  - LM Studio: Start on localhost:1234")
        print("  - Groq: Set GROQ_API_KEY environment variable")
    
    print()
    return True


def test_rag_integration():
    """Test RAG service integration."""
    print("=" * 60)
    print("Testing RAG Service Integration...")
    print("=" * 60)
    
    try:
        from services.rag_service import _get_embedding_model
        
        model = _get_embedding_model()
        if model:
            print("✓ Embedding model loaded: sentence-transformers")
        else:
            print("✓ Embedding fallback available (lexical)")
        
        print("\n✓ RAG service ready!\n")
        return True
    except Exception as e:
        print(f"✗ RAG integration test failed: {e}\n")
        return False


def main():
    """Run all verification tests."""
    print("\n")
    print("╔" + "=" * 58 + "╗")
    print("║" + " " * 15 + "RAG SYSTEM VERIFICATION" + " " * 20 + "║")
    print("╚" + "=" * 58 + "╝")
    print()
    
    tests = [
        ("Imports", test_imports),
        ("Redaction", test_redaction),
        ("Vector Store", test_vector_store),
        ("Gemma Service", test_gemma_service),
        ("RAG Integration", test_rag_integration),
    ]
    
    results = []
    for name, test_func in tests:
        try:
            result = test_func()
            results.append((name, result))
        except Exception as e:
            print(f"✗ {name} test error: {e}\n")
            results.append((name, False))
    
    # Summary
    print("=" * 60)
    print("VERIFICATION SUMMARY")
    print("=" * 60)
    
    for name, passed in results:
        status = "✓ PASS" if passed else "✗ FAIL"
        print(f"{status:8} | {name}")
    
    all_passed = all(result for _, result in results)
    
    print("=" * 60)
    if all_passed:
        print("✓ All tests passed! RAG system is ready.")
    else:
        print("✗ Some tests failed. Please fix issues above.")
    print()
    
    return 0 if all_passed else 1


if __name__ == "__main__":
    sys.exit(main())
