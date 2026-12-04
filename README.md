<div align="center">

<img src="./assets/readme-header.png" alt="CS Study Copilot — Agentic RAG Banner" width="100%" />

<br />
<br />

# CS Study Copilot — Agentic RAG

**Multi-domain Retrieval-Augmented Generation system built with LangGraph, FastAPI, Pinecone, OpenAI, and Next.js.**  
Intelligently routes Computer Science questions across dedicated Networking and Database vector namespaces, maintains per-thread conversational memory, and serves a modern multi-theme workspace.

<br />

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![LangGraph](https://img.shields.io/badge/LangGraph-ReAct_Agent-4F46E5?style=flat-square)](https://langchain-ai.github.io/langgraph/)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o--mini-10A37F?style=flat-square&logo=openai&logoColor=white)](https://platform.openai.com/)
[![Pinecone](https://img.shields.io/badge/Pinecone-Vector_Store-000000?style=flat-square)](https://www.pinecone.io/)
[![Next.js](https://img.shields.io/badge/Next.js-16.4-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

<br />

[Architecture](#architecture) • [Features](#features) • [Project Structure](#project-structure) • [Quick Start](#quick-start) • [API Reference](#api-reference) • [Known Notes](#known-configuration-notes)

</div>

---

## Overview

**CS Study Copilot** combines an agentic **FastAPI + LangGraph** backend with a **Next.js 16 + React 19** conversational interface tailored for Computer Science coursework and engineering reference.

Rather than running blind single-index vector lookups on every message, a **LangGraph ReAct agent** (`gpt-4o-mini`, `temperature=0`) inspects each query and dynamically decides whether to:
1. Query the **Computer Networking** knowledge base (`networking_retrieve_context`),
2. Query the **Database Systems** knowledge base (`database_retrieve_context`),
3. Query **both** tools for cross-domain / distributed systems questions, or
4. Respond directly to greetings and capability questions without unnecessary vector lookups.

---

## Architecture

<div align="center">
  <img src="./assets/RAG%20architecture@1x.png" alt="Agentic RAG Architecture Diagram" width="100%" />
</div>

### Request & Retrieval Flow

| Stage | Component | Details |
| :--- | :--- | :--- |
| **1. Client** | Next.js App (`localhost:3000`) | Dispatches `POST /query` requests with `{ question, thread_id }` via `lib/api.ts`. |
| **2. API Gateway** | FastAPI (`rag-backend/tot_rag.py`) | Validates payloads with Pydantic, handles CORS for `localhost:3000`, and invokes the agent graph. |
| **3. Agent & Memory** | LangGraph ReAct + `InMemorySaver` | Maintains per-`thread_id` conversation checkpoints and routes tool calls using `gpt-4o-mini` (`temp=0`). |
| **4. Retrieval Tools** | `networking_retrieve_context`<br>`database_retrieve_context` | Embeds 2–5 technical keywords using `text-embedding-3-large` (`1024` dims) and retrieves top `k=3` chunks with scores. |
| **5. Vector Store** | Pinecone (`al-rag-v1`) | Stores PDF textbook/note chunks across separate namespaces (`netwoking-v1.1` and `database-v1.0`). |

---

## Features

### Backend (`rag-backend`)
- **Agentic Tool Routing** — ReAct agent (`create_react_agent`) selects domain-specific retrieval tools dynamically based on question intent.
- **Session-Scoped Memory** — LangGraph `InMemorySaver` preserves multi-turn context per `thread_id`.
- **Grounded Synthesis** — Strict system prompt enforces factual answers derived solely from retrieved vector chunks, including step-by-step calculations and formatted Markdown/SQL blocks.
- **Docling Ingestion Pipeline** — `main.py` parses PDF source material (`database.pdf`, `networking.pdf`) using `DoclingLoader` and `RecursiveCharacterTextSplitter` (`chunk_size=1000`, `chunk_overlap=150`).

### Frontend (`rag-frontend`)
- **Multi-Theme Glassmorphic UI** — Four selectable themes (*Nebula Cosmic*, *Cyber Emerald*, *Solar Sunset*, *Neon Synthwave*) with animated aurora backgrounds and a radial circle-ripple light/dark mode transition.
- **Multi-Session Workspace** — Collapsible sidebar with `localStorage`-persisted chat threads synced to backend `thread_id`s, plus one-click Markdown chat export.
- **Rich Conversational UX** — 4-stage thinking indicator, typewriter response rendering, GFM Markdown + code block rendering, and featured CS topic starter prompts.
- **Voice Input & Text-to-Speech** — Built-in Web Speech API voice dictation and message read-aloud (`hooks/useSpeech.ts`).
- **Sources & Citations Drawer** — Expandable `SourcesDrawer` component (`components/chat/SourcesDrawer.tsx`) ready to display retrieved document chunks and match scores.

---

## Project Structure

```text
RAG v1.0/
├── assets/
│   ├── readme-header.png           # Minimalist editorial README banner
│   └── RAG architecture@1x.png     # System architecture diagram
├── rag-backend/
│   ├── main.py                     # Docling PDF ingestion script -> Pinecone
│   ├── tot_rag.py                  # Primary multi-tool Agentic RAG FastAPI server
│   ├── rag.py                      # Earlier single-tool Networking RAG prototype
│   ├── database.pdf                # Database Systems knowledge base source
│   └── networking.pdf              # Computer Networking knowledge base source
├── rag-frontend/
│   ├── app/
│   │   ├── globals.css             # Tailwind v4 styles, aurora & ripple animations
│   │   ├── layout.tsx              # Plus Jakarta Sans & JetBrains Mono fonts
│   │   └── page.tsx                # Main chat workspace page
│   ├── components/
│   │   ├── chat/                   # ChatComposer, ChatContainer, ChatMessage, SourcesDrawer, ThinkingState, TypewriterText
│   │   ├── layout/                 # Header, Sidebar, ThemeMenu, CircleRipple
│   │   └── markdown/               # MarkdownRenderer, CodeBlock
│   ├── hooks/                      # useChat, useSpeech, useTheme
│   ├── lib/                        # api.ts (POST /query client), constants.ts, utils.ts
│   ├── types/                      # chat.ts, theme.ts
│   ├── .env.local                  # Frontend API endpoint config
│   └── package.json                # Next.js 16.4, React 19.3, Tailwind CSS 4
├── .env                            # API keys & optional LangSmith config (untracked)
├── .gitignore
└── requirements.txt                # Python backend dependencies
```

---

## Quick Start

### Prerequisites
- **Python 3.10+**
- **Node.js 20+** and `npm`
- **OpenAI API key** (`text-embedding-3-large` & `gpt-4o-mini`)
- **Pinecone API key** with an index named `al-rag-v1` (dimension `1024`)

### 1. Configure Environment Variables

Create a `.env` file in the repository root (`RAG v1.0/.env`):

```env
OPENAI_API_KEY=sk-...
PINECONE_API_KEY=pcsk_...

# Optional: LangSmith observability
LANGSMITH_TRACING=true
LANGSMITH_ENDPOINT=https://api.smith.langchain.com
LANGSMITH_PROJECT=agentic-rag
LANGSMITH_API_KEY=lsv2_...
```

Configure the frontend endpoint in `rag-frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/query
```

### 2. Start the FastAPI Backend

```bash
# Create & activate a virtual environment (from repository root)
python -m venv .venv

# Windows (PowerShell)
.\.venv\Scripts\Activate.ps1
# macOS / Linux
# source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the Agentic RAG API server
cd rag-backend
uvicorn tot_rag:app --reload --host 0.0.0.0 --port 8000
```

Interactive Swagger docs will be available at `http://localhost:8000/docs`.

### 3. Start the Next.js Frontend

Open a second terminal:

```bash
cd rag-frontend
npm install
npm run dev
```

Visit `http://localhost:3000` in your browser.

### 4. (Optional) Ingest PDFs into Pinecone

If you are setting up a fresh Pinecone index, run the ingestion script from `rag-backend/`:

```bash
cd rag-backend
python main.py
```

> **Note:** Check the embedding dimensions and target `namespace` in `rag-backend/main.py` before running ingestion (see [Known Configuration Notes](#known-configuration-notes)).

---

## API Reference

### `POST /query`

Routes a user question through the LangGraph ReAct agent using the specified `thread_id` for session memory.

#### Request Body
```json
{
  "question": "Explain the TCP 3-way handshake.",
  "thread_id": "session_123"
}
```

| Field | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `question` | `string` | Yes | — | Natural-language CS question or follow-up prompt. |
| `thread_id` | `string` | No | `"default_user"` | Conversation identifier used by `InMemorySaver`. |

#### Response (`200 OK`)
```json
{
  "question": "Explain the TCP 3-way handshake.",
  "answer": "1. **SYN**: The client sends a segment with the SYN flag set..."
}
```

#### Example Request

```bash
curl -X POST http://localhost:8000/query \
  -H "Content-Type: application/json" \
  -d '{"question": "What is BCNF normalization?", "thread_id": "study_session_1"}'
```

---

## Known Configuration Notes

The following items are documented directly from the current codebase (`rag-backend/`) and architecture diagram:

1. **`database_retrieve_context` Target Store (`rag-backend/tot_rag.py`, line 44)**  
   As highlighted in the architecture diagram, `database_retrieve_context` currently queries `networking_vector_store` instead of `database_vector_store`. Update line 44 in `rag-backend/tot_rag.py` to query `database_vector_store` before relying on database-specific retrieval.
2. **Embedding Dimensions (`rag-backend/main.py` vs `tot_rag.py`)**  
   `tot_rag.py` and `rag.py` configure `OpenAIEmbeddings(model="text-embedding-3-large", dimensions=1024)`, whereas `main.py` sets `dimensions=3072`. Ensure `main.py` matches your Pinecone index's configured vector dimension (`1024`).
3. **Networking Namespace Spelling (`tot_rag.py` & `rag.py`)**  
   Both backend modules reference the Pinecone namespace as `"netwoking-v1.1"` (omitting the first `r`), while the architecture diagram displays `networking-v1.1`. Ensure the string in code matches the actual namespace populated in Pinecone.
4. **Source Citations Payload**  
   `rag-frontend/lib/api.ts` already parses `sources` / `context` / `documents` fields for the `SourcesDrawer` UI, while `tot_rag.py`'s `QueryResponse` currently returns `question` and `answer` only.

---

## Tech Stack

- **Orchestration & LLM**: LangGraph (`create_react_agent`, `InMemorySaver`), LangChain, OpenAI (`gpt-4o-mini`, `text-embedding-3-large`)
- **Vector Database & Parsing**: Pinecone (`langchain-pinecone`), Docling (`langchain-docling`)
- **Backend API**: FastAPI, Uvicorn, Pydantic v2
- **Frontend**: Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS v4, `react-markdown`, `remark-gfm`, Lucide & FontAwesome icons
