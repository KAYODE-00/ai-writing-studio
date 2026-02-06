import os
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

MODEL = os.getenv(
    "GROQ_MODEL",
    "llama-3.3-70b-versatile"
)

MAX_AGENT_STEPS = 5

APP_NAME = "AI Customer support assistant"
SUPPORT_EMAIL = "qaymail00@gmail.com"
STORE_NAME = "Qay's store"
