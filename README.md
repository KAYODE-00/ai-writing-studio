
# Scribe — AI Writing Agent

Scribe is an AI-powered writing assistant that helps users create, rewrite, improve, and refine written content through a conversational interface.

Built with vanilla HTML, CSS, and JavaScript on the frontend, Python and FastAPI on the backend, and Groq-powered LLM inference.

## Features

- **AI Content Generation:** Generate blog posts, professional emails, social media captions, product descriptions, advertisements, business proposals, and general written content.
- **Conversational Memory:** Maintain context across messages so users can give follow-up instructions and refine previous responses.
- **Conversation History:** Create multiple conversations and access previously saved conversations.
- **Persistent Browser Storage:** Save conversation history using browser localStorage.
- **Tone Selection:** Generate content in natural, professional, friendly, persuasive, creative, and formal tones.
- **Content Type Selection:** Specify the type of writing before submitting a request.
- **Copy to Clipboard:** Copy generated content.
- **Download Content:** Download generated responses as text files.
- **Regenerate Responses:** Generate alternative responses to an earlier writing request.
- **Improve Writing:** Improve grammar, clarity, flow, and readability while preserving the original meaning.
- **Responsive Interface:** Use the writing workspace across desktop and mobile screens.
- **Collapsible Sidebar:** Expand or collapse the workspace sidebar.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5 |
| Styling | CSS3 |
| Frontend Logic | Vanilla JavaScript |
| Backend | Python |
| API Framework | FastAPI |
| LLM Provider | Groq |
| Model | `openai/gpt-oss-120b` |
| Data Validation | Pydantic |
| Conversation Storage | Browser localStorage |
| API Server | Uvicorn |

## Architecture

Scribe uses a frontend-backend architecture.

1. The user enters a writing request through the frontend.
2. JavaScript collects the request, selected content type, tone, and previous conversation messages.
3. The frontend sends the request and conversation history to the FastAPI backend.
4. The backend passes the messages to the writing agent.
5. The agent constructs the conversation context and calls the Groq LLM.
6. The generated response is returned through the API.
7. The frontend displays the response and saves it in the browser's conversation history.

### Request Flow

```text
User
  |
  v
HTML / CSS / JavaScript
  |
  v
FastAPI Endpoint
  |
  v
Scribe Writing Agent
  |
  v
Groq LLM API
  |
  v
Generated Response
  |
  v
Frontend Display
  |
  v
Browser localStorage
```

## Project Structure

```text
ai-writing-studio/
│
├── index.html
├── style.css
├── script.js
│
├── assets/
│   └── scribe-logo.png
│
├── backend/
│   ├── __init__.py
│   ├── server.py
│   ├── agent.py
│   ├── llm.py
│   ├── config.py
│   └── .env
│
├── .venv/
├── .gitignore
└── README.md
```

The `.venv` directory contains the local Python virtual environment and should not be committed to GitHub.

## Getting Started

### Prerequisites

- Python 3.11 or later
- Git
- A Groq API key
- A modern web browser

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate into the project directory:

```bash
cd ai-writing-studio
```

### 2. Create a Virtual Environment

```bash
python -m venv .venv
```

Activate it on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` directory.

Add:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
```

Replace `your_groq_api_key` with your actual Groq API key.

Never commit your real API key to a public repository.

### 5. Start the Backend

From the project root, run:

```bash
uvicorn backend.server:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

FastAPI documentation:

```text
http://127.0.0.1:8000/docs
```

### 6. Start the Frontend

Open another terminal in the project root and run:

```bash
python -m http.server 5500
```

Open:

```text
http://127.0.0.1:5500
```

The frontend and backend should now be running locally.

## API Reference

### POST `/chat`

Generates content using the Scribe writing agent.

**Request body:**

```json
{
  "question": "Write a professional email requesting a meeting.",
  "history": [
    {
      "role": "user",
      "content": "I need an email to a client."
    },
    {
      "role": "assistant",
      "content": "Certainly. Here is a professional email..."
    }
  ]
}
```

**Successful response:**

```json
{
  "answer": "Subject: Request for a Meeting..."
}
```

The `history` field provides previous user and assistant messages so the agent can understand follow-up instructions.

### GET `/`

Checks whether the API is running.

**Response:**

```json
{
  "message": "Scribe API is running"
}
```

## Configuration

The backend uses environment variables to configure its LLM connection.

| Variable | Description |
|---|---|
| `GROQ_API_KEY` | API key used to authenticate with Groq |
| `GROQ_MODEL` | Groq model used for content generation |

The default model is `openai/gpt-oss-120b`.

## Deployment

Scribe can be deployed as two separate services.

### Frontend — Cloudflare Pages

1. Push the project to GitHub.
2. Create a Cloudflare Pages project.
3. Connect the GitHub repository.
4. Configure the project to serve the directory containing `index.html`.
5. Deploy the frontend.

### Backend — Render

1. Create a new Render Web Service.
2. Connect the same GitHub repository.
3. Select Python as the runtime.
4. Set the build command:

```bash
pip install -r requirements.txt
```

5. Set the start command:

```bash
uvicorn backend.server:app --host 0.0.0.0 --port $PORT
```

6. Add the following environment variables in Render:

```text
GROQ_API_KEY
GROQ_MODEL
```

7. Deploy the backend.

After deployment, update the frontend API URL in `script.js` to your Render service URL:

```javascript
const API_URL = "https://YOUR-BACKEND-URL.onrender.com/chat";
```

Update the backend CORS configuration to allow requests from your actual Cloudflare Pages domain.

## Current Limitations

- Conversations are stored in browser localStorage rather than a centralized database.
- Conversation history is browser-specific and is not synchronized across devices.
- The application requires an active internet connection for AI generation.
- Generated content should be reviewed before professional or public use.
- API availability and generation limits depend on the configured LLM provider.

## Security Considerations

- Keep API keys in environment variables.
- Do not expose provider credentials in frontend JavaScript.
- Configure CORS for trusted frontend origins before production deployment.
- Validate incoming API requests.
- Avoid exposing internal exception details in production responses.

## Future Improvements

- Document editing workspace.
- Section-level rewriting and editing.
- User authentication and account management.
- Database-backed conversation storage.
- Document export to PDF and DOCX.
- Streaming AI responses.
- Usage tracking and rate limiting.
- More advanced agent workflows.

## Project Purpose

Scribe was developed as a practical Applied AI Engineering project to demonstrate the integration of large language models into a usable software product.

The project explores frontend-backend integration, API development, prompt engineering, conversational context management, LLM integration, and AI-powered content generation.

---

**Scribe — Turn your ideas into words.**