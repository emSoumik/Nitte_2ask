from fastapi import APIRouter

from models.schemas import DashboardSummaryResponse
from services.audit_service import list_audit_events
from services.finance_service import (
    compute_health_score,
    compute_totals,
    forecast_30_days,
    generate_insights,
    list_invoices,
    recurring_expenses,
    unusual_transactions,
)
from services.storage import fetch_one, row_to_dict

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary", response_model=DashboardSummaryResponse)
def dashboard_summary():
    invoices = list_invoices()
    outstanding = [invoice for invoice in invoices if invoice["status"] != "paid"]
    return {
        "profile": row_to_dict(fetch_one("SELECT * FROM users WHERE id = 1")),
        "totals": compute_totals(),
        "health_score": compute_health_score(),
        "forecast": forecast_30_days(),
        "insights": generate_insights(),
        "recent_audit_events": list_audit_events(limit=8),
        "outstanding_invoices": outstanding[:5],
        "recurring_expenses": recurring_expenses(),
        "unusual_transactions": unusual_transactions(),
    }
