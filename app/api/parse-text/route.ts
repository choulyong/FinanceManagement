import { NextResponse } from "next/server";
import { z } from "zod";
import { parseTransaction } from "@/lib/ai/transactionParser";
import { createClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  message: z.string().min(5, "메시지는 최소 5자 이상이어야 합니다"),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await request.json();
  const parsed = bodySchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const data = await parseTransaction(parsed.data.message);
    return NextResponse.json({ data });
  } catch (error) {
    console.error("parse-text error:", error);
    return NextResponse.json(
      { error: "텍스트 파싱에 실패했습니다" },
      { status: 500 }
    );
  }
}
