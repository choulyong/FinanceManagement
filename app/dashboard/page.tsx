import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Header from "@/components/Header";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  return (
    <>
      <Header user={user} />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">대시보드</h1>

        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-gray-600 text-sm mb-2">이번 달 수입</h3>
            <p className="text-3xl font-bold text-green-600">₩0</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-gray-600 text-sm mb-2">이번 달 지출</h3>
            <p className="text-3xl font-bold text-red-600">₩0</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-gray-600 text-sm mb-2">잔액</h3>
            <p className="text-3xl font-bold text-blue-600">₩0</p>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-blue-900 mb-2">
            환영합니다! 👋
          </h2>
          <p className="text-blue-700">
            Phase 1.4 완료 - 인증 시스템이 구현되었습니다. <br />
            Phase 2에서 거래 관리 기능이 추가될 예정입니다.
          </p>
        </div>
      </main>
    </>
  );
}
