# LLD (Low Level Design)
## 가계부 앱 - 기술 설계 문서

---

## 1. 기술 스택

### 1.1 Frontend
```
- Framework: Next.js 14 (App Router)
- Language: TypeScript 5.x
- UI Library: React 18
- Styling: Radix UI + Emotion CSS-in-JS
- Form: React Hook Form + Zod
- State: React Context + useState/useReducer
```

### 1.2 Backend
```
- BaaS: Supabase
  - Auth: 이메일/비밀번호 인증
  - Database: PostgreSQL (관리형)
  - Storage: 이미지 저장
  - RLS: Row Level Security
- ORM: Drizzle ORM
```

### 1.3 DevOps
```
- Version Control: Git + GitHub
- Deployment: Vercel
- Environment: .env.local (개발), Vercel Environment Variables (운영)
- Package Manager: npm
```

---

## 2. 시스템 아키텍처

### 2.1 전체 구조
```
[Client Browser]
      ↓
[Next.js App (Vercel)]
      ↓
[Supabase BaaS]
  ├─ Auth (인증)
  ├─ Postgres (데이터)
  └─ Storage (이미지)
```

### 2.2 데이터 흐름
```
사용자 입력 → React Component → API Route → Supabase Client → PostgreSQL
                                                              → Storage
```

---

## 3. 데이터베이스 스키마

### 3.1 ERD 개요
```
users (Supabase Auth 기본 테이블)
  ↓ 1:N
transactions ─→ categories (M:1)
  ↓ 1:N
monthly_goals
```

### 3.2 테이블 상세 (Drizzle Schema)

#### 3.2.1 users
```typescript
// Supabase Auth가 자동 관리
// auth.users 테이블 사용
```

#### 3.2.2 categories
```typescript
export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 50 }).notNull(),
  type: varchar('type', { length: 10 }).notNull(), // 'income' | 'expense'
  icon: varchar('icon', { length: 20 }), // 이모지 또는 아이콘 이름
  createdAt: timestamp('created_at').defaultNow(),
});

// 기본 데이터
// 소득: 급여, 부수입, 기타
// 지출: 식비, 교통비, 주거비, 의류, 여가, 기타
```

#### 3.2.3 transactions
```typescript
export const transactions = pgTable('transactions', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id').notNull().references(() => auth.users.id),
  type: varchar('type', { length: 10 }).notNull(), // 'income' | 'expense'
  amount: decimal('amount', { precision: 12, scale: 2 }).notNull(),
  categoryId: integer('category_id').references(() => categories.id),
  description: text('description'),
  date: date('date').notNull(), // 거래 발생일
  imageUrl: text('image_url'), // Supabase Storage URL
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Index
// - user_id + date (월간 조회 최적화)
// - user_id + created_at (최근 거래 조회)
```

#### 3.2.4 monthly_goals
```typescript
export const monthlyGoals = pgTable('monthly_goals', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id').notNull().references(() => auth.users.id),
  year: integer('year').notNull(),
  month: integer('month').notNull(), // 1-12
  categoryId: integer('category_id').references(() => categories.id), // null이면 전체
  targetAmount: decimal('target_amount', { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Unique Constraint: (user_id, year, month, category_id)
```

### 3.3 RLS (Row Level Security) 정책
```sql
-- transactions 테이블
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions"
  ON transactions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own transactions"
  ON transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transactions"
  ON transactions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own transactions"
  ON transactions FOR DELETE
  USING (auth.uid() = user_id);

-- monthly_goals 테이블도 동일한 패턴 적용
```

---

## 4. API 설계

### 4.1 Supabase Client API 사용
```typescript
// Supabase는 자동으로 REST API 생성
// Drizzle ORM으로 타입 안전한 쿼리 작성

// Example: 거래 내역 조회
const { data, error } = await supabase
  .from('transactions')
  .select('*, categories(*)')
  .eq('user_id', userId)
  .gte('date', startDate)
  .lte('date', endDate)
  .order('date', { ascending: false });
```

### 4.2 주요 API 엔드포인트 (Next.js API Routes)

#### 4.2.1 거래 관리
```
POST   /api/transactions        - 거래 생성
GET    /api/transactions        - 거래 목록 조회 (쿼리: month, year, type)
GET    /api/transactions/:id    - 거래 상세 조회
PATCH  /api/transactions/:id    - 거래 수정
DELETE /api/transactions/:id    - 거래 삭제
```

#### 4.2.2 목표 관리
```
POST   /api/goals               - 목표 생성
GET    /api/goals               - 목표 조회 (쿼리: month, year)
PATCH  /api/goals/:id           - 목표 수정
DELETE /api/goals/:id           - 목표 삭제
```

#### 4.2.3 대시보드
```
GET    /api/dashboard/summary   - 월간 요약 (소득/지출/목표 대비)
```

#### 4.2.4 이미지 업로드
```
POST   /api/upload/receipt      - 영수증 이미지 업로드 (Supabase Storage)
```

#### 4.2.5 텍스트 파싱
```
POST   /api/parse-text          - 문자/이메일 텍스트에서 금액/날짜 추출
```

### 4.3 텍스트 파싱 로직 (간단한 정규식)
```typescript
// 금액 추출: "1,000원" "10,000원" 등
const amountRegex = /[\d,]+원/g;

// 날짜 추출: "2025-03-15" "03/15" "3월 15일" 등
const dateRegex = /\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}|\d{1,2}월\s?\d{1,2}일/g;

// 간단한 파싱 함수
function parseTransactionText(text: string) {
  const amounts = text.match(amountRegex);
  const dates = text.match(dateRegex);

  return {
    amount: amounts?.[0]?.replace(/[^0-9]/g, ''),
    date: dates?.[0],
  };
}
```

---

## 5. 인증 및 권한

### 5.1 Supabase Auth 흐름
```
1. 회원가입: supabase.auth.signUp({ email, password })
2. 로그인: supabase.auth.signInWithPassword({ email, password })
3. 로그아웃: supabase.auth.signOut()
4. 세션 관리: supabase.auth.getSession()
```

### 5.2 미들웨어 (Next.js)
```typescript
// middleware.ts
export async function middleware(request: NextRequest) {
  const supabase = createMiddlewareClient({ req, res });
  const { data: { session } } = await supabase.auth.getSession();

  // 인증되지 않은 사용자는 /auth로 리다이렉트
  if (!session && !request.nextUrl.pathname.startsWith('/auth')) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
```

---

## 6. 페이지/라우팅 구조

### 6.1 App Router 구조
```
/app
  /auth
    /login              - 로그인 페이지
    /signup             - 회원가입 페이지
  /dashboard            - 월간 현황 대시보드
  /transactions
    page.tsx            - 거래 내역 목록
    /[id]               - 거래 상세
  /add
    page.tsx            - 거래 추가 (탭: 직접입력/이미지/텍스트)
  /goals
    page.tsx            - 목표 설정/관리
  layout.tsx            - 공통 레이아웃 (네비게이션)
  page.tsx              - 홈 (→ /dashboard로 리다이렉트)
```

### 6.2 라우팅 예시
```
/                       → redirect to /dashboard
/auth/login             → 로그인
/dashboard              → 월간 현황
/transactions           → 거래 내역
/transactions/123       → 거래 상세
/add                    → 거래 추가
/goals                  → 목표 설정
```

---

## 7. 컴포넌트 설계

### 7.1 컴포넌트 구조
```
/components
  /ui                   - Radix UI 래퍼 컴포넌트
    Button.tsx
    Dialog.tsx
    Select.tsx
    Input.tsx
    Card.tsx
  /layout
    Header.tsx          - 헤더/네비게이션
    Footer.tsx
    Sidebar.tsx         - 모바일 메뉴
  /forms
    TransactionForm.tsx - 거래 입력 폼
    GoalForm.tsx        - 목표 입력 폼
  /dashboard
    SummaryCard.tsx     - 요약 카드 (소득/지출)
    GoalProgress.tsx    - 목표 진행률 바
    RecentList.tsx      - 최근 거래 리스트
  /transactions
    TransactionItem.tsx - 거래 항목
    ImageViewer.tsx     - 영수증 이미지 뷰어
```

### 7.2 공통 컴포넌트 예시 (Radix + Emotion)
```tsx
// components/ui/Button.tsx
import { styled } from '@emotion/styled';
import * as RadixButton from '@radix-ui/react-button';

const StyledButton = styled(RadixButton.Root)`
  padding: 12px 24px;
  border-radius: 8px;
  background: #0070f3;
  color: white;
  font-weight: 600;
  border: none;
  cursor: pointer;

  &:hover {
    background: #0051cc;
  }
`;

export function Button({ children, ...props }) {
  return <StyledButton {...props}>{children}</StyledButton>;
}
```

---

## 8. 핵심 기능 구현 상세

### 8.1 영수증 이미지 업로드
```typescript
// 1. 클라이언트에서 파일 선택
const handleFileUpload = async (file: File) => {
  // 2. Supabase Storage에 업로드
  const fileName = `${userId}/${Date.now()}_${file.name}`;
  const { data, error } = await supabase.storage
    .from('receipts')
    .upload(fileName, file);

  // 3. Public URL 생성
  const { data: { publicUrl } } = supabase.storage
    .from('receipts')
    .getPublicUrl(fileName);

  // 4. transaction에 imageUrl 저장
  return publicUrl;
};
```

### 8.2 문자/이메일 텍스트 파싱
```typescript
// API Route: /api/parse-text
export async function POST(req: Request) {
  const { text } = await req.json();

  // 정규식으로 금액/날짜 추출
  const parsed = parseTransactionText(text);

  return NextResponse.json({
    amount: parsed.amount,
    date: parsed.date || new Date().toISOString().split('T')[0],
    rawText: text,
  });
}
```

### 8.3 월간 대시보드 데이터 집계
```typescript
// lib/dashboard.ts
export async function getMonthlyStats(userId: string, year: number, month: number) {
  const startDate = `${year}-${month.toString().padStart(2, '0')}-01`;
  const endDate = `${year}-${month.toString().padStart(2, '0')}-31`;

  // 소득/지출 합계
  const { data: transactions } = await supabase
    .from('transactions')
    .select('type, amount, category_id')
    .eq('user_id', userId)
    .gte('date', startDate)
    .lte('date', endDate);

  const income = transactions
    ?.filter(t => t.type === 'income')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;

  const expense = transactions
    ?.filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;

  // 목표 조회
  const { data: goals } = await supabase
    .from('monthly_goals')
    .select('*')
    .eq('user_id', userId)
    .eq('year', year)
    .eq('month', month);

  return { income, expense, goals, balance: income - expense };
}
```

---

## 9. 스타일링 전략

### 9.1 Emotion + Radix UI
```typescript
// 글로벌 테마
export const theme = {
  colors: {
    primary: '#0070f3',
    success: '#10b981',
    danger: '#ef4444',
    gray: '#6b7280',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
  breakpoints: {
    mobile: '640px',
    tablet: '768px',
    desktop: '1024px',
  },
};
```

### 9.2 반응형 디자인
```typescript
import { css } from '@emotion/react';

const responsiveStyles = css`
  @media (max-width: 768px) {
    padding: 16px;
    font-size: 14px;
  }

  @media (min-width: 769px) {
    padding: 24px;
    font-size: 16px;
  }
`;
```

---

## 10. 환경변수

### 10.1 필수 환경변수
```env
# .env.local
NEXT_PUBLIC_SUPABASE_URL=<Supabase Project URL>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<Supabase Anon Key>
SUPABASE_SERVICE_ROLE_KEY=<Service Role Key> # 서버 전용
```

---

## 11. 배포 전략

### 11.1 Vercel 배포
```bash
# 1. GitHub 연동
# 2. Vercel 프로젝트 생성
# 3. 환경변수 설정
# 4. 자동 배포 (main 브랜치 푸시 시)
```

### 11.2 데이터베이스 마이그레이션
```bash
# Drizzle Kit 사용
npm run db:generate   # 마이그레이션 파일 생성
npm run db:migrate    # Supabase에 적용
npm run db:seed       # 기본 카테고리 데이터 삽입
```

---

## 12. 테스트 전략

### 12.1 단위 테스트
- 유틸리티 함수 (텍스트 파싱 등)
- React 컴포넌트 (Jest + React Testing Library)

### 12.2 통합 테스트
- API Routes (Supabase 연동)
- 인증 플로우

### 12.3 E2E 테스트
- Playwright (거래 등록 → 대시보드 확인)

---

## 13. 성능 최적화

### 13.1 이미지 최적화
```typescript
// next/image 사용
import Image from 'next/image';

<Image
  src={imageUrl}
  alt="Receipt"
  width={400}
  height={600}
  loading="lazy"
/>
```

### 13.2 데이터 캐싱
```typescript
// React Query 또는 SWR 사용 (선택적)
import useSWR from 'swr';

function useTransactions(month: number, year: number) {
  const { data, error } = useSWR(
    `/api/transactions?month=${month}&year=${year}`,
    fetcher,
    { revalidateOnFocus: false }
  );
  return { data, error };
}
```

---

## 14. 보안 고려사항

### 14.1 XSS 방지
- React의 기본 이스케이핑 활용
- dangerouslySetInnerHTML 사용 금지

### 14.2 CSRF 방지
- Supabase Auth 토큰 자동 관리

### 14.3 이미지 업로드 검증
```typescript
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

function validateImage(file: File) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Invalid file type');
  }
  if (file.size > MAX_SIZE) {
    throw new Error('File too large');
  }
}
```

---

**문서 버전**: 1.0
**작성일**: 2025-10-03
**상태**: Draft
