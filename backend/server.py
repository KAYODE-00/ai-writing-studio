
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .agent import run_agent

app = FastAPI(title="Scribe AI Writing Agent")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    question: str
    history: list[dict] = Field(default_factory=list)

class ChatResponse(BaseModel):
    answer: str

@app.get("/")
def home():
    return {"message": "Scribe API is running"}

@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    try:
        answer = run_agent(
            request.question,
            request.history
        )

        return ChatResponse(answer=answer)

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )