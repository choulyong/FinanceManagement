# Supabase Storage 설정 가이드

## 📦 Storage 버킷 생성

Phase 1.2에서 필요한 Storage 버킷을 생성합니다.

### 1. Supabase Dashboard 접속

1. [Supabase Dashboard](https://supabase.com/dashboard) 접속
2. 프로젝트 선택: **choulyong's Project** (`xhzqhvjkkfpeavdphoit`)

### 2. Storage 버킷 생성

1. 좌측 메뉴에서 **Storage** 클릭
2. **New Bucket** 버튼 클릭
3. 다음 정보 입력:
   - **Name**: `receipts`
   - **Public bucket**: **체크 해제** (Private)
   - **File size limit**: `5MB`
   - **Allowed MIME types**: `image/jpeg, image/png, image/webp`

### 3. RLS (Row Level Security) 정책 설정

버킷 생성 후 RLS 정책을 설정합니다:

```sql
-- receipts 버킷에 대한 RLS 정책

-- 1. 인증된 사용자만 자신의 파일 업로드 가능
CREATE POLICY "Users can upload own receipts"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'receipts' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- 2. 인증된 사용자만 자신의 파일 조회 가능
CREATE POLICY "Users can view own receipts"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'receipts' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- 3. 인증된 사용자만 자신의 파일 삭제 가능
CREATE POLICY "Users can delete own receipts"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'receipts' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

### 4. 정책 적용 방법

1. Supabase Dashboard > **SQL Editor** 탭
2. 위 SQL 쿼리 복사 붙여넣기
3. **Run** 버튼 클릭

### 5. 파일 업로드 경로 규칙

파일은 다음 경로에 저장됩니다:
```
receipts/
  └── {user_id}/
      └── {timestamp}_{filename}
```

예시:
```
receipts/550e8400-e29b-41d4-a716-446655440000/1709472000000_receipt.jpg
```

### 6. 확인

1. Storage > **receipts** 버킷 선택
2. **Policies** 탭에서 3개의 정책 확인
3. 정책 상태: **Enabled**

---

**완료 후**: Phase 1.2 체크리스트에서 "Storage 버킷 생성" 항목 체크 ✅
