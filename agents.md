# 2ASK Ledger Teaching Notes

## What This Website Is

2ASK Ledger is an AI CFO-style web app for freelancers and small agencies.

Its job is not only to help a user understand money movement, but also to make important financial records verifiable.

That means the product combines:

- finance visibility
- document ingestion
- invoice generation
- audit logging
- tamper detection
- AI question answering over financial records

In one line:

**This is a freelancer finance cockpit with a trust layer.**

## Main Use Case

The best user for this product is someone like:

- a freelance developer
- a solo designer
- a consultant
- a small agency founder

They often face these problems:

- payments come from multiple clients
- expenses are spread across statements and PDFs
- invoices need follow-up
- GST and compliance are stressful
- clients may question whether documents are original

So the app is trying to solve three big questions:

1. What happened to my money?
2. What should I do next?
3. Can I prove this document or invoice has not been tampered with?

## What Makes This Product Different

A normal finance dashboard shows balances and transactions.

This product tries to go one step further:

- it generates a hash for important files
- stores proof records
- logs financial actions in an audit trail
- lets the same file be re-uploaded and verified
- detects tampering if the file changes

That trust layer is the real differentiator in the demo.

## What Works Today

## 1. Upload Center

The upload flow works for CSV and PDF files.

Current behavior:

- users can upload bank statements or documents
- CSV rows can be parsed into transactions
- PDFs can be read for text and some transaction extraction
- uploaded content is indexed into the retrieval layer
- document hashes are created
- some uploads generate proof records
- audit events are created for uploads and parsing

Why this matters:

- it removes manual entry
- it creates evidence the AI can later use
- it supports your first demo moment: "upload financial data"

## 2. Dashboard

The dashboard works as a computed summary screen.

Current behavior:

- shows total income
- shows total expenses
- shows health score
- shows forecasted balance
- shows recurring expenses
- shows unusual transactions
- shows AI or rule-based insights
- shows recent audit events

Important note:

The dashboard values are computed from the database, not hardcoded UI cards.

That is good because the app can react to new uploads and invoice events.

## 3. Invoice Studio

Invoice generation is a real working feature.

Current behavior:

- the user fills invoice details
- the backend creates a PDF
- subtotal, GST, and total are calculated
- the PDF is hashed
- a proof record is created
- an audit event is logged
- the invoice is indexed for later AI retrieval

Why this matters:

This is where finance operations and the trust layer meet.

## 4. Audit Trail

The audit trail is already wired and useful for demos.

Current behavior:

- shows audit events like upload, invoice generation, proof anchoring, and verification
- shows proof records
- exposes timestamps and metadata

Why this matters:

This helps you tell the story:

**Nothing important happens silently.**

## 5. Verification Portal

The verification flow works as a hash-match system.

Current behavior:

- user uploads a file to verify
- backend recomputes the SHA-256 hash
- app checks whether that exact hash exists in proof records
- original file verifies successfully
- changed file fails verification

Why this matters:

This is your strongest "wow" moment in the demo because it makes trust visible.

## 6. Ask CFO

The AI Q&A path is working as a retrieval-backed assistant.

Current behavior:

- user asks questions in natural language
- uploaded documents and invoices are indexed for retrieval
- LlamaIndex retrieval is attempted first when available
- local fallback retrieval is used if needed
- answers include supporting items and evidence snippets

Why this matters:

This turns the app from a dashboard into an assistant that can explain the financial state.

## What Does Not Fully Work Yet

This section is important because understanding limitations helps you pitch honestly and improve the right things.

## 1. Not Fully Multi-User Yet

The app has authentication screens, but many backend flows still assume a single demo user.

What this means:

- some features still act like one shared user workspace
- auth exists, but user isolation is not fully enforced everywhere

So today it behaves more like:

**single-user demo app with auth screens**

rather than:

**fully production-grade multi-tenant SaaS**

## 2. Trust Layer Is Demo-Grade

The trust system is real in the sense that hashing, proof creation, audit logging, and verification work.

But it is not yet a real decentralized production trust network.

Current limitations:

- proof anchoring is mock-chain style
- no real blockchain settlement
- no external third-party notarization
- no cryptographic signature workflow for legal signing

So the right way to describe it is:

**tamper-evident trust layer for demo and prototype use**

not:

**production blockchain notarization system**

## 3. AI CFO Is Useful but Not Fully Autonomous

The AI experience is evidence-based, but not yet a deep finance decision engine.

Current limitations:

- many answers are still rule-based or shaped by app logic
- it retrieves and explains well, but does not deeply reason like a senior human CFO
- forecasting and health scoring are heuristic-driven

So today it is best described as:

**retrieval-backed financial assistant**

not:

**full autonomous CFO**

## 4. Exact Demo Numbers Are Not Automatically Guaranteed

Your pitch script contains exact values like:

- Income: Rs 2,40,000
- Expenses: Rs 1,55,000
- Health Score: 72
- GST due in 9 days
- 2 invoices overdue
- Cash runway: 18 days

The app now computes from stored data instead of depending on hardcoded seed rows.

That is a good architecture decision, but it also means:

- the UI will only show those exact numbers if the underlying database matches your demo scenario

So for judging, you should prepare a clean demo dataset that produces the numbers in your script.

## 5. Existing Local Database May Still Contain Old Demo Rows

The code no longer auto-seeds demo data.

But if the local SQLite database already contains old records from earlier runs, the UI will still show them until the DB is cleared.

So "seed removed from code" and "empty app on screen" are not the same thing.

## Page-by-Page Explanation

## Dashboard

Purpose:

To give the freelancer one screen that summarizes current financial state.

What the user learns here:

- how much money came in
- how much money went out
- whether finances look healthy
- whether there are warnings
- what events happened recently

How to explain it in a demo:

"This page turns raw financial activity into a live operating view."

## Upload Center

Purpose:

To ingest bank statements and documents so the system has evidence to work from.

What the user learns here:

- the app accepts raw financial documents
- data can be extracted automatically
- the trust layer starts from the moment of upload

How to explain it in a demo:

"Instead of manual bookkeeping, the user just uploads the source document."

## Transactions View

Purpose:

To show extracted and categorized financial transactions.

What the user learns here:

- how money is being categorized
- where spending patterns are coming from
- what transactions look unusual

How to explain it in a demo:

"This is where raw statement data becomes structured finance data."

## Invoice Studio

Purpose:

To create invoices and immediately bind them to the trust layer.

What the user learns here:

- invoices are not just generated
- they become provable records

How to explain it in a demo:

"The moment the invoice is created, the system produces proof, not just a PDF."

## Audit Trail

Purpose:

To make system actions transparent and traceable.

What the user learns here:

- when something happened
- what happened
- what metadata was attached
- which proof records exist

How to explain it in a demo:

"Every important action leaves a visible trail."

## Verification Portal

Purpose:

To prove whether a document matches its original anchored state.

What the user learns here:

- original file can be verified
- modified file gets rejected
- trust is testable, not just claimed

How to explain it in a demo:

"If even one digit changes, the trust layer catches it."

## Ask CFO

Purpose:

To let the user query their financial state in plain English.

What the user learns here:

- the app can answer from uploaded evidence
- the AI is grounded in documents and ledger context
- results are explainable through retrieved snippets

How to explain it in a demo:

"This is not a generic chatbot. It answers using the actual financial documents in the workspace."

## Your Best Pitch Positioning

If someone asks, "So what is this really?" the strongest answer is:

**2ASK Ledger helps freelancers manage money and prove that financial records are authentic, traceable, and tamper-evident.**

That is stronger than just saying:

- accounting app
- invoice generator
- finance dashboard
- AI chatbot

Because your real uniqueness is the combination of:

- financial operations
- AI assistance
- visible trust infrastructure

## Teacher's Honest Summary

If I were teaching this product to a student, I would summarize it like this:

The website already has a solid prototype story.

It is best at showing:

- upload and parse financial data
- compute useful finance summaries
- generate invoices
- create proof-backed records
- verify whether a file is original or tampered
- answer questions from uploaded documents

What still needs work before it becomes a mature product:

- full multi-user architecture
- production-grade secrets and environment setup
- real external trust anchoring
- cleaner zero-state onboarding
- exact demo dataset preparation

## Best Demo Narrative

The strongest final narrative for judges is:

**We are not just helping freelancers manage money. We are making financial actions verifiable, traceable, and tamper-proof.**

That sentence captures the real value of the product.
