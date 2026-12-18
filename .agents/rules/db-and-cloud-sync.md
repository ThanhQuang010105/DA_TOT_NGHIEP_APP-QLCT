---
trigger: model_decision
description: >-
  Nạp khi thêm hoặc sửa schema SQLite, migration Supabase, RLS, Trigger LWW, Auth, Realtime, Tombstones hoặc engine đồng bộ trong apps/mobile/src/infra/ và supabase/migrations/.
---

# Quy chuẩn DB & Đồng bộ Cloud (Offline-First + Supabase)

Khi có thay đổi cấu trúc bảng, xóa dữ liệu hoặc cơ chế sync, agent ở mọi máy phải làm đủ cả 2 đầu SQLite + Supabase:

1. **SQLite cục bộ (`apps/mobile/src/infra/migrations/`):**
   - Không sửa các migration đã phát hành (`0001_init.ts`, `0002_auth_sync.ts`); luôn tạo file migration tăng phiên bản mới (`000x_*.ts`), đăng ký trong `migrations/index.ts` và cập nhật `migrate.test.ts`.
   - Mọi bảng dữ liệu người dùng phải có `user_id TEXT`, `synced_at TEXT`, `dirty INTEGER NOT NULL DEFAULT 1`, `updated_at TEXT NOT NULL`, kèm trigger `AFTER UPDATE` tự bật `dirty = 1` và `sync_tombstones` nếu bảng cho phép xóa cứng.
2. **Supabase PostgreSQL (`supabase/migrations/` & `supabase_mcp`):**
   - Khóa chính tổng hợp `(user_id, ...)` với `user_id uuid NOT NULL DEFAULT auth.uid()`.
   - Bắt buộc bật RLS (`ENABLE ROW LEVEL SECURITY`) và policy `USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id)`.
   - Thêm cột `server_updated_at timestamptz NOT NULL DEFAULT clock_timestamp()`, index `(user_id, server_updated_at)`, trigger `BEFORE INSERT OR UPDATE` (`trg_sync_lww_guard`) để chặn bản cũ hơn đè bản mới hơn, `REPLICA IDENTITY FULL` và thêm bảng vào publication `supabase_realtime`.
3. **Engine Sync, Auth & Realtime (`apps/mobile/src/infra/`):**
   - Cập nhật `SYNC_TABLES_TOPOLOGICAL` / `TABLE_SPECS` (và `TOMBSTONE_TABLES_REVERSE` + `public.sync_tombstones` nếu xóa cứng) trong `apps/mobile/src/infra/sync.ts`.
   - Con trỏ kéo dữ liệu `LAST_SERVER_CURSOR_KEY` chỉ dùng thời gian phía server (`server_updated_at` / `get_server_sync_cursor`), **không** lấy đồng hồ thiết bị.
   - Đồng bộ danh sách bảng trong `REALTIME_SYNC_TABLES` (`realtimeSync.ts`), danh sách xóa sạch cục bộ khi đăng xuất (`auth.ts`), và `clearLocalUserData()` phải xóa sạch `last_server_cursor` + `sync_tombstones`.
   - **Cấm tuyệt đối** tạo seed/mock mẫu mặc định gán cứng trên FE.
4. **Kiểm chứng bắt buộc:** chạy `npm run check` và `npm run verify:sync` (khi có kết nối Supabase).
