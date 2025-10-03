import { createClient } from "@/lib/supabase/server";
import { db } from "@/lib/supabase/db";
import { categories } from "@/drizzle/schema";
import { redirect } from "next/navigation";
import Header from "@/components/Header";
import TransactionForm from "./transaction-form";

export const dynamic = 'force-dynamic';

export default async function AddTransactionPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch categories from database
  const allCategories = await db.select().from(categories);

  return (
    <>
      <Header user={user} />
      <div className="container mx-auto p-6 max-w-2xl">
        <h1 className="text-2xl font-bold mb-6">거래 등록</h1>
        <TransactionForm categories={allCategories} />
      </div>
    </>
  );
}
