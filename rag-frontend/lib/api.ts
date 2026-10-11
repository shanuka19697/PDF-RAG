import { API_URL } from "./constants";
import { SourceItem } from "@/types/chat";

export interface BackendResponse {
  answer: string;
  sources: SourceItem[];
  latencyMs: number;
}

export function extractSources(data: any): SourceItem[] {
  const raw =
    data?.sources ||
    data?.context ||
    data?.documents ||
    data?.retrieved_docs ||
    data?.source_documents ||
    [];

  if (!Array.isArray(raw)) return [];

  return raw.map((item: any, i: number) => {
    if (typeof item === "string") {
      return {
        id: `src-${Date.now()}-${i}`,
        title: `Retrieved Document Chunk #${i + 1}`,
        content: item,
        sourceType: "Pinecone Vector Index",
      };
    }
    return {
      id: item.id || `src-${Date.now()}-${i}`,
      title:
        item.title ||
        item.metadata?.title ||
        item.source ||
        item.filename ||
        `Retrieved Reference #${i + 1}`,
      content: item.content || item.page_content || item.text || item.snippet || "",
      score: item.score ?? item.similarity ?? item.relevance ?? undefined,
      url: item.url || item.metadata?.url || undefined,
      sourceType: item.source_type || item.type || item.metadata?.source_type || "Pinecone DB",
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
