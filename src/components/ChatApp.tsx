"use client";

import { useEffect, useRef, useState } from "react";
import {
  FIGURE_LIST,
  FigureId,
  HISTORICAL_FIGURES,
} from "@/lib/figures";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatApp() {
  const [figureId, setFigureId] = useState<FigureId>("1");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const figure = HISTORICAL_FIGURES[figureId];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function switchFigure(nextId: FigureId) {
    if (nextId === figureId) return;
    setFigureId(nextId);
    setMessages([]);
    setError(null);
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    const nextMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ figureId, messages: nextMessages }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "요청에 실패했습니다.");
      }
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply as string },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류입니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="chat-shell">
      <header className="hero">
        <p className="eyebrow">실습과제 B</p>
        <h1>역사 인물 챗봇</h1>
        <p className="lede">
          김삿갓, 디오게네스, 바쇼, 이백 — 시대의 목소리로 질문을 나눠 보세요.
        </p>
      </header>

      <section className="figure-picker" aria-label="역사 인물 선택">
        {FIGURE_LIST.map((item) => {
          const active = item.id === figureId;
          return (
            <button
              key={item.id}
              type="button"
              className={`figure-card ${active ? "active" : ""}`}
              style={{ ["--accent" as string]: item.accent }}
              onClick={() => switchFigure(item.id)}
            >
              <span className="era">{item.era}</span>
              <span className="name">{item.name}</span>
              <span className="blurb">{item.blurb}</span>
            </button>
          );
        })}
      </section>

      <section className="chat-panel" style={{ ["--accent" as string]: figure.accent }}>
        <div className="chat-header">
          <div>
            <h2>{figure.name}</h2>
            <p>{figure.era} · 인물을 바꾸면 대화가 새로 시작됩니다</p>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              className="ghost-btn"
              onClick={() => {
                setMessages([]);
                setError(null);
              }}
            >
              대화 초기화
            </button>
          )}
        </div>

        <div className="messages" role="log" aria-live="polite">
          {messages.length === 0 && !loading && (
            <div className="empty">
              <p>
                “{figure.blurb}”
              </p>
              <p className="hint">아래에 질문을 적어 {figure.name}에게 말을 걸어 보세요.</p>
            </div>
          )}

          {messages.map((msg, index) => (
            <article
              key={`${msg.role}-${index}`}
              className={`bubble ${msg.role}`}
            >
              <span className="who">
                {msg.role === "user" ? "나" : figure.name}
              </span>
              <p>{msg.content}</p>
            </article>
          ))}

          {loading && (
            <article className="bubble assistant pending">
              <span className="who">{figure.name}</span>
              <p>잠시 생각을 고르고 있습니다…</p>
            </article>
          )}
          <div ref={bottomRef} />
        </div>

        {error && <p className="error">{error}</p>}

        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
        >
          <label className="sr-only" htmlFor="message">
            메시지 입력
          </label>
          <textarea
            id="message"
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`${figure.name}에게 물어볼 내용을 입력하세요`}
            disabled={loading}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void sendMessage();
              }
            }}
          />
          <button type="submit" disabled={loading || !input.trim()}>
            보내기
          </button>
        </form>
      </section>
    </div>
  );
}
