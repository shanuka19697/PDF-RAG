import os

from dotenv import load_dotenv
from langchain_docling.loader import DoclingLoader
from langchain_openai import OpenAIEmbeddings
from langchain_pinecone import PineconeVectorStore
from langchain_text_splitters import RecursiveCharacterTextSplitter


def ingest_pdf(file_path: str = "database.pdf", namespace: str = "database-v1.0") -> int:
    """Load, chunk, and index a PDF into the Pinecone vector store."""
    load_dotenv()
    if not os.getenv("PINECONE_API_KEY"):
        raise RuntimeError("PINECONE_API_KEY environment variable is required")

    embeddings = OpenAIEmbeddings(model="text-embedding-3-large", dimensions=1024)
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150)

    loader = DoclingLoader(file_path=file_path)
    docs = loader.load()
    text_split = text_splitter.split_documents(docs)

    for doc in text_split:
        doc.metadata.pop("dl_meta", None)

    vector_store = PineconeVectorStore(
        index_name="al-rag-v1",
        embedding=embeddings,
        namespace=namespace,
    )
    vector_store.add_documents(documents=text_split)
    return len(text_split)


if __name__ == "__main__":
    count = ingest_pdf()
    print(f"Indexed {count} chunks into Pinecone.")
