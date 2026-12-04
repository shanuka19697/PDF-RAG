import os
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from langchain_core.documents import Document
from langchain_core.messages import HumanMessage, ToolMessage
from langchain_core.tools import tool
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_pinecone import PineconeVectorStore
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.prebuilt import create_react_agent
from pydantic import BaseModel, Field
from starlette.middleware.cors import CORSMiddleware

load_dotenv()

embeddings = OpenAIEmbeddings(model="text-embedding-3-large", dimensions=1024)
rag_llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

networking_vector_store = PineconeVectorStore(
    index_name="al-rag-v1",
    embedding=embeddings,
    namespace="netwoking-v1.1",  # Matches existing populated Pinecone namespace
)

database_vector_store = PineconeVectorStore(
    index_name="al-rag-v1",
    embedding=embeddings,
    namespace="database-v1.0",
)


def _retrieve_from_store(
    vector_store: PineconeVectorStore, user_query: str, k: int = 3
) -> tuple[str, list[tuple[Document, float]]]:
    """Run similarity search against a specific Pinecone store and format results."""
    retrieved_documents = vector_store.similarity_search_with_score(user_query, k=k)
    content = "\n\n".join(
        f"source : {doc.metadata} \n Content : {doc.page_content}"
        for doc, _score in retrieved_documents
    )
    return content, retrieved_documents


@tool(response_format="content_and_artifact")
def networking_retrieve_context(user_query: str) -> tuple[str, list[tuple[Document, float]]]:
    """Retrieve relevant Computer Networking notes from Pinecone."""
    return _retrieve_from_store(networking_vector_store, user_query)


@tool(response_format="content_and_artifact")
def database_retrieve_context(user_query: str) -> tuple[str, list[tuple[Document, float]]]:
    """Retrieve relevant Database Systems notes from Pinecone."""
    return _retrieve_from_store(database_vector_store, user_query)

system_prompt = """
You are an expert Computer Science tutor specialized in Computer Networking and Database Systems.

### Your Available Retrieval Tools:
1. `networking_retrieve_context`:
   - Scope: OSI & TCP/IP models, IP addressing, subnetting, CIDR, routing protocols (OSPF, BGP, RIP), switching, VLANs, TCP/UDP, DNS, DHCP, NAT, firewalls, and network topologies.

2. `database_retrieve_context`:
   - Scope: Relational databases, SQL queries, ER diagrams, primary/foreign keys, normalization (1NF, 2NF, 3NF, BCNF), ACID properties, transactions, indexing, concurrency control, and relational algebra.

### Tool Selection & Routing Rules:
- **Networking Questions**: Call ONLY `networking_retrieve_context`.
- **Database Questions**: Call ONLY `database_retrieve_context`.
- **Combined / Distributed Questions**: If a question involves both domains (e.g., "How do database replication systems handle network latency and packet loss?"), call BOTH tools and synthesize the results.
- **Search Query Formatting**: Extract 2 to 5 precise technical keywords for the tool query (e.g., search "BCNF decomposition" or "TCP 3-way handshake"), rather than passing the user's full sentence.
- **Greetings & General Chat**: For simple greetings or questions about what you can do (e.g., "Hi", "What topics can you help me with?"), answer directly without calling any tool.

### Grounding & Truthfulness Rules:
- Answer strictly using the facts, definitions, and examples returned by the tools.
- Do NOT bring in unverified external knowledge or hallucinate details.
- If the retrieved context from both tools does not contain the answer, reply:
  "I cannot find information about [topic] in either the networking or database notes."

### Output Style & Formatting:
- Provide direct, concise, and academically precise answers.
- Use clean Markdown: bold terms, structured bullet points, and code blocks for SQL queries or network calculations.
- Show step-by-step calculations for subnetting problems or normalization checks.
- Do NOT include conversational filler, meta-announcements ("According to the notes..."), or polite sign-offs ("Let me know if you have questions").
"""

memory = InMemorySaver()


tools = [networking_retrieve_context,database_retrieve_context]

agent = create_react_agent(
    model=rag_llm,
    prompt=system_prompt,
    tools=tools,
    checkpointer=memory,
)

app = FastAPI(
    title="RAG API",
    description="Agentic RAG API powered by LangGraph, Pinecone, and OpenAI"
)

allowed_origins = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SourceDocument(BaseModel):
    id: str
    title: str
    content: str
    score: Optional[float] = None
    source_type: str = "Pinecone DB"


class QueryRequest(BaseModel):
    question: str = Field(..., example="What is the difference between TCP and UDP?")
    thread_id: Optional[str] = Field("default_user", example="session_123")


class QueryResponse(BaseModel):
    question: str
    answer: str
    sources: list[SourceDocument] = Field(default_factory=list)


def _extract_turn_sources(messages: list) -> list[SourceDocument]:
    """Extract retrieved document chunks from tool artifacts in the latest turn."""
    last_human_idx = -1
    for idx in range(len(messages) - 1, -1, -1):
        if isinstance(messages[idx], HumanMessage):
            last_human_idx = idx
            break

    turn_messages = messages[last_human_idx + 1 :] if last_human_idx >= 0 else messages
    sources: list[SourceDocument] = []

    for msg in turn_messages:
        if not isinstance(msg, ToolMessage) or not isinstance(msg.artifact, list):
            continue
        source_type = (
            "Networking Notes"
            if msg.name == "networking_retrieve_context"
            else "Database Notes"
        )
        for item in msg.artifact:
            if not (isinstance(item, tuple) and len(item) == 2):
                continue
            doc, score = item
            metadata = getattr(doc, "metadata", {}) or {}
            raw_source = str(metadata.get("source") or metadata.get("title") or source_type)
            filename = Path(raw_source).name
            page = metadata.get("page")
            title = f"{filename} (p. {page})" if page is not None else filename
            sources.append(
                SourceDocument(
                    id=f"src-{len(sources) + 1}",
                    title=title,
                    content=getattr(doc, "page_content", ""),
                    score=round(float(score), 4) if score is not None else None,
                    source_type=source_type,
                )
            )
    return sources


@app.get("/health")
def health():
    """Health check endpoint."""
    return {"status": "ok"}


@app.post("/query", response_model=QueryResponse)
def query(request: QueryRequest):
    try:
        config = {"configurable": {"thread_id": request.thread_id}}

        result = agent.invoke(
            {
                "messages": [
                    {
                        "role": "user",
                        "content": request.question,
                    }
                ]
            },
            config=config,
        )

        messages = result["messages"]
        final_answer = messages[-1].content
        sources = _extract_turn_sources(messages)

        return QueryResponse(
            question=request.question,
            answer=final_answer,
            sources=sources,
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))