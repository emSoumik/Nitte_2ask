from __future__ import annotations

from datetime import date, datetime
from typing import Any, Dict, List, Literal, Optional

from pydantic import BaseModel, Field


class UserProfile(BaseModel):
    id: int = 1
    name: str
    email: Optional[str] = None
    phone_number: Optional[str] = None
    address: Optional[str] = None
    profession: str
    gst_registered: bool
    gst_number: Optional[str] = None
    bank_name: Optional[str] = None
    bank_account_number: Optional[str] = None
    bank_ifsc: Optional[str] = None
    preferred_currency: str = "INR"
    wallet_address: Optional[str] = None
    created_at: datetime

class UserProfileUpdate(BaseModel):
    name: str
    email: Optional[str] = None
    phone_number: Optional[str] = None
    address: Optional[str] = None
    profession: str
    gst_registered: bool
    gst_number: Optional[str] = None
    bank_name: Optional[str] = None
    bank_account_number: Optional[str] = None
    bank_ifsc: Optional[str] = None
    preferred_currency: str = "INR"
    wallet_address: Optional[str] = None


class UploadedDocumentRecord(BaseModel):
    id: int
    user_id: int
    file_name: str
    file_type: str
    document_type: str
    file_path: str
    hash: str
    parsed_status: str
    extracted_summary: str
    created_at: datetime


class TransactionRecord(BaseModel):
    id: int
    user_id: int
    document_id: Optional[int] = None
    date: date
    description: str
    amount: float
    direction: Literal["credit", "debit"]
    category: str
    confidence: float
    created_at: datetime


class InvoiceItem(BaseModel):
    description: str
    quantity: float
    unit_price: float

class InvoiceCreateRequest(BaseModel):
    client_name: str
    client_email: Optional[str] = None
    recipient_address: Optional[str] = None
    sender_address: Optional[str] = None
    issue_date: date
    due_date: date
    items: List[InvoiceItem] = Field(default_factory=list)
    subtotal: float
    gst_percent: float = 18.0
    notes: Optional[str] = None
    content_hash: Optional[str] = None
    signature_base64: Optional[str] = None


class InvoiceStatusUpdateRequest(BaseModel):
    status: Literal["draft", "sent", "reminder_sent", "paid"]


class InvoiceRecord(BaseModel):
    id: int
    user_id: int
    invoice_number: str
    client_name: str
    client_email: Optional[str] = None
    issue_date: date
    due_date: date
    subtotal: float
    gst_percent: float
    gst_amount: float
    total_amount: float
    status: str
    notes: Optional[str] = None
    pdf_path: str
    hash: str
    proof_id: Optional[int] = None
    created_at: datetime


class AuditEventRecord(BaseModel):
    id: int
    user_id: int
    entity_type: str
    entity_id: str
    action: str
    metadata_json: Dict[str, Any] = Field(default_factory=dict)
    timestamp: datetime


class ProofRecord(BaseModel):
    id: int
    entity_type: str
    entity_id: str
    document_hash: str
    anchored_at: datetime
    anchor_type: str
    tx_id: Optional[str] = None
    ipfs_cid: Optional[str] = None
    signer: Optional[str] = None
    verification_status: str
    hmac_signature: Optional[str] = None


class ChainRecordResult(BaseModel):
    proof_id: int
    entity: str
    tx_id: str
    anchored_at: str
    valid: bool
    hmac_match: Optional[bool] = None
    tx_id_match: Optional[bool] = None
    reason: Optional[str] = None


class ChainVerificationResponse(BaseModel):
    chain_valid: bool
    total_records: int
    passed: int
    failed: int
    records: List[ChainRecordResult]


class InsightRecord(BaseModel):
    id: int
    user_id: int
    insight_type: str
    title: str
    explanation: str
    priority: str
    why_it_matters: str
    created_at: datetime


class UploadResponse(BaseModel):
    document: UploadedDocumentRecord
    extracted_transactions: List[TransactionRecord]
    proof_record: Optional[ProofRecord] = None
    ai_analysis: Optional[str] = None


class HealthScoreFactor(BaseModel):
    name: str
    score: int
    weight: int
    explanation: str


class HealthScoreResponse(BaseModel):
    score: Optional[int] = None
    status: str
    factors: List[HealthScoreFactor]


class ForecastPoint(BaseModel):
    day: str
    projected_balance: float


class ForecastResponse(BaseModel):
    current_balance_estimate: float
    projected_30_day_balance: float
    warning: Optional[str] = None
    series: List[ForecastPoint]


class DashboardSummaryResponse(BaseModel):
    profile: Optional[UserProfile] = None
    totals: Dict[str, float]
    health_score: HealthScoreResponse
    forecast: ForecastResponse
    insights: List[InsightRecord]
    recent_audit_events: List[AuditEventRecord]
    outstanding_invoices: List[InvoiceRecord]
    recurring_expenses: List[Dict[str, Any]]
    unusual_transactions: List[Dict[str, Any]]


class AskCfoRequest(BaseModel):
    question: str


class RagSource(BaseModel):
    source_type: str
    source_label: str
    excerpt: str
    score: float


class AskCfoResponse(BaseModel):
    answer: str
    why: str
    supporting_items: List[str]
    sources: List[RagSource] = Field(default_factory=list)
    suggested_questions: List[str] = Field(default_factory=list)


class VerificationCheckDetail(BaseModel):
    hmac_match: Optional[bool] = None
    tx_id_match: Optional[bool] = None
    canonical_input: Optional[str] = None
    reason: Optional[str] = None


class VerificationResponse(BaseModel):
    verified: bool
    document_hash: str
    proof_record: Optional[ProofRecord] = None
    integrity_check: Optional[VerificationCheckDetail] = None
    message: str
