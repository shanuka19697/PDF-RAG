import { Message } from "@/types/chat";

/**
 * Combines class names cleanly
 */
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Generates human readable short timestamp
 */
export function formatTime(date: Date = new Date()): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/**
 * Cleans markdown markup for natural text-to-speech reading
 */
export function cleanMarkdownForSpeech(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " code block omitted. ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#*~_>|]/g, "")
    .replace(/\n+/g, " ")
    .trim();
}

/**
 * Safely copies text to the system clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    // Fallback for older or permission-restricted environments
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "-9999px";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const success = document.execCommand("copy");
    document.body.removeChild(textarea);
    return success;
  } catch (err) {
    console.error("Clipboard copy failed:", err);
    return false;
  }
}

/**
 * Formats messages into structured Markdown for enterprise export
 */
export function exportChatToMarkdown(messages: Message[], threadId: string): void {
  const dateStr = new Date().toISOString().split("T")[0];
  const header = `# CS Study Copilot - Engineering RAG Transcript\n**Session ID:** \`${threadId}\`  \n**Export Date:** ${dateStr}  \n**Engine:** Tree-of-Thought RAG + Pinecone Vector Database\n\n---\n\n`;

  const body = messages
    .map((m) => {
      const senderTitle = m.sender === "user" ? "👤 Engineering Query (User)" : "🤖 Verified Answer (CS Copilot)";
      const time = m.timestamp ? ` [${m.timestamp}]` : "";
      let block = `### ${senderTitle}${time}\n\n${m.text}\n`;

      if (m.sources && m.sources.length > 0) {
        block += `\n**Retrieved Citations:**\n`;
        m.sources.forEach((s, idx) => {
          const score = s.score !== undefined ? ` (${Math.round(s.score > 1 ? s.score : s.score * 100)}% match)` : "";
          block += `- **${s.title}**${score}\n`;
          if (s.content) block += `  > ${s.content.replace(/\n/g, " ")}\n`;
        });
      }
      return block;
    })
    .join("\n---\n\n");

  const blob = new Blob([header + body], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `cs_copilot_transcript_${threadId}_${dateStr}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Generates unique random session id
 */
export function generateSessionId(): string {
  return `session_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
}
