import { API_URL } from "./constants";
import { SourceItem } from "@/types/chat";

export interface BackendResponse {
  answer: string;
  sources: SourceItem[];
  latencyMs: number;
}

interface RawSourceObject {
  id?: string;
  title?: string;
  source?: string;
  filename?: string;
  content?: string;
  page_content?: string;
  text?: string;
  snippet?: string;
  score?: number;
  similarity?: number;
  relevance?: number;
  url?: string;
  source_type?: string;
  type?: string;
  metadata?: {
    title?: string;
    url?: string;
    source_type?: string;
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function extractSources(data: unknown): SourceItem[] {
  if (!isRecord(data)) return [];
  const raw =
    data.sources ??
    data.context ??
    data.documents ??
    data.retrieved_docs ??
    data.source_documents ??
    [];

  if (!Array.isArray(raw)) return [];

  return raw.map((item: unknown, i: number) => {
    if (typeof item === "string") {
      return {
        id: `src-${Date.now()}-${i}`,
        title: `Retrieved Document Chunk #${i + 1}`,
        content: item,
        sourceType: "Pinecone Vector Index",
      };
    }
    const src = (isRecord(item) ? item : {}) as RawSourceObject;
    return {
      id: src.id || `src-${Date.now()}-${i}`,
      title:
        src.title ||
        src.metadata?.title ||
        src.source ||
        src.filename ||
        `Retrieved Reference #${i + 1}`,
      content: src.content || src.page_content || src.text || src.snippet || "",
      score: src.score ?? src.similarity ?? src.relevance ?? undefined,
      url: src.url || src.metadata?.url || undefined,
      sourceType: src.source_type || src.type || src.metadata?.source_type || "Pinecone DB",
    };
  });
}

/**
 * Query the backend RAG server with timeout and error handling
 */
export async function queryRAGBackend(
  question: string,
  threadId: string,
  signal?: AbortSignal
): Promise<BackendResponse> {
  const startTime = performance.now();

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ question, thread_id: threadId }),
    signal,
  });

  const latencyMs = Math.round(performance.now() - startTime);

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(
      `Backend service returned HTTP ${response.status}: ${errorText || response.statusText || "Internal Server Error"}`
    );
  }

  const data = await response.json();
  const rawAnswer =
    data?.answer ?? data?.response ?? data?.output ?? data?.result ?? data;

  const answer =
    typeof rawAnswer === "string" ? rawAnswer : JSON.stringify(rawAnswer, null, 2);

  const sources = extractSources(data);

  return {
    answer,
    sources,
    latencyMs,
  };
}
