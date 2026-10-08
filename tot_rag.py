from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from langchain_core.documents import Document
from langchain_core.tools import tool
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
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
    namespace="netwoking-v1.1",
)

database_vector_store = PineconeVectorStore(
    index_name="al-rag-v1",
    embedding=embeddings,
    namespace="database-v1.0",
)
@tool(response_format="content_and_artifact")
def networking_retrieve_context(user_query: str) -> tuple[str, list[tuple[Document, float]]]:
    """Retrieves relevant documents from the vector store"""
    retrieved_documents = networking_vector_store.similarity_search_with_score(user_query, k=3)
    content = "\n\n".join(
        f"source : {doc.metadata} \n Content : {doc.page_content}"
        for doc, score in retrieved_documents
    )
    return content, retrieved_documents

@tool(response_format="content_and_artifact")
def database_retrieve_context(user_query: str) -> tuple[str, list[tuple[Document, float]]]:
    """Retrieves relevant documents from the vector store"""
    retrieved_documents = networking_vector_store.similarity_search_with_score(user_query, k=3)
    content = "\n\n".join(
        f"source : {doc.metadata} \n Content : {doc.page_content}"
        for doc, score in retrieved_documents
    )
    return content, retrieved_documents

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

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js development server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. Added thread_id so the session memory works
class QueryRequest(BaseModel):
    question: str = Field(..., example="What is the difference between TCP and UDP?")
    thread_id: Optional[str] = Field("default_user", example="session_123")

class QueryResponse(BaseModel):
    question: str
    answer: str


@app.post("/query", response_model=QueryResponse)
async def query(request: QueryRequest):
    try:
        config = {"configurable": {"thread_id": request.thread_id}}

        # 2. Fixed "messages" key (plural)
        result = agent.invoke(
            {
                "messages": [
                    {
                        "role": "user",
                        "content": request.question
                    }
                ]
            },
            config=config
        )

        final_answer = result["messages"][-1].content

        return QueryResponse(
            question=request.question,
            answer=final_answer
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))