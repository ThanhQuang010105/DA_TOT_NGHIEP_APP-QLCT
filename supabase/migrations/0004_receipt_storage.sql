-- Supabase migration 0004: Private Storage bucket `receipts` để lưu ảnh hóa đơn/chuyển khoản đối chiếu.
-- Cô lập tuyệt đối theo từng tài khoản: đường dẫn chuẩn `{user_id}/{transaction_id}.jpg` + RLS trên `storage.objects`.
-- Target project: xotvsoaarzmwenmkrnje (PostgreSQL 17.12)

-- 1. Tạo hoặc cập nhật private bucket `receipts` (tối đa 5 MB/ảnh, chỉ nhận JPEG/PNG/WebP)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'receipts',
  'receipts',
  false,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. RLS policy trên `storage.buckets` cho phép người dùng đã đăng nhập nhận diện bucket `receipts`
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'buckets' AND policyname = 'receipts_bucket_select'
  ) THEN
    CREATE POLICY receipts_bucket_select ON storage.buckets
      FOR SELECT TO authenticated
      USING (id = 'receipts');
  END IF;
END $$;

-- 3. RLS policies trên `storage.objects`: chỉ chủ sở hữu thư mục `{auth.uid()}/...` được đọc/ghi/cập nhật/xóa
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'receipts_owner_select'
  ) THEN
    CREATE POLICY receipts_owner_select ON storage.objects
      FOR SELECT TO authenticated
      USING (
        bucket_id = 'receipts'
        AND (storage.foldername(name))[1] = (select auth.uid())::text
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'receipts_owner_insert'
  ) THEN
    CREATE POLICY receipts_owner_insert ON storage.objects
      FOR INSERT TO authenticated
      WITH CHECK (
        bucket_id = 'receipts'
        AND (storage.foldername(name))[1] = (select auth.uid())::text
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'receipts_owner_update'
  ) THEN
    CREATE POLICY receipts_owner_update ON storage.objects
      FOR UPDATE TO authenticated
      USING (
        bucket_id = 'receipts'
        AND (storage.foldername(name))[1] = (select auth.uid())::text
      )
      WITH CHECK (
        bucket_id = 'receipts'
        AND (storage.foldername(name))[1] = (select auth.uid())::text
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'receipts_owner_delete'
  ) THEN
    CREATE POLICY receipts_owner_delete ON storage.objects
      FOR DELETE TO authenticated
      USING (
        bucket_id = 'receipts'
        AND (storage.foldername(name))[1] = (select auth.uid())::text
      );
  END IF;
END $$;
