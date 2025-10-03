import { openai } from "./openaiClient";

export type ParsedTransaction = {
  type: "income" | "expense" | null;
  amount: number | null;
  description: string | null;
  date: string | null;
  confidence: number;
};

const systemPrompt = `당신은 한국어 문자 메시지나 이메일에서 금융 거래 정보를 추출하는 전문가입니다.

다음 정보를 추출하세요:
- type: "income" (수입) 또는 "expense" (지출)
- amount: 거래 금액 (숫자만, 쉼표나 원 기호 제외)
- description: 거래 내용 또는 상점명
- date: 거래 날짜 (YYYY-MM-DD 형식, 년도가 없으면 올해로 가정)
- confidence: 추출 신뢰도 (0-1 사이, 1이 가장 확실함)

예시:
- "11/28 스타벅스 5,500원 결제" → type: expense, amount: 5500, description: 스타벅스, date: 2024-11-28
- "[Web발신] 급여 2,500,000원 입금되었습니다" → type: income, amount: 2500000, description: 급여, date: (오늘 날짜)

정보를 찾을 수 없으면 해당 필드를 null로 반환하세요.`;

export async function parseTransaction(message: string): Promise<ParsedTransaction> {
  if (!process.env.OPENAI_API_KEY) {
    return {
      type: null,
      amount: null,
      description: null,
      date: null,
      confidence: 0,
    };
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
      max_tokens: 300,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return {
        type: null,
        amount: null,
        description: null,
        date: null,
        confidence: 0,
      };
    }

    const parsed = JSON.parse(content);
    return {
      type: parsed.type ?? null,
      amount: parsed.amount ?? null,
      description: parsed.description ?? null,
      date: parsed.date ?? null,
      confidence: parsed.confidence ?? 0,
    };
  } catch (error) {
    console.error("Transaction parsing failed:", error);
    return {
      type: null,
      amount: null,
      description: null,
      date: null,
      confidence: 0,
    };
  }
}
