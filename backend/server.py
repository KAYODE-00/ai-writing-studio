
import logging
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .agent import run_agent

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Project directories
PROJECT_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = PROJECT_DIR / "frontend"
ASSETS_DIR = FRONTEND_DIR / "assets"

# Application
app = FastAPI(
    title="Scribe AI Writing Agent",
    version="1.0.0"
)


# Request and response models
class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=6000)
    history: list[dict] = Field(default_factory=list)


class ChatResponse(BaseModel):
    answer: str


# Frontend routes
@app.get("/")
def home():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/style.css")
def stylesheet():
    return FileResponse(FRONTEND_DIR / "style.css")


@app.get("/script.js")
def javascript():
    return FileResponse(FRONTEND_DIR / "script.js")


# Health check
@app.get("/health")
def health():
    return {"status": "healthy"}


# Chat endpoint
@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    try:
        if not request.question.strip():
            raise HTTPException(
                status_code=400,
                detail="Please enter a writing request."
            )

        logger.info("Received writing request.")

        answer = run_agent(
            request.question,
            request.history
        )

        if not answer:
            raise ValueError("The AI agent returned an empty response.")

        return ChatResponse(answer=answer)

    except HTTPException:
        raise

    except Exception:
        logger.exception("Scribe generation failed.")

        raise HTTPException(
            status_code=500,
            detail="Scribe couldn't generate a response. Please try again."
        )


# Static assets
if ASSETS_DIR.exists():
    app.mount(
        "/assets",
        StaticFiles(directory=ASSETS_DIR),
        name="assets"
    )
