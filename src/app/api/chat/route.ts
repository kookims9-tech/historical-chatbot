import { NextResponse } from "next/server";
import OpenAI from "openai";
import { HISTORICAL_FIGURES, isFigureId } from "@/lib/figures";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "서버에 OPENAI_API_KEY가 설정되어 있지 않습니다." },
      { status: 500 },
    );
  }

  let body: { figureId?: string; messages?: ChatMessage[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  const { figureId, messages } = body;

  if (!figureId || !isFigureId(figureId)) {
    return NextResponse.json(
      { error: "올바른 역사 인물을 선택하세요." },
      { status: 400 },
    );
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json(
      { error: "메시지가 비어 있습니다." },
      { status: 400 },
    );
  }

  const sanitized = messages
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0,
    )
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 4000) }));

  if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== "user") {
    return NextResponse.json(
      { error: "마지막 메시지는 사용자 입력이어야 합니다." },
      { status: 400 },
    );
  }

  const figure = HISTORICAL_FIGURES[figureId];
  const client = new OpenAI({ apiKey });

  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: figure.systemPrompt },
        ...sanitized,
      ],
    });

    const reply = response.choices[0]?.message?.content?.trim();
    if (!reply) {
      return NextResponse.json(
        { error: "응답을 생성하지 못했습니다." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      reply,
      character: figure.name,
    });
  } catch (error) {
    console.error("OpenAI chat error:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json(
      { error: "대화 생성 중 오류가 발생했습니다. 잠시 후 다시 시도하세요." },
      { status: 502 },
    );
  }
}
