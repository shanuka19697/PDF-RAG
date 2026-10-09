from typing import Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from langchain_core.documents import Document
from langchain_core.tools import tool
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_pinecone import PineconeVectorStore
from langgraph.checkpoint.memory import MemorySaver
from langgraph.prebuilt import create_react_agent
from pydantic import BaseModel, Field

load_dotenv()

embeddings = OpenAIEmbeddings(model="text-embedding-3-large", dimensions=1024)
rag_llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

vector_store = PineconeVectorStore(
    index_name="netwoking-v1",
    embedding=embeddings,
    namespace="netwoking-v1.1",
)


@tool(response_format="content_and_artifact")
def retrieve_context(user_query: str) -> tuple[str, list[tuple[Document, float]]]:
    """Retrieves relevant documents from the vector store"""
    retrieved_documents = vector_store.similarity_search_with_score(user_query, k=3)
    content = "\n\n".join(
        f"source : {doc.metadata} \n Content : {doc.page_content}"
        for doc, score in retrieved_documents
    )
    return content, retrieved_documents


tools = [retrieve_context]

system_prompt = """
You are an expert Computer Networking assistant.

Strict rules:
- Always call the retrieve_context tool to search the notes.
- Answer strictly using the retrieved context.
- Be concise, direct, and factual.
- NEVER add polite conversational endings like "Do you have any questions?", "Let me know if you need more help", or "Hope this helps".
"""

memory = MemorySaver()

agent = create_react_agent(
    model=rag_llm,
    prompt=system_prompt,
    tools=tools,
    checkpointer=memory,
)

app = FastAPI(
    title="Networking Notes RAG API",
    description="Agentic RAG API powered by LangGraph, Pinecone, and OpenAI"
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