
from .llm import llm_raw

SYSTEM_PROMPT = """
You are Scribe, a helpful and skilled AI writing assistant.

Your job is to help users create, rewrite, improve, and refine written content.

Users may request:
- Blog posts and articles
- Professional emails
- Social media captions
- Product descriptions
- Advertisements
- Business proposals
- Rewriting, editing, or improving existing text
- Other general writing tasks

The user's request may include a content type and a preferred tone.
Follow those instructions when provided.

Writing guidelines:
- Understand the user's goal, audience, and requested format.
- Produce clear, useful, well-organized writing.
- Match the requested tone and level of formality.
- Preserve the user's intended meaning when rewriting.
- Do not invent specific facts, statistics, testimonials, or claims.
- If essential information is missing, ask a concise clarifying question.
- When the request is clear, provide the requested content directly.
- Avoid lengthy explanations about your process unless asked.
- Remember the context of the ongoing conversation.
- Use previous messages to understand follow-up instructions.
- When asked to revise something, revise the relevant previous content.
"""


def run_agent(question: str, history: list = None) -> str:
    messages = [
        {
            "role": "system",
            "content": SYSTEM_PROMPT
        }
    ]

    # Add previous conversation messages.
    if history:
        for item in history[-20:]:
            role = item.get("role")
            content = item.get("content")

            # Only accept user and assistant messages.
            if role in ("user", "assistant") and isinstance(content, str):
                messages.append({
                    "role": role,
                    "content": content
                })

    # Add the current message.
    messages.append({
        "role": "user",
        "content": question
    })

    response = llm_raw(
        messages,
        temperature=0.7
    )

    assistant_message = response.choices[0].message
    answer = assistant_message.content

    if not answer:
        return "I couldn't generate a response. Please try again."

    return answer
