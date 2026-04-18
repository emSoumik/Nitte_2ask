🧠 Product Name

2ASK Ledger — AI CFO with Verifiable Financial Trust Layer

🎯 Product Goal

Enable freelancers to:

Understand finances instantly
Automate invoices + GST tracking
Track payments
Generate tamper-proof financial records
Query financial data using AI

👉 Core philosophy:
“Every financial action becomes verifiable truth”

👤 Target Users
Primary
Freelancers (dev, designer, editor, etc.)
Secondary
Small agencies (1–5 people)
❗ Core Problems
No unified financial view
Poor GST awareness
Payment delays
No proof of financial actions
No intelligent insights
💡 Core Features (MVP LOCK)
1. Financial Data Ingestion
CSV upload (mandatory)
PDF upload (bank/invoice)
(Later) Email ingestion
2. Transaction Intelligence
Categorization (rules + AI fallback)
Income / Expense breakdown
Recurring detection
3. Dashboard
Income / Expense
Health Score
GST alert
Cash runway
AI insights
4. Invoice System
Create invoice
GST calculation
Export PDF
5. 🔐 Trust Layer (CORE DIFFERENTIATOR)
Hash every invoice
Generate proof record
Audit trail
Verification portal
6. AI CFO (RAG-based)
Ask questions:
“What’s my GST?”
“Where am I overspending?”
Returns contextual answers from user data
🔄 PRODUCT WORKFLOW (END-TO-END)
User Uploads Data
        ↓
Parser extracts transactions
        ↓
Categorization engine
        ↓
Store in DB
        ↓
Dashboard metrics computed
        ↓
Insights generated
        ↓
User creates invoice
        ↓
PDF generated
        ↓
Hash + Proof stored
        ↓
Audit event created
        ↓
User verifies document
        ↓
AI queries via RAG
🧠 NOW — RAG SYSTEM (THIS IS WHERE YOU WERE CONFUSED)

Let’s simplify brutally.

❓ WHAT RAG DOES IN YOUR PROJECT

RAG = AI answers based on YOUR data, not general knowledge

Without RAG:

GPT gives generic answers

With RAG:

AI says:
“You spent ₹12,000 on subscriptions last month”

🎯 IN YOUR PROJECT, RAG WILL BE USED FOR:
1. Financial Q&A
GST calculation explanation
Expense breakdown
Cash flow reasoning
2. Behavioral Insights
“You spent on gym but didn’t use it”
“You have unused subscriptions”
3. Invoice / Payment Analysis
“Which client delays payment?”

👉 So:
RAG = brain over your financial data

🧱 RAG SYSTEM ARCHITECTURE
User Query
   ↓
Retriever (fetch relevant data)
   ↓
Context Builder
   ↓
LLM (Gemma / GPT)
   ↓
Answer
🔧 WHAT RAG REQUIRES (IMPORTANT)
1. 📦 DATA SOURCES (YOUR INPUT)

You will use:

Transactions table
Invoices
Audit logs
Insights
2. 🔍 RETRIEVER

You need a way to fetch relevant data.

Two options:
✅ SIMPLE (RECOMMENDED)
SQL queries
Filter data
Pass to LLM

👉 Works perfectly for hackathon

❌ COMPLEX (NOT NEEDED NOW)
Vector DB (Chroma, FAISS)
Embeddings

👉 Overkill unless you have time

3. 🧠 CONTEXT BUILDER

Convert data → readable format:

User Financial Data:
- Income: ₹2.4L
- Expenses: ₹1.5L
- Overdue invoices: 2
- Subscriptions: ₹2600/month
4. 🤖 LLM (Gemma via Ollama)

You will use:

Ollama
Gemma
5. 🧾 PROMPT DESIGN (CRITICAL)

Example:

You are an AI CFO.

User financial data:
{context}

Question:
{query}

Give:
- clear answer
- numbers
- suggestion
🧠 RAG FLOW (YOUR PROJECT)
User asks:
"Where am I wasting money?"

↓
Fetch:
- subscriptions
- recurring expenses

↓
Build context

↓
Send to Gemma

↓
Return:
"You spend ₹2600/month on subscriptions..."
📦 DO YOU NEED VECTOR DB?
❌ NO (for hackathon)

Because:

Data is structured (SQL works)
Faster
Less bugs
✅ USE VECTOR DB ONLY IF:
You have:
PDFs with unstructured text
Many documents
🧪 EMAIL PDF INGESTION (LATER FEATURE)
Flow:
Email → Fetch attachments → Parse PDF → Extract data → Store
Tools you can use:
IMAP (Gmail)
Python email libs

⚠️ Don’t build this first. It’s a trap.

🧱 FINAL SYSTEM ARCHITECTURE
Frontend (React)
   ↓
FastAPI Backend
   ↓
Core Modules:
   - Parser
   - Categorizer
   - DB
   - Invoice Engine
   - Proof Engine
   - Audit System
   - Insights Engine
   ↓
RAG Layer:
   - SQL Retriever
   - Context Builder
   - Gemma (Ollama)
⚔️ IMPLEMENTATION PRIORITY (REALISTIC)
🥇 Must Build First
Upload + Parser
DB storage
Dashboard metrics
Invoice generator
Hash + Proof
Verification
🥈 Then Add
Audit trail
Insights
🥉 Then Add
RAG (simple SQL-based)
🧠 LAST
Email ingestion
Local AI optimization
⚠️ BRUTAL TRUTH

Your mistake right now:

Thinking about Gemma + Ollama + Email + RAG + UI
Instead of finishing core pipeline
🚀 FINAL CLARITY

👉 Your project has 3 pillars

1. Finance Engine
transactions
dashboard
invoices
2. Trust Engine 🔥
hash
proof
verification
3. Intelligence Engine
insights
RAG