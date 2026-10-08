import os

from dotenv import load_dotenv
from langchain_docling.loader import DoclingLoader
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_pinecone import PineconeVectorStore
from langchain_text_splitters import RecursiveCharacterTextSplitter


load_dotenv()
PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")

embeddings = OpenAIEmbeddings(model="text-embedding-3-large",dimensions=3072)
rag_llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150)

file_path = "./database.pdf"

loader = DoclingLoader(file_path=file_path)
docs = loader.load()

text_split = text_splitter.split_documents(docs)

for doc in text_split:
    doc.metadata.pop("dl_meta", None)

vector_store = PineconeVectorStore(
    index_name="al-rag-v1",
    embedding=embeddings,
    namespace="database-v1.0"
)

vector_store.add_documents(documents=text_split)
