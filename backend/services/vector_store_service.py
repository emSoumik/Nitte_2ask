import os
import json
import lancedb

DB_DIR = os.path.join(os.path.dirname(__file__), "..", "vector_db")
MANIFEST_PATH = os.path.join(DB_DIR, "index_manifest.json")

def _get_db():
    if not os.path.exists(DB_DIR):
        os.makedirs(DB_DIR, exist_ok=True)
    return lancedb.connect(DB_DIR)

def get_manifest():
    if not os.path.exists(MANIFEST_PATH):
        return {}
    with open(MANIFEST_PATH, "r") as f:
        return json.load(f)

def save_manifest(manifest):
    with open(MANIFEST_PATH, "w") as f:
        json.dump(manifest, f, indent=2)

def is_document_indexed(doc_id: str) -> bool:
    manifest = get_manifest()
    return f"uploaded_document:{doc_id}" in manifest

def mark_indexed(doc_id: str, model: str, version: str):
    manifest = get_manifest()
    manifest[f"uploaded_document:{doc_id}"] = {
        "embedding_model": model,
        "redaction_version": version
    }
    save_manifest(manifest)

def upsert_chunks(chunks: list[dict]):
    if not chunks:
        return
    db = _get_db()
    
    # We must ensure that vectors are list of floats for insertion unless pyarrow is used
    # LanceDB natively handles dict insertion well
    if "financial_records" not in db.table_names():
        db.create_table("financial_records", data=chunks)
    else:
        table = db.open_table("financial_records")
        table.add(chunks)

def search_similar(query_vector: list[float], top_k: int = 5) -> list[dict]:
    db = _get_db()
    if "financial_records" not in db.table_names():
        return []
    
    table = db.open_table("financial_records")
    return table.search(query_vector).limit(top_k).to_list()
