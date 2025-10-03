import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/supabase/db";
import { transactions } from "@/drizzle/schema";

const schema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.number().positive(),
  categoryId: z.number().optional(),
  description: z.string().max(500).optional(),
  date: z.coerce.date(),
});

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = schema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await db.insert(transactions).values({
    userId: user.id,
    type: parsed.data.type,
    amount: parsed.data.amount.toString(),
    categoryId: parsed.data.categoryId,
    description: parsed.data.description,
    date: parsed.data.date.toISOString().split('T')[0],
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
