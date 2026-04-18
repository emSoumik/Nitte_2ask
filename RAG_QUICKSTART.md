# RAG System - Quick Start Guide

## ✅ Integration Complete

Your RAG system is fully integrated and ready to test. All verification checks passed:

- ✅ All imports working
- ✅ Redaction service (PII detection)
- ✅ Vector store (LanceDB)
- ✅ LLM service (LM Studio + Groq)
- ✅ Document indexing pipeline
- ✅ Ask CFO integration

## 🚀 Get Started in 3 Steps

### Step 1: Configure LLM Backend (Choose One)

#### Option A: LM Studio (Recommended - Local)
```bash
# 1. Download and install from https://lmstudio.ai/
# 2. Open LM Studio and load a model (e.g., Gemma 2 9B)
# 3. Start the server (should run on localhost:1234 automatically)
# 4. Verify: curl http://localhost:1234/v1/models
```

#### Option B: Groq (Cloud API - Backup)
```bash
# 1. Get free API key from https://console.groq.com/
# 2. Set in your shell:
export GROQ_API_KEY=your-api-key-here

# 3. Or create backend/.env:
GROQ_API_KEY=your-api-key-here
```

### Step 2: Start the Backend
```bash
cd backend
pip install -r requirements.txt  # If not already done
python main.py
```

Output should include:
```
INFO:     Application startup complete
/health returns {"status": "ok", "product": "2ASK Ledger v2.1"}
```

### Step 3: Test the RAG System

#### Test via Frontend
1. Navigate to Upload Center
2. Upload a CSV or PDF file
3. Wait for "Processed successfully" message
4. Go to Ask CFO
5. Ask: "How much income did I receive?" or "What was my largest expense?"
6. System should reference your uploaded document

#### Test via Script
```bash
cd backend
python scripts/verify_rag_system.py
```

All tests should show ✓ PASS (except possibly LM Studio if not running).

## 📊 What Each Service Does

| Service | Purpose | Status |
|---------|---------|--------|
| `redaction_service` | Remove PII before indexing | ✅ Enhanced |
| `vector_store_service` | Store & search embeddings | ✅ Complete |
| `gemma_service` | LLM integration (LM Studio + Groq) | ✅ New |
| `rag_service` | Orchestrate retrieval pipeline | ✅ Updated |
| `document_service` | Handle document uploads | ✅ Integrated |
| `finance_service` | Ask CFO endpoint | ✅ Integrated |

## 🔄 Data Flow Example

```
User uploads: "bank_statement.csv"
    ↓
Redaction: PAN ABCDE1234F → [PAN_REDACTED]
    ↓
Chunking: Split into 90-word chunks
    ↓
Embedding: Each chunk → 384-dim vector (Sentence-Transformers)
    ↓
Storage: Save to backend/vector_db/financial_records.lance
    ↓
Later...
    ↓
User asks: "What's my income?"
    ↓
Vector search: Find similar chunks in LanceDB
    ↓
Context building: Combine with financial metrics
    ↓
LLM call: LM Studio (or Groq) generates answer
    ↓
Response: "Based on your uploaded statements..."
```

## 📁 Key Files

**Created/Modified:**
- `backend/services/redaction_service.py` - Enhanced PII detection
- `backend/services/gemma_service.py` - **NEW** - LM Studio/Groq integration
- `backend/services/rag_service.py` - Updated for new redaction
- `backend/requirements.txt` - Added `requests` dependency
- `backend/scripts/verify_rag_system.py` - **NEW** - Verification tool

**Storage:**
- `backend/vector_db/financial_records.lance` - Vector store (auto-created)
- `backend/vector_db/index_manifest.json` - Index tracking (auto-created)

## ⚙️ Configuration Options

### backend/.env
```bash
# Optional: LM Studio URL (default: http://localhost:1234/v1)
# LM_STUDIO_URL=http://localhost:1234/v1

# Optional: Groq API key (for fallback)
GROQ_API_KEY=your-key-here

# Optional: Allowed frontend origins
ALLOWED_ORIGINS=http://localhost:3000
```

## 🧪 Verify Installation

Run this to see system status:
```bash
python backend/scripts/verify_rag_system.py
```

Output shows:
- ✓ Import status
- ✓ Redaction capability
- ✓ Vector store status
- ✓ LLM availability (LM Studio and/or Groq)
- ✓ Embedding model status

## 🐛 Common Issues

### "LM Studio not available"
→ Make sure LM Studio is running and model is loaded
→ Or set GROQ_API_KEY for fallback

### "Vector store has no results"
→ First upload a document to index
→ Check backend/vector_db/ directory exists
→ Run verify script to debug

### "Slow first response"
→ First embedding loads Sentence-Transformers model (150MB)
→ Subsequent responses are instant
→ Normal and expected

### "Import errors"
→ Run: `pip install -r requirements.txt`
→ Make sure virtual environment is activated

## 📈 Next Steps After Verification

1. **Upload Documents**
   - Try CSV bank statements
   - Try PDF invoices
   - Mix different file types

2. **Test Ask CFO**
   - Ask about income/expenses
   - Ask about specific clients
   - Ask about financial health
   - Check that answers reference your documents

3. **Monitor Logs**
   - Watch backend console for "[LM Studio]" or "[Groq]" messages
   - Verify audit events are logged
   - Check vector_db/ for growing .lance files

4. **Customize Prompts**
   - Edit prompts in `backend/services/gemma_service.py`
   - Adjust system prompts for your domain
   - Fine-tune temperature/max_tokens as needed

5. **Performance Tuning**
   - Monitor query latency
   - Consider lighter embedding models if needed
   - Adjust vector search top_k if results aren't relevant

## 📚 Documentation

- **Full Guide**: Read `RAG_IMPLEMENTATION_GUIDE.md`
- **Architecture**: See data flow diagrams in this guide
- **Troubleshooting**: Check RAG_IMPLEMENTATION_GUIDE.md

## 🎯 Success Criteria

You'll know it's working when:
1. ✅ Upload documents without errors
2. ✅ `backend/vector_db/` directory appears
3. ✅ Ask CFO returns answers mentioning your documents
4. ✅ Verify script shows all ✓ indicators
5. ✅ Backend logs show LLM calls completing

---

**Ready to go!** Start with Step 1 above and you'll have a fully functional RAG system in minutes.

For detailed information, see `RAG_IMPLEMENTATION_GUIDE.md`.
