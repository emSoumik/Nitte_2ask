<div align="center">
  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Groq_Logo.png/800px-Groq_Logo.png" width="100" />
  <h1>2ASK Ledger: The Financial Intelligence Layer</h1>
  <p><strong>Powered by GROQ x LLaMA-3 (70B) & Tamper-Evident Proofs</strong></p>
</div>

## 📌 What is 2ASK Ledger?
2ASK Ledger is a **Matrix-Aesthetic SaaS Product** designed as an autonomous AI CFO for freelancers, consultants, and small agencies. 

Rather than just displaying numbers, it combines **Finance Visibility**, **Document Ingestion**, **Compliance/GST Tracking**, and a **Cryptographic Trust Layer**. 

Every invoice generated, every file uploaded, and every transaction extracted is anchored with a SHA-256 hash. If anything changes, the trust layer detects tampering.

## 🎯 Who do we help? & The Market Opportunity
There are **15M+ freelancers in India** dealing with severe **cash flow blindness**.
- **The Problem**: Freelancers manage businesses across multiple clients using scattered PDFs and CSVs. Missing a GST filing leads to penalties; missing an overdue invoice kills operation runway.
- **The Solution**: An automated system that parses documents, tracks GST, reminds about overdue payments, and predicts runway.
- **The Impact**: A Total Addressable Market of **₹450Cr** (at a ₹299/month subscription model), saving the average freelancer **₹30K annually**.

## 💡 Why did we build this?
Standard accounting apps are built for accountants. 2ASK Ledger is built for modern digital operators who need answers, not spreadsheets.
We built this to combine three critical capabilities no single competitor owns:
1. **AI Agent Interface**: Talk to your finances in natural language.
2. **Proactive Insights**: Get alerted *before* cash runs out.
3. **Immutability**: Generate invoices that double as verifiable blockchain-style proofs.

---

## 🚀 How Might We Use It? (Live User Journey)

1. **Upload Center**: A Designer uploads their recent bank statement (PDF/CSV).
2. **Parsing & Anchoring**: The system uses NLP/Regex to extract transactions, categorizes them using heuristics, and creates a cryptographic proof of the upload.
3. **Dashboard Monitoring**: The dashboard recalculates total income, alerts that software spend is bloat, and provides a 30-day cash flow runway projection.
4. **Invoice Generation**: The designer creates an invoice for a client. The system adds a **"Verifiable Trust Hash"** footer to the generated PDF.
5. **AI Consultation**: The designer opens the **Ask CFO** tab and asks, *"Who owes me money and what's my tax looking like?"* The AI instantly cross-references the newly generated invoices and responds.

---

## ⚡ Tech Stack Architecture (Page by Page)

### Global Foundation
- **UI System**: React 18, Tailwind CSS (Custom "Matrix Carbon" variables), `lucide-react` for iconography.
- **Animations**: `framer-motion` for page transitions, glass-card reveals, and float animations.
- **Backend API**: FastAPI (Python), SQLite (Lightweight ledger state).

### Pages & Capabilities
- **Landing (`/`) & Pricing (`/pricing`)**: 
  - *Tech*: Pure React + Tailwind rendering geometric mesh backgrounds, interactive hover states, and fully responsive layouts.
- **Dashboard (`/dashboard`)**:
  - *Tech*: `recharts` for the dynamic Area Chart projecting cash runaway. FastAPI endpoints crunch logic heuristics (Income vs Expense ratios).
- **Upload Center (`/upload`)**:
  - *Tech*: Python `pdfplumber` and `csv` parsers. Heavy use of regex and classification heuristics to map lines into structured Database transactions.
- **Ask CFO (`/ask-cfo`)**:
  - *Tech*: **Groq SDK**, Llama-3-70b-8192, huggingface `sentence-transformers` (or lexical fallback).
- **Invoice Studio (`/invoices`)**:
  - *Tech*: Programmatic HTML-to-PDF rendering (weasyprint/wkhtmltopdf logic flow) injected with `hashlib` SHA-256 for document identity.
- **Audit & Verification (`/audit`)**:
  - *Tech*: SHA-256 hashing matched against immutable SQlite records to provide deterministic tampering alerts.

---

## 🧠 Is RAG Working? (The GROQ LLM Integration)

**YES.** The RAG (Retrieval-Augmented Generation) pipeline is fully operational and fundamentally powered by **Groq**.

### How it is integrated:
1. **Vector Embedding**: When a document or invoice is uploaded, `services/rag_service.py` splits the text and embeddings are generated using `sentence-transformers` (`all-MiniLM-L6-v2`) or keyword heuristics.
2. **Retrieval Strategy**: The user asks a question. The system ranks the best chunks (from transactions, user profiles, invoices, and proofs) using cosine similarity against the query.
3. **The Groq Layer (`llm_service.py`)**: 
   - We flatten the retrieved chunks and the **entire dynamic financial state** (computed totals, open invoices, GST summaries) into a dense Expert Context array (`build_expert_context_summary`).
   - We transmit this structured payload to Groq's high-speed LPU network via the **Groq Python SDK**.
   - **Model Used**: `llama3-70b-8192`. We strictly enforce JSON output using `response_format={"type": "json_object"}`.
4. **Output Rendering**: Groq processes the massive context array instantly and returns an authoritative, grounded analysis (Answer, Why it matters, and Supporting Citations). The `/ask` endpoint safely falls back to local heuristic keyword triggers *only* if the Groq network relies are interrupted or keys are missing.

---

## 🛠 Running the Project

### 1. Requirements
- Node.js (v18+)
- Python (3.10+)
- **GROQ_API_KEY** (Ensure this is set in your backend environment variables for Ask CFO to shine).

### 2. Setup
Install all dependencies for both frontend and backend automatically:
```bash
npm run install:all
```

### 3. Seed Production Demo Data
*Crucial for hackathons: Seeds the App with realistic 15M+ market data, transactions, and proofs.*
```bash
npm run prepare:demo
```

### 4. Launch Application
Start the FastAPI server and the React frontend concurrently:
```bash
npm run dev
```
- **Terminal (App)**: `http://localhost:3000`
- **Backend Swagger**: `http://localhost:8000/docs`

> *Note: If asked for a login, click "Initialize Session". The App has been updated to force the Landing page first for premium product perception.*
