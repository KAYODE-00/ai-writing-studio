
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from agent import run_agent
from config import APP_NAME, APP_VERSION


app = FastAPI(
    title=APP_NAME,
    version=APP_VERSION,
    description="AI-powered customer support API"
)


# Allow our local frontend to communicate with the backend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"]
)


class ChatRequest(BaseModel):
    question: str = Field(
        min_length=1,
        max_length=2000
    )


@app.get("/")
def home():
    return {
        "status": "success",
        "message": "AI Customer Support API is running",
        "version": APP_VERSION
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


@app.post("/chat")
def chat(request: ChatRequest):

    try:
        answer = run_agent(request.question)

        return {
            "status": "success",
            "question": request.question,
            "answer": answer
        }

    except Exception:
        # Avoid exposing internal errors or secrets to customers.
        raise HTTPException(
            status_code=500,
            detail="Something went wrong. Please try again."
        )
