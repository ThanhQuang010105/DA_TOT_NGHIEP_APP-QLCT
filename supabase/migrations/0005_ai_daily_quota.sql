-- Supabase migration 0005: Bảng hạn mức gọi AI theo ngày (`ai_daily_usage`) và RPC nguyên tử
-- `consume_ai_daily_quota(p_limit)` để thực thi giới hạn 100 lượt/người dùng/ngày (UTC+7)
-- cho Edge Function `parse-text-transaction` mà không lưu nội dung tin nhắn người dùng.
-- Target project: xotvsoaarzmwenmkrnje (PostgreSQL 17.12)

-- 1. Bảng lưu bộ đếm lượt gọi AI theo (user_id, usage_date) - không chứa nội dung văn bản
CREATE TABLE IF NOT EXISTS public.ai_daily_usage (
  user_id uuid NOT NULL,
  usage_date date NOT NULL,
  call_count integer NOT NULL DEFAULT 0 CHECK (call_count >= 0),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (user_id, usage_date)
);

-- 2. Bật RLS và thu hồi quyền truy cập trực tiếp từ client (mọi cập nhật đi qua RPC nguyên tử)
ALTER TABLE public.ai_daily_usage ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.ai_daily_usage FROM PUBLIC;
REVOKE ALL ON TABLE public.ai_daily_usage FROM anon, authenticated;

-- 3. RPC nguyên tử kiểm tra và tăng bộ đếm theo ngày địa phương UTC+7 (Asia/Ho_Chi_Minh)
CREATE OR REPLACE FUNCTION public.consume_ai_daily_quota(p_limit integer DEFAULT 100)
RETURNS TABLE(allowed boolean, current_count integer, remaining integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_limit integer := GREATEST(1, COALESCE(p_limit, 100));
  v_today date := (timezone('Asia/Ho_Chi_Minh', clock_timestamp()))::date;
  v_count integer;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'UNAUTHORIZED' USING ERRCODE = '28000';
  END IF;

  INSERT INTO public.ai_daily_usage (user_id, usage_date, call_count, updated_at)
  VALUES (v_uid, v_today, 1, clock_timestamp())
  ON CONFLICT (user_id, usage_date) DO UPDATE
    SET call_count = public.ai_daily_usage.call_count + 1,
        updated_at = clock_timestamp()
    WHERE public.ai_daily_usage.call_count < v_limit
  RETURNING public.ai_daily_usage.call_count INTO v_count;

  IF FOUND THEN
    RETURN QUERY SELECT true, v_count, GREATEST(0, v_limit - v_count);
    RETURN;
  END IF;

  SELECT u.call_count
  INTO v_count
  FROM public.ai_daily_usage u
  WHERE u.user_id = v_uid
    AND u.usage_date = v_today;

  RETURN QUERY SELECT false, COALESCE(v_count, v_limit), 0;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_ai_daily_quota(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consume_ai_daily_quota(integer) TO authenticated;
