"use client";

import { useState, useRef, useEffect } from "react";
import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";

interface TypewriterTextProps {
  text: string;
  isNew?: boolean;
  onTyping?: () => void;
  onDone?: () => void;
}

export function TypewriterText({
  text,
  isNew = false,
  onTyping,
  onDone,
}: TypewriterTextProps) {
  const [displayed, setDisplayed] = useState("");
  const [typing, setTyping] = useState(isNew);

  const onTypingRef = useRef(onTyping);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onTypingRef.current = onTyping;
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    if (!isNew) {
      return;
    }

    let currentIndex = 0;
    let lastTimestamp = performance.now();
    let pauseRemaining = 0;
    let animId: number;
    let isCancelled = false;

    // Natural pacing calculation
    const totalLength = text.length;
    const targetDurationMs = Math.min(3000, Math.max(1000, totalLength * 8));
    const charsPerMs = totalLength / targetDurationMs;

    const step = (now: number) => {
      if (isCancelled) return;
      const delta = now - lastTimestamp;
      lastTimestamp = now;

      if (pauseRemaining > 0) {
        pauseRemaining -= delta;
        animId = requestAnimationFrame(step);
        return;
      }

      const advance = Math.max(1, Math.round(charsPerMs * delta));
      currentIndex = Math.min(totalLength, currentIndex + advance);

      const lastChar = text[currentIndex - 1];
      if (lastChar === "." || lastChar === "!" || lastChar === "?") {
        pauseRemaining = 45;
      } else if (lastChar === "\n") {
        pauseRemaining = 30;
      } else if (lastChar === ",") {
        pauseRemaining = 18;
      }

      setDisplayed(text.slice(0, currentIndex));
      onTypingRef.current?.();

      if (currentIndex >= totalLength) {
        setTyping(false);
        onDoneRef.current?.();
      } else {
        animId = requestAnimationFrame(step);
      }
    };

    animId = requestAnimationFrame(step);

    return () => {
      isCancelled = true;
      cancelAnimationFrame(animId);
    };
  }, [text, isNew]);

  const handleRevealAll = () => {
    setDisplayed(text);
    setTyping(false);
    onDoneRef.current?.();
  };

  const isActivelyTyping = isNew && typing;
  const shownText = isActivelyTyping ? displayed : text;

  return (
    <div
      className="relative select-text"
      title={isActivelyTyping ? "Click to reveal complete answer instantly" : undefined}
      onClick={isActivelyTyping ? handleRevealAll : undefined}
    >
      <MarkdownRenderer content={shownText} />
      {isActivelyTyping && (
        <span className="typing-beam" title="Streaming response…" />
      )}
    </div>
  );
}
