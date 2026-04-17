# 2ASK Ledger

2ASK Ledger is an AI CFO product for freelancers and small agencies. It combines finance operations with a visible trust layer so users can upload statements, categorize transactions, generate GST-ready invoices, track overdue payments, forecast cash flow, and verify tamper-evident records through hashes, proofs, and audit events.

## Transformation summary

This repository originally started as a credit decisioning app. It has now been repurposed into a freelancer finance and trust infrastructure product for Hackfest 2026.

Removed from the active codebase:
- credit underwriting routes
- CAM generation
- research agent flows
- SWOT analysis
- corporate credit recommendation UI
- old document Q&A tied to the lending workflow

Active product areas:
- freelancer onboarding
- document upload and parsing
- transaction intelligence
- invoice generation and payment tracking
- audit trail and proof anchoring
- verification portal
- Ask CFO with local RAG-backed retrieval

## Stack

Frontend:
- React
- Tailwind CSS
- Recharts
- Lucide React

Backend:
- FastAPI
- SQLite
- PyMuPDF
- SentenceTransformers
- numpy

Trust layer:
- SHA-256 document hashing
- proof records with mock-chain references
- audit events for important actions
- verification by recomputed hash

## RAG system

The current Ask CFO experience uses a lightweight local RAG pipeline:

1. Uploaded PDFs and CSV-derived statement text are chunked into `document_chunks`
2. Generated invoices are indexed as retrievable chunks
3. Additional synthetic context is built from:
   - transactions
   - invoices
   - proof records
   - freelancer profile
4. Queries are embedded and matched against local chunks
5. The API returns:
   - answer
   - why
   - supporting items
   - retrieved source snippets with similarity scores

If `all-MiniLM-L6-v2` is already cached locally, the app uses it. If not, the retriever falls back to an offline lexical embedding path, so the demo still works without internet access.

## Current API routes

- `GET /health`
- `GET /dashboard/summary`
- `GET /documents`
- `POST /documents/upload`
- `GET /finance/transactions`
- `GET /finance/summary`
- `GET /finance/health-score`
- `GET /finance/forecast`
- `GET /finance/insights`
- `GET /invoices`
- `GET /invoices/{invoice_id}`
- `POST /invoices`
- `POST /invoices/{invoice_id}/status`
- `GET /audit/events`
- `GET /audit/proofs`
- `POST /verification/document`
- `POST /cfo/ask`
- `GET /user/profile`
- `POST /user/profile`

## Project layout

Backend:
- `backend/main.py`
- `backend/models/schemas.py`
- `backend/routers/`
  - `audit.py`
  - `cfo.py`
  - `dashboard.py`
  - `documents.py`
  - `finance.py`
  - `invoices.py`
  - `onboarding.py`
  - `verification.py`
- `backend/services/`
  - `audit_service.py`
  - `document_service.py`
  - `finance_service.py`
  - `invoice_service.py`
  - `proof_service.py`
  - `rag_service.py`
  - `storage.py`
- `backend/data/ledger.db`
- `backend/generated/`
- `backend/uploads/`

Frontend:
- `frontend/src/App.js`
- `frontend/src/api.js`
- `frontend/src/components/`
  - `Sidebar.jsx`
  - `TopNav.jsx`
- `frontend/src/pages/`
  - `AskCFO.jsx`
  - `AuditTrail.jsx`
  - `Dashboard.jsx`
  - `InvoiceStudio.jsx`
  - `Onboarding.jsx`
  - `TransactionsView.jsx`
  - `UploadCenter.jsx`
  - `VerificationPortal.jsx`

## Run locally

Install everything once from the project root:

```bash
npm run install:all
```

Then start both backend and frontend together from the project root:

```bash
npm run dev
```

If you want to run each side separately, the root scripts are:

```bash
npm run backend
npm run frontend
```

Open:
- frontend: `http://localhost:3000`
- backend docs: `http://localhost:8000/docs`

## API keys

No API keys are required for the current 2ASK Ledger flow.

The app is designed to run:
- dashboard
- uploads
- invoice studio
- audit trail
- verification portal
- Ask CFO RAG

without any external provider configuration.

## Demo path

1. Open Dashboard to show seeded metrics, forecast, insights, and recent audit events
2. Visit Freelancer Setup and update the identity and wallet details
3. Upload a CSV or PDF in Upload Center to add fresh retrievable context
4. Review categorized transactions and anomaly detection
5. Create a GST-ready invoice in Invoice Studio
6. Mark it sent or paid to generate more audit events
7. Open Audit Trail to show proof and timeline records
8. Use Verification Portal to verify a proof-backed document
9. Ask a question in Ask CFO and show the retrieved source snippets
