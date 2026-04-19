from dotenv import load_dotenv
from pathlib import Path

# Load .env as early as possible (before router imports)
_HERE = Path(__file__).resolve().parent
load_dotenv(_HERE / ".env")           # backend/.env (if present)
load_dotenv(_HERE.parent / ".env")    # project root .env (primary)
load_dotenv()                          # current working directory fallback

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import auth, audit, cfo, dashboard, documents, finance, invoices, onboarding, verification
from services.storage import initialize_database


def get_allowed_origins() -> list[str]:
    defaults = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3005",
        "http://127.0.0.1:3005",
    ]
    configured = os.getenv("ALLOWED_ORIGINS", "")
    parsed = [origin.strip() for origin in configured.split(",") if origin.strip()]
    return list(dict.fromkeys([*defaults, *parsed]))


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    yield


app = FastAPI(
    title="2ASK Ledger API",
    description="AI CFO agent backend for freelancers with verifiable financial trails",
    version="2.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from fastapi.staticfiles import StaticFiles

app.include_router(auth.router)
app.include_router(onboarding.router)
app.include_router(documents.router)
app.include_router(finance.router)
app.include_router(invoices.router)
app.include_router(dashboard.router)
app.include_router(audit.router)
app.include_router(verification.router)

# Health check endpoint
@app.get("/health", tags=["Health"])
async def health():
    return {"status": "ok", "product": "2ASK Ledger v2.1"}

app.include_router(cfo.router)

# Serve static files
app.mount("/generated", StaticFiles(directory="generated"), name="generated")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
