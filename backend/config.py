
import os
from dotenv import load_dotenv

load_dotenv()

# Groq configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

GROQ_MODEL = os.getenv(
    "GROQ_MODEL",
    "openai/gpt-oss-120b"
)

# Application configuration
APP_NAME = "AI Customer Support Assistant"
APP_VERSION = "1.0.0"

# Agent configuration
MAX_AGENT_STEPS = 5
