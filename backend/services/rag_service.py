from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from functools import lru_cache
import re
from typing import Any

import numpy as np

from services.storage import bulk_insert, execute, fetch_all, initialize_database, rows_to_dicts
from services.vector_store_service import upsert_chunks, search_similar, is_document_indexed, mark_indexed
from services.redaction_service import redact_sensitive

_embedding_model = None


@dataclass
class RetrievedChunk:
    source_type: str
    source_label: str
    excerpt: str
    score: float


def _get_embedding_model():
    global _embedding_model
    if _embedding_model is None:
        try:
            from sentence_transformers import SentenceTransformer

            _embedding_model = SentenceTransformer("all-MiniLM-L6-v2", local_files_only=True)
        except Exception:
            _embedding_model = False
    return _embedding_model


def _embed_texts(texts: list[str]) -> np.ndarray:
    model = _get_embedding_model()
    if model:
        embeddings = model.encode(texts, normalize_embeddings=True, show_progress_bar=False)
        return np.asarray(embeddings, dtype=np.float32)
    return _lexical_embeddings(texts)


def _lexical_embeddings(texts: list[str], dim: int = 512) -> np.ndarray:
    matrix = np.zeros((len(texts), dim), dtype=np.float32)
    for row_index, text in enumerate(texts):
        tokens = re.findall(r"[a-zA-Z0-9_]+", text.lower())
        for token in tokens:
            matrix[row_index, hash(token) % dim] += 1.0
    norms = np.linalg.norm(matrix, axis=1, keepdims=True)
    norms[norms == 0] = 1.0
    return matrix / norms


def _chunk_text(text: str, max_words: int = 90, overlap: int = 15) -> list[str]:
    words = text.split()
    if not words:
        return []
    chunks = []
    step = max(max_words - overlap, 1)
    for start in range(0, len(words), step):
        chunk = " ".join(words[start:start + max_words]).strip()
        if chunk:
            chunks.append(chunk)
        if start + max_words >= len(words):
            break
    return chunks


def index_document_text(document_id: int, source_label: str, text: str, source_type: str = "uploaded_document") -> None:
    initialize_database()
    
    # 1. Redact text
    redacted_text, redactions = redact_sensitive(text)
    
    # 2. Chunk text
    chunks = _chunk_text(redacted_text)
    if not chunks:
        return
        
    # 3. Store legacy chunks
    execute("DELETE FROM document_chunks WHERE document_id = ? AND source_type = ?", (document_id, source_type))
    bulk_insert(
        """
        INSERT INTO document_chunks (document_id, source_type, source_label, chunk_text, created_at)
        VALUES (?, ?, ?, ?, datetime('now'))
        """,
        [(document_id, source_type, source_label, chunk) for chunk in chunks],
    )
    
    # 4. Embed chunks
    embeddings = _embed_texts(chunks)
    
    # 5. Format for vector store
    vector_chunks = []
    for i, (chunk, emb) in enumerate(zip(chunks, embeddings)):
        vector_chunks.append({
            "chunk_id": f"{source_type}:{document_id}:{i}",
            "vector": emb.tolist(),
            "redacted_text": chunk,
            "source_type": source_type,
            "source_label": source_label,
            "entity_type": "document",
            "entity_id": str(document_id)
        })
        
    # 6. Upsert to LanceDB
    upsert_chunks(vector_chunks)
    mark_indexed(str(document_id), "sentence_transformers", "v1")


def _stored_document_candidates(prefer_financial_docs: bool = True) -> list[dict[str, Any]]:
    base_rows = rows_to_dicts(
        fetch_all(
            "SELECT source_type, source_label, chunk_text FROM document_chunks ORDER BY id DESC"
        )
    )
    if not prefer_financial_docs:
        return base_rows

    prioritized = [
        row
        for row in base_rows
        if row["source_type"] in {"uploaded_document", "invoice_document"}
    ]
    return prioritized or base_rows


def _document_cache_key(prefer_financial_docs: bool = True) -> tuple[int, int]:
    total_row = fetch_all("SELECT COUNT(*) AS count, COALESCE(MAX(id), 0) AS max_id FROM document_chunks")[0]
    return (int(total_row["count"]), int(total_row["max_id"]))


def _ledger_cache_key() -> tuple[int, int, int, int]:
    txn_row = fetch_all("SELECT COUNT(*) AS count, COALESCE(MAX(id), 0) AS max_id FROM transactions")[0]
    invoice_row = fetch_all("SELECT COUNT(*) AS count, COALESCE(MAX(id), 0) AS max_id FROM invoices")[0]
    return (
        int(txn_row["count"]),
        int(txn_row["max_id"]),
        int(invoice_row["count"]),
        int(invoice_row["max_id"]),
    )


@lru_cache(maxsize=4)
def _cached_document_candidates(_: tuple[int, int], prefer_financial_docs: bool) -> tuple[dict[str, Any], ...]:
    return tuple(_stored_document_candidates(prefer_financial_docs=prefer_financial_docs))


@lru_cache(maxsize=4)
def _cached_ledger_chunks(_: tuple[int, int, int, int]) -> tuple[dict[str, Any], ...]:
    return tuple(build_ledger_context_chunks())


def _rank_candidates(question: str, candidates: list[dict[str, Any]], top_k: int = 8) -> list[RetrievedChunk]:
    if not candidates:
        return []

    texts = [candidate["chunk_text"] for candidate in candidates]
    embeddings = _embed_texts(texts + [question])
    doc_embeddings = embeddings[:-1]
    query_embedding = embeddings[-1]
    vector_scores = np.dot(doc_embeddings, query_embedding)
    keyword_matches = dict(_keyword_match(question, candidates))

    ranked: list[tuple[int, float]] = []
    for index in range(len(candidates)):
        vector_score = float(vector_scores[index])
        keyword_score = keyword_matches.get(index, 0.0)
        ranked.append((index, (vector_score * 0.7) + (keyword_score * 0.3)))

    ranked.sort(key=lambda item: item[1], reverse=True)
    return [
        RetrievedChunk(
            source_type=candidates[index]["source_type"],
            source_label=candidates[index]["source_label"],
            excerpt=candidates[index]["chunk_text"],
            score=float(score),
        )
        for index, score in ranked[:top_k]
    ]


def _retrieve_with_llamaindex(question: str, candidates: list[dict[str, Any]], top_k: int) -> list[RetrievedChunk]:
    try:
        from llama_index.core import Document, SimpleKeywordTableIndex
    except Exception:
        return []

    try:
        documents = [
            Document(
                text=item["chunk_text"],
                metadata={
                    "source_type": item["source_type"],
                    "source_label": item["source_label"],
                },
            )
            for item in candidates
        ]
        index = SimpleKeywordTableIndex.from_documents(documents)
        nodes = index.as_retriever(similarity_top_k=top_k).retrieve(question)
        results: list[RetrievedChunk] = []
        for node in nodes[:top_k]:
            source_node = getattr(node, "node", node)
            metadata = getattr(source_node, "metadata", {}) or {}
            get_content = getattr(source_node, "get_content", None)
            excerpt = get_content() if callable(get_content) else getattr(source_node, "text", "")
            if not excerpt:
                continue
            results.append(
                RetrievedChunk(
                    source_type=metadata.get("source_type", "document"),
                    source_label=metadata.get("source_label", "Indexed Document"),
                    excerpt=excerpt,
                    score=float(getattr(node, "score", 1.0) or 1.0),
                )
            )
        return results
    except Exception:
        return []


def build_ledger_context_chunks() -> list[dict[str, Any]]:
    chunks: list[dict[str, Any]] = []

    transactions = rows_to_dicts(fetch_all("SELECT * FROM transactions ORDER BY date DESC LIMIT 30"))
    for txn in transactions:
        chunks.append(
            {
                "source_type": "transaction",
                "source_label": f"Transaction {txn['date']}",
                "chunk_text": (
                    f"Transaction on {txn['date']}: {txn['description']}. "
                    f"Direction {txn['direction']}. Amount Rs {txn['amount']:.2f}. "
                    f"Category {txn['category']}. Confidence {txn['confidence']:.2f}."
                ),
            }
        )

    invoices = rows_to_dicts(fetch_all("SELECT * FROM invoices ORDER BY issue_date DESC LIMIT 20"))
    today = date.today()
    for invoice in invoices:
        due_date = date.fromisoformat(invoice["due_date"])
        overdue_days = max((today - due_date).days, 0) if invoice["status"] != "paid" else 0
        chunks.append(
            {
                "source_type": "invoice",
                "source_label": invoice["invoice_number"],
                "chunk_text": (
                    f"Invoice {invoice['invoice_number']} for client {invoice['client_name']}. "
                    f"Status {invoice['status']}. Total Rs {invoice['total_amount']:.2f}. "
                    f"GST amount Rs {invoice['gst_amount']:.2f}. Due date {invoice['due_date']}. "
                    f"Overdue days {overdue_days}. Hash {invoice['hash']}."
                ),
            }
        )

    proofs = rows_to_dicts(fetch_all("SELECT * FROM proof_records ORDER BY anchored_at DESC LIMIT 20"))
    for proof in proofs:
        chunks.append(
            {
                "source_type": "proof",
                "source_label": f"Proof {proof['id']}",
                "chunk_text": (
                    f"Proof record {proof['id']} for {proof['entity_type']} {proof['entity_id']}. "
                    f"Hash {proof['document_hash']}. Anchor type {proof['anchor_type']}. "
                    f"Transaction reference {proof['tx_id']}. Verification status {proof['verification_status']}."
                ),
            }
        )

    profile_rows = rows_to_dicts(fetch_all("SELECT * FROM users LIMIT 1"))
    for profile in profile_rows:
        chunks.append(
            {
                "source_type": "profile",
                "source_label": profile["name"],
                "chunk_text": (
                    f"Freelancer profile {profile['name']}. Profession {profile['profession']}. "
                    f"GST registered {bool(profile['gst_registered'])}. Preferred currency {profile['preferred_currency']}. "
                    f"Wallet address {profile['wallet_address'] or 'not provided'}."
                ),
            }
        )

    return chunks


def _keyword_match(query: str, candidates: list[dict[str, Any]]) -> list[tuple[int, float]]:
    query_tokens = set(re.findall(r"[a-z0-9]+", query.lower()))
    matches = []
    for i, cand in enumerate(candidates):
        cand_tokens = set(re.findall(r"[a-z0-9]+", cand["chunk_text"].lower()))
        intersection = query_tokens.intersection(cand_tokens)
        if intersection:
            score = len(intersection) / len(query_tokens)
            matches.append((i, score))
    return sorted(matches, key=lambda x: x[1], reverse=True)


def retrieve_context(question: str, top_k: int = 8) -> list[RetrievedChunk]:
    initialize_database()
    document_results = retrieve_document_context(question, top_k=min(top_k, 5))
    if len(document_results) >= top_k:
        return document_results[:top_k]

    ledger_results = _rank_candidates(question, list(_cached_ledger_chunks(_ledger_cache_key())), top_k=top_k)
    seen = {
        (item.source_type, item.source_label, item.excerpt)
        for item in document_results
    }
    combined = list(document_results)
    for item in ledger_results:
        key = (item.source_type, item.source_label, item.excerpt)
        if key in seen:
            continue
        combined.append(item)
        seen.add(key)
        if len(combined) >= top_k:
            break
    return combined


def retrieve_document_context(question: str, top_k: int = 5) -> list[RetrievedChunk]:
    initialize_database()
    
    # Redact question
    redacted_q, _ = redact_sensitive(question)
    
    # Embed question
    query_vec = _embed_texts([redacted_q])[0].tolist()
    
    # Search LanceDB
    results = search_similar(query_vec, top_k=top_k)
    
    if results:
        return [
            RetrievedChunk(
                source_type=res.get("source_type", "document"),
                source_label=res.get("source_label", "Indexed Document"),
                excerpt=res.get("redacted_text", ""),
                score=1.0 - float(res.get("_distance", 0.0))  # Convert distance back to similarity roughly
            )
            for res in results
            if res.get("redacted_text")
        ]

    # Fallback to legacy candidates if vector search is empty
    candidates = list(_cached_document_candidates(_document_cache_key(), True))
    if not candidates:
        return []

    llamaindex_results = _retrieve_with_llamaindex(question, candidates, top_k)
    if llamaindex_results:
        return llamaindex_results[:top_k]
    return _rank_candidates(question, candidates, top_k=top_k)


def generate_actionable_insights(user_id: int) -> list[dict[str, Any]]:
    """AI logic to generate dynamic, contextual insights."""
    # This would usually call an LLM, but for the hackathon demo, we build 
    # sophisticated rule-based insights that feel like AI reasoning.
    transactions = rows_to_dicts(fetch_all("SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC LIMIT 50", (user_id,)))
    invoices = rows_to_dicts(fetch_all("SELECT * FROM invoices WHERE user_id = ? AND status != 'paid'", (user_id,)))
    
    new_insights = []
    
    # 1. Pipeline check
    if len(invoices) > 0:
        total_unpaid = sum(inv["total_amount"] for inv in invoices)
        oldest_invoice = min(invoices, key=lambda x: x["due_date"])
        if date.fromisoformat(oldest_invoice["due_date"]) < date.today():
            new_insights.append({
                "insight_type": "collections",
                "title": "Stalled Pipeline Alert",
                "explanation": f"You have Rs {total_unpaid:,.2f} tied up in unpaid invoices. {oldest_invoice['client_name']} is past due.",
                "priority": "high",
                "why_it_matters": "Cashflow is the lifeblood of freelancing. Stalled payments reduce your ability to take on new prepayments."
            })

    # 2. Expense Anomaly
    # Simple logic: if software spend > 15% of total spend
    total_spend = sum(t["amount"] for t in transactions if t["direction"] == "debit")
    software_spend = sum(t["amount"] for t in transactions if t["direction"] == "debit" and t["category"] == "software")
    if total_spend > 0 and (software_spend / total_spend) > 0.15:
        new_insights.append({
            "insight_type": "spending",
            "title": "Subscription Bloat Detected",
            "explanation": f"Your software expenditure is {software_spend/total_spend:.1%} of your total outgoings.",
            "priority": "medium",
            "why_it_matters": "Optimizing recurring tool costs is the fastest way to increase your net margin without increasing rates."
        })

    return new_insights


def build_expert_context_summary() -> str:
    """Flattens the entire financial state into a high-density markdown block for LLM grounding."""
    from services.finance_service import compute_totals, list_invoices, compute_gst_summary, recurring_expenses
    
    totals = compute_totals()
    invoices = list_invoices()
    gst = compute_gst_summary()
    recurring = recurring_expenses(3)
    
    summary = [
        "# FINANCIAL STATE SUMMARY",
        f"Generated At: {date.today().isoformat()}",
        "",
        "## CORE METRICS",
        f"- Total Income: Rs {totals['income']:.2f}",
        f"- Total Expenses: Rs {totals['expense']:.2f}",
        f"- Savings Delta: Rs {totals['savings_delta']:.2f}",
        "",
        "## TAX & COMPLIANCE",
        f"- Estimated GST Liability: Rs {gst['estimated_gst_liability']:.2f}",
        f"- Total Taxable Value: Rs {gst['taxable_value']:.2f}",
        "",
        "## RECURRING EXPENSE BUCKETS",
    ]
    for item in recurring:
        summary.append(f"- {item['category'].title()}: Avg Rs {item['average_amount']:.2f} ({item['occurrences']} occurrences)")
        
    summary.append("")
    summary.append("## INVOICE PIPELINE")
    for inv in invoices[:5]:
        summary.append(f"- {inv['invoice_number']} | {inv['client_name']} | Rs {inv['total_amount']:.2f} | Status: {inv['status']} | Due: {inv['due_date']}")
        
    return "\n".join(summary)
