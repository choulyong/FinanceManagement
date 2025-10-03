# PLAN - 가계부 앱 구현 계획

---

## 📋 프로젝트 개요

**목표**: 간단한 개인 가계부 관리 웹 애플리케이션 개발
**기간**: 약 5주 (단계별)
**범위**: 작은 규모, 기능 확장 금지

**핵심 문서**:
- ✅ PRD.md - 제품 요구사항 명세서
- ✅ LLD.md - 저수준 설계 문서
- ✅ PLAN.md - 구현 계획 및 로드맵 (현재 문서)

---

## 🎯 전체 로드맵

```
Phase 1: 프로젝트 초기 설정 (1주)
  └─ Next.js 프로젝트 구조, Supabase 연동, 인증

Phase 2: 거래 관리 기능 (2주)
  └─ 거래 등록 (3가지 방법), 조회, 수정, 삭제

Phase 3: 대시보드 및 목표 설정 (1주)
  └─ 월간 현황, 목표 관리

Phase 4: 테스트 및 배포 (1주)
  └─ 버그 수정, 최적화, Vercel 배포
```

---

## Phase 1: 프로젝트 초기 설정 (1주)

### 1.1 개발 환경 설정
- [x] Next.js 14 프로젝트 생성 (TypeScript)
- [x] 필수 패키지 설치
  - [x] `@supabase/supabase-js`, `@supabase/auth-helpers-nextjs`
  - [x] `drizzle-orm`, `drizzle-kit`
  - [x] `@radix-ui/*`, `tailwindcss` (Emotion 대신 Tailwind CSS 사용)
  - [x] `react-hook-form`, `zod`
- [x] 프로젝트 폴더 구조 생성
  ```
  /app
  /components
  /lib
  /styles
  /drizzle (schema, migrations)
  /public
  ```
- [x] Tailwind CSS 설정 (tailwind.config.ts, postcss.config.js)
- [x] TypeScript 설정 (tsconfig.json)
- [x] Next.js 설정 (next.config.js)
- [x] 빌드 테스트 성공

### 1.2 Supabase 프로젝트 설정
- [x] Supabase 프로젝트 확인 (기존 프로젝트 사용: xhzqhvjkkfpeavdphoit)
- [x] 환경변수 설정 (`.env.local`)
  - [x] `NEXT_PUBLIC_SUPABASE_URL`
  - [x] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - [x] `DATABASE_URL` (Drizzle 연결용)
  - [ ] `SUPABASE_SERVICE_ROLE_KEY` (수동 입력 필요)
- [x] Supabase 클라이언트 라이브러리 작성
  - [x] `lib/supabase/client.ts` (브라우저용)
  - [x] `lib/supabase/server.ts` (서버용)
  - [x] `middleware.ts` (인증 미들웨어)
- [x] Supabase Storage 버킷 생성 가이드 작성 (`STORAGE_SETUP.md`)
  - [ ] Supabase Dashboard에서 `receipts` 버킷 수동 생성 필요
  - [ ] RLS 정책 적용 필요 (가이드 참조)
- [x] 패키지 업데이트 (@supabase/ssr 사용)
- [x] 빌드 테스트 성공

### 1.3 데이터베이스 스키마 생성
- [x] Drizzle ORM 설정 (`drizzle.config.ts`)
- [x] 스키마 정의 (`drizzle/schema.ts`)
  - [x] `categories` 테이블
  - [x] `transactions` 테이블
  - [x] `monthly_goals` 테이블
- [x] 마이그레이션 파일 생성 (`npm run db:generate`)
- [x] Supabase에 마이그레이션 적용 (MCP execute_sql 사용)
- [x] Seed 데이터 삽입 (기본 카테고리 9개)
- [x] Drizzle DB 클라이언트 설정 (`lib/supabase/db.ts`)
- [x] POST /api/transactions API 작성
- [x] /app/add 페이지 거래 입력 폼 구성
- [x] GPT 텍스트 파서 유틸리티 작성 (`lib/ai/transactionParser.ts`)
- [x] OpenAI API 클라이언트 설정 (`lib/ai/openaiClient.ts`)
- [x] 빌드 테스트 성공

### 1.4 인증 시스템 구현
- [x] Supabase Auth 클라이언트 설정 (이미 `lib/supabase/client.ts`, `server.ts`에 완료)
- [x] 회원가입 페이지 (`/app/auth/signup`)
- [x] 로그인 페이지 (`/app/auth/login`)
- [x] 미들웨어 설정 (`middleware.ts`) - Protected routes 인증 체크
- [x] 로그아웃 기능 (POST `/api/auth/logout`)
- [x] 대시보드 페이지 (`/app/dashboard`) - 인증 후 랜딩 페이지
- [x] Header 컴포넌트 (`components/Header.tsx`) - 네비게이션 및 사용자 정보
- [x] 빌드 테스트 성공

### 1.5 공통 UI 컴포넌트
- [x] 레이아웃 컴포넌트
  - [x] `Header.tsx` (네비게이션, 로그아웃)
- [ ] Radix UI 래퍼 컴포넌트 (Phase 2에서 필요 시 추가)
  - [ ] `Button.tsx`
  - [ ] `Input.tsx`
  - [ ] `Card.tsx`
  - [ ] `Dialog.tsx`
  - [ ] `Select.tsx`

### 1.6 Phase 1 완료 체크
- [x] 로그인/회원가입 동작 확인
- [x] 데이터베이스 연결 확인
- [x] 기본 UI 컴포넌트 렌더링 확인
- [ ] **GitHub 커밋 및 푸시**

---

## Phase 2: 거래 관리 기능 (2주)

### 2.1 거래 등록 - 직접 입력
- [ ] `/app/add` 페이지 생성
- [ ] `TransactionForm.tsx` 컴포넌트
  - [ ] 금액, 카테고리, 날짜, 메모 입력 필드
  - [ ] React Hook Form + Zod 유효성 검사
- [ ] API Route: `POST /api/transactions`
  - [ ] Supabase에 거래 데이터 삽입
  - [ ] RLS 정책 적용 확인
- [ ] 성공 시 대시보드로 리다이렉트

### 2.2 거래 등록 - 영수증 이미지
- [ ] 이미지 업로드 UI (파일 선택 버튼)
- [ ] 이미지 미리보기
- [ ] API Route: `POST /api/upload/receipt`
  - [ ] Supabase Storage에 이미지 업로드
  - [ ] Public URL 반환
- [ ] `imageUrl` 필드에 URL 저장
- [ ] 이미지 크기/타입 검증 (5MB, jpg/png/webp)

### 2.3 거래 등록 - 텍스트 파싱
- [ ] 텍스트 입력 필드 (textarea)
- [ ] API Route: `POST /api/parse-text`
  - [ ] 정규식으로 금액 추출 (`/[\d,]+원/g`)
  - [ ] 정규식으로 날짜 추출
  - [ ] 파싱 결과 JSON 반환
- [ ] 파싱된 데이터를 폼에 자동 채우기
- [ ] 사용자 확인 후 저장

### 2.4 거래 내역 조회
- [ ] `/app/transactions` 페이지 생성
- [ ] API Route: `GET /api/transactions?month=3&year=2025`
  - [ ] 월별 거래 조회
  - [ ] 카테고리 정보 포함 (JOIN)
- [ ] `TransactionItem.tsx` 컴포넌트
  - [ ] 금액, 카테고리, 날짜, 메모 표시
  - [ ] 이미지 썸네일 (있을 경우)
- [ ] 필터링 UI (월 선택)

### 2.5 거래 상세/수정/삭제
- [ ] `/app/transactions/[id]` 페이지
- [ ] API Route: `GET /api/transactions/:id`
- [ ] API Route: `PATCH /api/transactions/:id` (수정)
- [ ] API Route: `DELETE /api/transactions/:id` (삭제)
- [ ] 수정 폼 (기존 데이터 표시)
- [ ] 삭제 확인 다이얼로그

### 2.6 Phase 2 완료 체크
- [ ] 3가지 방법으로 거래 등록 가능
- [ ] 거래 목록 조회/수정/삭제 동작 확인
- [ ] 이미지 업로드 및 표시 확인
- [ ] 텍스트 파싱 정확도 테스트
- [ ] **GitHub 커밋 및 푸시**

---

## Phase 3: 대시보드 및 목표 설정 (1주)

### 3.1 월간 대시보드
- [ ] `/app/dashboard` 페이지 생성
- [ ] API Route: `GET /api/dashboard/summary?month=3&year=2025`
  - [ ] 총 소득 합계
  - [ ] 총 지출 합계
  - [ ] 잔액 (소득 - 지출)
  - [ ] 카테고리별 지출 합계
- [ ] `SummaryCard.tsx` 컴포넌트
  - [ ] 소득/지출/잔액 카드
- [ ] `CategoryBreakdown.tsx` 컴포넌트
  - [ ] 카테고리별 지출 목록
- [ ] `RecentTransactions.tsx` 컴포넌트
  - [ ] 최근 5개 거래 표시

### 3.2 목표 설정
- [ ] `/app/goals` 페이지 생성
- [ ] `GoalForm.tsx` 컴포넌트
  - [ ] 월, 연도, 목표 금액, 카테고리 선택
- [ ] API Route: `POST /api/goals`
- [ ] API Route: `GET /api/goals?month=3&year=2025`
- [ ] API Route: `PATCH /api/goals/:id`
- [ ] API Route: `DELETE /api/goals/:id`

### 3.3 목표 진행률 표시
- [ ] `GoalProgress.tsx` 컴포넌트
  - [ ] 목표 대비 실제 지출 퍼센트 바
  - [ ] 남은 금액 표시
- [ ] 대시보드에 목표 진행률 통합
- [ ] 목표 초과 시 경고 색상 표시

### 3.4 Phase 3 완료 체크
- [ ] 대시보드에서 월간 요약 확인
- [ ] 목표 설정/수정/삭제 동작 확인
- [ ] 목표 진행률 정확도 확인
- [ ] **GitHub 커밋 및 푸시**

---

## Phase 4: 테스트 및 배포 (1주)

### 4.1 테스트
- [ ] 단위 테스트
  - [ ] 텍스트 파싱 함수
  - [ ] 날짜/금액 유틸리티
- [ ] 통합 테스트
  - [ ] API Routes (Supabase 연동)
- [ ] E2E 테스트 (선택적)
  - [ ] Playwright: 거래 등록 → 대시보드 확인

### 4.2 UI/UX 개선
- [ ] 모바일 반응형 확인
- [ ] 로딩 상태 표시 (스피너)
- [ ] 에러 메시지 표시
- [ ] 성공 토스트 알림

### 4.3 성능 최적화
- [ ] 이미지 최적화 (`next/image`)
- [ ] API 응답 캐싱 (SWR 또는 React Query)
- [ ] 불필요한 리렌더링 방지 (`useMemo`, `useCallback`)

### 4.4 보안 점검
- [ ] RLS 정책 재확인
- [ ] 환경변수 안전하게 관리
- [ ] XSS/CSRF 방지 확인
- [ ] 이미지 업로드 검증

### 4.5 배포
- [ ] Vercel 프로젝트 생성
- [ ] GitHub 연동
- [ ] 환경변수 설정 (Vercel)
- [ ] 프로덕션 빌드 확인 (`npm run build`)
- [ ] 배포 및 동작 확인

### 4.6 문서화
- [ ] README.md 작성
  - [ ] 프로젝트 소개
  - [ ] 설치 방법
  - [ ] 환경변수 설정 가이드
  - [ ] 개발 서버 실행 방법
- [ ] PRD/LLD/PLAN 최종 업데이트

### 4.7 Phase 4 완료 체크
- [ ] 모든 기능 동작 확인
- [ ] 프로덕션 배포 성공
- [ ] 문서화 완료
- [ ] **GitHub 최종 커밋 및 푸시**

---

## 📊 진행 상황 추적

### 전체 진행률
- [x] Phase 1: 프로젝트 초기 설정 (5/6 완료) - **1.1, 1.2, 1.3, 1.4, 1.5 완료**
  - ✅ 1.1 개발 환경 설정
  - ✅ 1.2 Supabase 프로젝트 설정 (Storage 버킷은 수동 생성 필요)
  - ✅ 1.3 데이터베이스 스키마 생성 (Drizzle ORM, 마이그레이션, API, 폼, GPT 파서)
  - ✅ 1.4 인증 시스템 구현 (회원가입, 로그인, 로그아웃, 미들웨어)
  - ✅ 1.5 공통 UI 컴포넌트 (Header)
  - [ ] 1.6 Phase 1 완료 체크 (GitHub 커밋만 남음)
- [ ] Phase 2: 거래 관리 기능 (0/6 완료)
- [ ] Phase 3: 대시보드 및 목표 설정 (0/4 완료)
- [ ] Phase 4: 테스트 및 배포 (0/7 완료)

**총 진행률**: 21.7% (5/23 단계 완료)

---

## 🔄 변경 이력

| 날짜 | 버전 | 변경 내용 |
|------|------|-----------|
| 2025-10-03 | 1.0 | 초기 계획 수립 |
| 2025-10-03 | 1.1 | Phase 1.1 완료 - Next.js 14 + Tailwind CSS 설정 (Emotion 대신 Tailwind CSS 선택) |
| 2025-10-03 | 1.2 | Phase 1.2 완료 - Supabase 프로젝트 연동 및 클라이언트 라이브러리 작성 (@supabase/ssr 사용) |
| 2025-10-04 | 1.3 | Phase 1.3 완료 - DB 스키마 생성, 마이그레이션 적용, POST /api/transactions API, /app/add 폼, GPT 텍스트 파서 구현 |
| 2025-10-04 | 1.4 | Phase 1.4, 1.5 완료 - 인증 시스템 (회원가입, 로그인, 로그아웃, 미들웨어), Header 컴포넌트, 대시보드 페이지 구현 |

---

## 📝 참고 사항

- 각 Phase 완료 시 반드시 GitHub에 커밋 및 푸시
- 작업 진행 시 이 문서의 체크박스를 업데이트
- 범위 확장 금지 - PRD에 명시된 기능만 구현
- 문제 발생 시 LLD 문서 참조

---

**다음 작업**: Phase 1.1 (개발 환경 설정)부터 시작
