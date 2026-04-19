from __future__ import annotations

from collections import Counter, defaultdict
from datetime import date, datetime, timedelta
import re
from statistics import mean
from typing import Any

from services.audit_service import create_audit_event
from services.llm_service import get_groq_answer
from services.storage import fetch_all, fetch_one, insert_and_get_id, row_to_dict, rows_to_dicts


CATEGORY_RULES = {
    "rent": ["rent", "cowork", "office", "wework", "indiqube", "rentberry", "nobroker"],
    "software": [
        "figma", "adobe", "aws", "hosting", "software", "subscription", "notion",
        "slack", "github", "google cloud", "zoom", "miro", "loom", "stytch", 
        "stripe", "lemonsqueezy", "shopify", "openai", "perplexity", "midjourney",
        "canva", "trello", "jira", "datadog", "sentry", "vercel"
    ],
    "food": ["food", "zomato", "swiggy", "cafe", "starbucks", "restaurant", "blinkit", "zepto", "ubereats", "doordash"],
    "travel": ["travel", "uber", "ola", "flight", "train", "indigo", "makemytrip", "rapido", "easemytrip", "blusmart"],
    "tax": ["gst", "tax", "tds", "income tax", "itrv", "profession tax", "pf", "esi"],
    "transfer": ["transfer", "upi", "neft", "imps", "wire", "rtgs", "cash", "payment to", "sent to"],
    "equipment": ["laptop", "repair", "monitor", "device", "apple", "logitech", "dell", "it support", "croma", "reliance digital"],
    "marketing": ["google ads", "meta ads", "facebook ads", "linkedin ads", "twitter ads", "mailchimp", "hubspot", "semrush"],
    "income": ["client payment", "invoice", "received", "deposit", "payout", "upwork", "fiverr", "turing", "salary", "refund"],
}


def categorize_transaction(description: str, direction: str) -> tuple[str, float]:
    text = description.lower()
    # High priority: Income detection
    if direction == "credit":
        if any(kw in text for kw in CATEGORY_RULES["income"]):
            return "income", 0.98
        return "other_inflow", 0.75
        
    # Expense categorization
    for category, keywords in CATEGORY_RULES.items():
        if category == "income": continue
        if any(keyword in text for keyword in keywords):
            return category, 0.92
            
    # Fallback to transfer if it looks like UPI/NEFT but no keyword matched
    if "upi" in text or "neft" in text or "imps" in text:
        return "transfer", 0.85
        
    return "general_expense", 0.55


def store_transactions(user_id: int, document_id: int | None, raw_transactions: list[dict[str, Any]]) -> list[dict[str, Any]]:
    created = []
    for txn in raw_transactions:
        category, confidence = categorize_transaction(txn["description"], txn["direction"])
        txn_id = insert_and_get_id(
            """
            INSERT INTO transactions (user_id, document_id, date, description, amount, direction, category, confidence, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                document_id,
                txn["date"],
                txn["description"],
                txn["amount"],
                txn["direction"],
                category,
                confidence,
                datetime.utcnow().isoformat(),
            ),
        )
        created.append(row_to_dict(fetch_one("SELECT * FROM transactions WHERE id = ?", (txn_id,))))

    if created:
        create_audit_event(
            user_id,
            "transaction_batch",
            str(document_id or "manual"),
            "transactions_categorized",
            {"count": len(created)},
        )
    return created


def list_transactions() -> list[dict[str, Any]]:
    rows = fetch_all("SELECT * FROM transactions ORDER BY date DESC, id DESC")
    return rows_to_dicts(rows)


def compute_totals() -> dict[str, float]:
    rows = list_transactions()
    income = sum(row["amount"] for row in rows if row["direction"] == "credit")
    expense = sum(row["amount"] for row in rows if row["direction"] == "debit")
    return {
        "income": round(income, 2),
        "expense": round(expense, 2),
        "savings_delta": round(income - expense, 2),
    }


def recurring_expenses(limit: int = 5) -> list[dict[str, Any]]:
    expense_rows = [row for row in list_transactions() if row["direction"] == "debit"]
    grouped: dict[str, list[float]] = defaultdict(list)
    for row in expense_rows:
        grouped[row["category"]].append(row["amount"])
    recurring = [
        {"category": category, "average_amount": round(mean(values), 2), "occurrences": len(values)}
        for category, values in grouped.items()
        if len(values) >= 2
    ]
    recurring.sort(key=lambda item: item["average_amount"], reverse=True)
    return recurring[:limit]


def unusual_transactions(limit: int = 5) -> list[dict[str, Any]]:
    rows = list_transactions()
    debit_rows = [row for row in rows if row["direction"] == "debit"]
    if not debit_rows:
        return []
    
    amounts = [row["amount"] for row in debit_rows]
    avg = mean(amounts)
    # Heuristic: Amount > 2.5x average and > 5000, or just very large > 50000
    unusual = [
        row for row in debit_rows
        if (row["amount"] > avg * 2.5 and row["amount"] > 5000) or row["amount"] > 50000
    ]
    unusual.sort(key=lambda x: x["amount"], reverse=True)
    return unusual[:limit]


def list_invoices() -> list[dict[str, Any]]:
    return rows_to_dicts(fetch_all("SELECT * FROM invoices ORDER BY created_at DESC"))


def compute_gst_summary() -> dict[str, float]:
    invoices = list_invoices()
    taxable = sum(invoice["subtotal"] for invoice in invoices)
    gst_due = sum(invoice["gst_amount"] for invoice in invoices if invoice["status"] != "paid")
    return {"taxable_value": round(taxable, 2), "estimated_gst_liability": round(gst_due, 2)}


def compute_health_score() -> dict[str, Any]:
    txns = list_transactions()
    invoices = list_invoices()
    
    if not txns and not invoices:
        return {
            "score": 0, 
            "status": "no_data", 
            "factors": [
                {"name": "Income regularity", "score": 0, "weight": 25, "explanation": "No income recorded yet."},
                {"name": "Expense ratio", "score": 0, "weight": 20, "explanation": "No transaction data available."},
                {"name": "Overdue payments", "score": 0, "weight": 20, "explanation": "No invoices created yet."},
                {"name": "Cash buffer", "score": 0, "weight": 20, "explanation": "No balance data available."},
                {"name": "Compliance readiness", "score": 0, "weight": 15, "explanation": "No documents parsed yet."}
            ]
        }

    totals = compute_totals()
    income_rows = [row for row in txns if row["direction"] == "credit"]
    overdue = [
        invoice for invoice in invoices
        if invoice["status"] != "paid" and date.fromisoformat(invoice["due_date"]) < date.today()
    ]

    # 1. Income Regularity: Confidence interval based on frequency (3+ is baseline for stability)
    income_count = len(income_rows)
    income_regularity = min(100, income_count * 25) if income_count > 0 else 0
    
    # 2. Expense Ratio: Efficient use of capital. 0.3-0.5 is optimal for freelancers.
    ratio = totals["expense"] / max(totals["income"], 1)
    if totals["income"] == 0:
        expense_ratio = 0 if totals["expense"] > 0 else 100
    else:
        # Penalize low margin progressively
        expense_ratio = max(0, int(100 - (ratio * 100)))

    # 3. Overdue Payments: Direct impact on liquid health
    invoice_count = len(invoices)
    if invoice_count == 0:
        overdue_score = 100 # No invoices = no overdue debt
    else:
        overdue_score = max(0, 100 - (len(overdue) * 30))

    # 4. Cash Buffer: Survival days assuming current burn
    # For demo/starting states, assume totals covers roughly a month
    avg_burn = totals["expense"]
    buffer = totals["savings_delta"]
    if avg_burn > 0:
        survival_days = (buffer / avg_burn) * 30
        cash_buffer = min(100, int((survival_days / 60) * 100)) # 60 days is 100 score for freelancers
    else:
        cash_buffer = 100 if buffer > 0 else 0

    # 5. Compliance: Documentation density
    docs = fetch_all("SELECT count(*) as count FROM uploaded_documents")
    doc_count = docs[0]["count"] if docs else 0
    invoices_doc = fetch_all("SELECT count(*) as count FROM invoices")
    total_docs = doc_count + (invoices_doc[0]["count"] if invoices_doc else 0)
    compliance_readiness = min(100, total_docs * 20)

    factors = [
        {"name": "Income regularity", "score": income_regularity, "weight": 25, "explanation": f"Based on {income_count} credit events."},
        {"name": "Expense ratio", "score": expense_ratio, "weight": 20, "explanation": f"{int(ratio*100)}% burn rate observed."},
        {"name": "Overdue payments", "score": overdue_score, "weight": 20, "explanation": f"{len(overdue)} late invoices."},
        {"name": "Cash buffer", "score": cash_buffer, "weight": 20, "explanation": "Projected liquidity runway."},
        {"name": "Compliance readiness", "score": compliance_readiness, "weight": 15, "explanation": f"{doc_count} source documents verified."},
    ]
    
    weighted = sum(item["score"] * item["weight"] for item in factors) / 100
    score = int(round(weighted))
    status = "strong" if score >= 75 else "watch" if score >= 45 else "at_risk"
    return {"score": score, "status": status, "factors": factors}


def forecast_30_days() -> dict[str, Any]:
    rows = list_transactions()
    totals = compute_totals()
    current_balance = totals["savings_delta"]
    daily_net = totals["savings_delta"] / 30 if rows else 0
    outstanding = sum(
        invoice["total_amount"]
        for invoice in list_invoices()
        if invoice["status"] != "paid"
    )
    projected = current_balance + daily_net * 30 + outstanding * 0.45
    series = []
    for offset in range(0, 31, 5):
        day_value = current_balance + daily_net * offset + outstanding * min(offset / 30, 1) * 0.45
        series.append({"day": f"Day {offset}", "projected_balance": round(day_value, 2)})
    warning = None
    if projected < 0:
        warning = "Cash flow warning: projected balance may go negative within 30 days."
    elif projected < 25000:
        warning = "Cash buffer may tighten within 30 days unless overdue invoices clear."
    return {
        "current_balance_estimate": round(current_balance, 2),
        "projected_30_day_balance": round(projected, 2),
        "warning": warning,
        "series": series,
    }


def generate_insights() -> list[dict[str, Any]]:
    from services.rag_service import generate_actionable_insights
    
    totals = compute_totals()
    overdue = [
        invoice for invoice in list_invoices()
        if invoice["status"] != "paid" and date.fromisoformat(invoice["due_date"]) < date.today()
    ]
    recurring = recurring_expenses()
    gst = compute_gst_summary()
    insights = []

    # 1. AI Actions from RAG Service
    ai_insights = generate_actionable_insights(1)
    for ai in ai_insights:
        insights.append(_insight(ai["insight_type"], ai["title"], ai["explanation"], ai["priority"], ai["why_it_matters"]))

    # 2. Logic-based insights
    if totals["income"] and totals["expense"] / max(totals["income"], 1) > 0.8:
        insights.append(
            _insight("margin", "Expenses are consuming most of your income", "Your expense ratio is above 80%, which weakens cash generation.", "high", "Low margin compresses runway and tax readiness.")
        )
    
    if overdue:
        insights.append(
            _insight("collections", f"{len(overdue)} invoice(s) need collection follow-up", "Late invoices are now the main drag on working capital.", "high", "Payment discipline is a visible trust and liquidity signal.")
        )

    if recurring:
        top = recurring[0]
        insights.append(
            _insight("cost", f"{top['category'].title()} is your biggest recurring expense bucket", f"Average recurring {top['category']} spend is about Rs {top['average_amount']:.0f}.", "medium", "Recurring costs are the fastest place to optimize runway.")
        )

    return insights[:4]


def refresh_insights() -> list[dict[str, Any]]:
    insights = generate_insights()
    existing = fetch_all("SELECT id FROM insights")
    if not existing:
        for insight in insights:
            insert_and_get_id(
                """
                INSERT INTO insights (user_id, insight_type, title, explanation, priority, why_it_matters, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    1,
                    insight["insight_type"],
                    insight["title"],
                    insight["explanation"],
                    insight["priority"],
                    insight["why_it_matters"],
                    datetime.utcnow().isoformat(),
                ),
            )
    return insights


def _question_tokens(question: str) -> set[str]:
    return set(re.findall(r"[a-z0-9]+", question.lower()))


def _build_financial_snapshot() -> dict[str, Any]:
    transactions = list_transactions()
    invoices = list_invoices()
    totals = compute_totals()
    gst = compute_gst_summary()
    forecast = forecast_30_days()
    overdue = [
        invoice for invoice in invoices
        if invoice["status"] != "paid" and date.fromisoformat(invoice["due_date"]) < date.today()
    ]

    category_totals = Counter()
    for row in transactions:
        if row["direction"] == "debit":
            category_totals[row["category"]] += row["amount"]

    return {
        "totals": totals,
        "gst": gst,
        "forecast": forecast,
        "overdue": overdue,
        "top_expense_categories": [
            f"{category.title()}: Rs {amount:,.2f}"
            for category, amount in category_totals.most_common(3)
        ],
    }


def _base_response(answer: str, why: str, supporting_items: list[str], sources: list[dict[str, Any]] | None = None, suggested_questions: list[str] | None = None) -> dict[str, Any]:
    return {
        "answer": answer,
        "why": why,
        "supporting_items": supporting_items[:4],
        "sources": sources or [],
        "suggested_questions": suggested_questions or [],
    }


def _keyword_intent(question: str) -> str:
    tokens = _question_tokens(question)
    q = question.lower()
    if {"gst", "tax"}.intersection(tokens):
        return "gst"
    if {"late", "overdue", "follow", "followup", "follow-up", "owe", "owed", "owing", "collections"}.intersection(tokens) or "who owes" in q:
        return "collections"
    if {"runway", "cashflow", "cash", "forecast", "balance"}.intersection(tokens) or "cash flow" in q:
        return "forecast"
    if {"proof", "verify", "verification", "hash", "audit"}.intersection(tokens):
        return "trust"
    if {"expense", "expenses", "spend", "spending", "category", "categories"}.intersection(tokens):
        return "expenses"
    return "general"


def ask_cfo(question: str) -> dict[str, Any]:
    from services.rag_service import build_expert_context_summary, retrieve_context, retrieve_document_context
    from services.llm_service import get_groq_answer

    # Stage 1: Vector search over uploaded PDFs/CSVs
    document_retrieved = retrieve_document_context(question, top_k=4)
    # Stage 2: Fallback to ledger context (transactions, invoices, proofs) if no docs
    retrieved = document_retrieved or retrieve_context(question, top_k=5)

    sources = [
        {
            "source_type": item.source_type,
            "source_label": item.source_label,
            "excerpt": item.excerpt[:240],
            "score": round(item.score, 4),
        }
        for item in retrieved
    ]
    supporting_from_context = [
        f"{item.source_label}: {item.excerpt[:120]}"
        for item in retrieved[:3]
    ]
    document_context_note = (
        "The answer is grounded in indexed invoice and uploaded document content."
        if document_retrieved
        else "The answer is grounded in the current ledger, invoice, and proof context."
    )

    # Build dense context: financial summary + retrieved chunks
    llm_context = "\n\n".join(
        [
            build_expert_context_summary(),
            "## RETRIEVED EVIDENCE",
            *[f"- [{item.source_label}] {item.excerpt[:220]}" for item in retrieved[:6]],
        ]
    )

    print("\n" + "="*50)
    print("RAG CONTEXT FOR:", question)
    print("="*50)
    print(llm_context[:1000], "...")
    print("="*50 + "\n")

    # Use get_groq_answer — it has JSON enforcement and strict no-hallucination rules
    groq_response = get_groq_answer(question, llm_context)

    if groq_response and groq_response.get("answer"):
        response = _base_response(
            answer=groq_response.get("answer", "undefined or not available in document"),
            why=groq_response.get("why", f"Groq reasoning grounded in retrieved evidence. {document_context_note}"),
            supporting_items=groq_response.get("supporting_items", supporting_from_context),
            sources=sources,
            suggested_questions=groq_response.get("suggested_questions", []),
        )
        create_audit_event(1, "cfo_query", "latest", "cfo_question_answered", {"question": question, "mode": "groq_llm"})
        return response

    # Graceful fallback: at least show the retrieved context
    fallback_answer = (
        "I retrieved the following evidence from your documents, but the AI reasoning engine is currently offline. "
        "Please configure your GROQ_API_KEY to enable intelligent answers.\n\n"
        + "\n".join(f"- **{s['source_label']}**: {s['excerpt']}" for s in sources[:4])
        if sources else
        "No relevant content found in your uploaded documents or ledger for this question."
    )
    response = _base_response(
        answer=fallback_answer,
        why="AI generation unavailable — showing raw retrieved evidence. Set GROQ_API_KEY in your .env to enable CFO reasoning.",
        supporting_items=supporting_from_context,
        sources=sources,
    )
    create_audit_event(1, "cfo_query", "latest", "cfo_question_answered", {"question": question, "mode": "retrieval_only"})
    return response


def compute_tax_planning() -> dict[str, Any]:
    user = row_to_dict(fetch_one("SELECT * FROM users WHERE id = ?", (1,))) or {}
    is_gst = bool(user.get("gst_registered"))
    ledger_totals = compute_totals()
    gst_summary = compute_gst_summary()
    
    # Calculate nearest GST quarter
    today = date.today()
    q_end_month = ((today.month - 1) // 3 + 1) * 3
    q_end_date = date(today.year, q_end_month, 1) + timedelta(days=32)
    q_end_date = q_end_date.replace(day=1) - timedelta(days=1)
    gst_deadline = q_end_date + timedelta(days=20) # Usually 20th of next month
    
    # Income Tax Estimate (Very rough heuristic for freelancers)
    annual_income_est = ledger_totals["income"] * (12 / max(today.month, 1))
    tax_milestone = date(today.year if today.month < 3 else today.year + 1, 3, 31)
    
    deadlines = [
        {
            "id": "gst_filing",
            "title": "GST Quarterly Filing (GSTR-1/3B)",
            "date": gst_deadline.isoformat(),
            "status": "active" if is_gst else "not_applicable",
            "est_liability": gst_summary["estimated_gst_liability"],
            "type": "compliance",
            "priority": "high" if is_gst else "low"
        },
        {
            "id": "advance_tax",
            "title": "Advance Tax Installment",
            "date": date(today.year, 6, 15).isoformat() if today.month < 6 else date(today.year, 9, 15).isoformat(),
            "status": "pending",
            "est_liability": annual_income_est * 0.15,
            "type": "tax",
            "priority": "medium"
        },
        {
            "id": "income_tax",
            "title": "Annual Income Tax Filing",
            "date": date(today.year + 1 if today.month > 7 else today.year, 7, 31).isoformat(),
            "status": "pending",
            "est_liability": annual_income_est * 0.25,
            "type": "tax",
            "priority": "high"
        }
    ]
    
    return {
        "deadlines": deadlines,
        "is_gst_registered": is_gst,
        "fiscal_year_ends": tax_milestone.isoformat(),
        "planning_summary": f"Based on your profile, you have {len([d for d in deadlines if d['priority'] == 'high'])} critical compliance deadlines approaching."
    }


def _insight(insight_type: str, title: str, explanation: str, priority: str, why_it_matters: str) -> dict[str, Any]:
    return {
        "id": 0,
        "user_id": 1,
        "insight_type": insight_type,
        "title": title,
        "explanation": explanation,
        "priority": priority,
        "why_it_matters": why_it_matters,
        "created_at": datetime.utcnow().isoformat(),
    }
