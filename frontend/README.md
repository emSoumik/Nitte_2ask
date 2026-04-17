# 2ASK Ledger Frontend

This frontend powers the active 2ASK Ledger experience:

- Dashboard
- Freelancer Setup
- Upload Center
- Transactions
- Invoice Studio
- Audit Trail
- Verification Portal
- Ask CFO

It talks to the FastAPI backend at `http://localhost:8000` by default.

## Run

```bash
npm install
npm start
```

## Notes

- No frontend API keys are required
- `REACT_APP_API_URL` can be set if your backend runs on a different host
- Ask CFO now shows retrieved source snippets from the new local RAG pipeline
