
from groq import Groq

from .config import GROQ_API_KEY, GROQ_MODEL


# Create the Groq client only when needed.
_client = None


def get_client():
    global _client

    if not GROQ_API_KEY:
        raise ValueError(
            "GROQ_API_KEY is missing. "
            "Add your API key to the backend .env file."
        )

    if _client is None:
        _client = Groq(api_key=GROQ_API_KEY)

    return _client


def llm_raw(messages, temperature=0.2, tools=None):
    """
    Send messages to Groq and return the complete response.

    If tools are provided, the model can request tool calls.
    """

    client = get_client()

    request = {
        "model": GROQ_MODEL,
        "messages": messages,
        "temperature": temperature
    }

    if tools is not None:
        request["tools"] = tools
        request["tool_choice"] = "auto"

    response = client.chat.completions.create(**request)

    return response


def ask_llm(messages, temperature=0.2):
    """
    Send messages to Groq and return only the text response.
    """

    response = llm_raw(
        messages=messages,
        temperature=temperature
    )

    return response.choices[0].message.content
