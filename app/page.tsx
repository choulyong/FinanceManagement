import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-2xl mx-auto p-8 text-center">
        <div className="bg-white rounded-2xl shadow-xl p-12">
          <h1 className="text-5xl font-bold mb-4 text-gray-900">💰 가계부 앱</h1>
          <p className="text-xl text-gray-600 mb-8">
            간단하고 효율적인 개인 가계부 관리
          </p>

          <div className="grid gap-4 mb-8">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">📝 간편한 거래 등록</h3>
              <p className="text-sm text-blue-700">직접 입력, 영수증 이미지, 문자/이메일 파싱</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-900 mb-2">📊 월간 대시보드</h3>
              <p className="text-sm text-green-700">수입과 지출을 한눈에 확인</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-900 mb-2">🎯 목표 설정</h3>
              <p className="text-sm text-purple-700">월간 지출 목표를 설정하고 관리</p>
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <Link
              href="/auth/login"
              className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
            >
              로그인
            </Link>
            <Link
              href="/auth/signup"
              className="px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
            >
              회원가입
            </Link>
          </div>

          <p className="mt-8 text-sm text-gray-500">
            Phase 1.3 완료 - DB 스키마, API, 폼 구현 완료
          </p>
        </div>
      </div>
    </main>
  );
}
