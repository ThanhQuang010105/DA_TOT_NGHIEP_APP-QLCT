# Ứng dụng Quản lý Tài chính Cá nhân (QLCT Monorepo)

Ứng dụng quản lý tài chính cá nhân xây dựng theo kiến trúc **Offline-First + Supabase Cloud**:
- **Client di động (`apps/mobile/`)**: React Native + Expo (SDK 58) + Expo Router + TypeScript (`strict: true`) + SQLite cục bộ (`expo-sqlite`).
- **Hạ tầng Cloud & Backend (`supabase/`)**: Supabase Auth (Email/Password & Google OAuth), PostgreSQL + Row-Level Security (`user_id`), đồng bộ 2 chiều qua `server_updated_at` & `sync_tombstones`, Supabase Realtime, và không gian cho Supabase Edge Functions.

---

## 1. Cấu trúc Monorepo

```text
.
├── apps/
│   └── mobile/                 # Ứng dụng Expo Mobile (Modular Monolith + N-Layer)
│       ├── app/                # Route màn hình mỏng (Expo Router)
│       ├── src/
│       │   ├── core/           # Hàm thuần nghiệp vụ (Vnd, IsoDate, kỳ ngân sách, i18n tiếng Việt)
│       │   ├── shared/         # Design tokens (Emerald + Slate), UI Kit dùng chung, hooks, dataEvents
│       │   ├── infra/          # SQLite cục bộ, migrations thiết bị (0001..0002), Supabase Auth/Sync/Realtime
│       │   ├── modules/        # 6 module nghiệp vụ: wallets, transactions, budgets, goals, recurring, reports
│       │   ├── config/         # Composition Root duy nhất, ServicesContext, bootstrap, catchUp
│       │   └── test-support/   # In-memory SQLite (node:sqlite) & fakes cho kiểm thử
│       ├── scripts/            # Kiểm tra ranh giới kiến trúc (boundaries), UI tokens & verify-supabase-sync
│       └── .env.example        # Mẫu cấu hình biến môi trường Supabase cho Expo client
├── supabase/
│   ├── migrations/             # Migration PostgreSQL trên Supabase Cloud (0001..0003)
│   └── functions/              # Nơi đặt Supabase Edge Functions (AI / OCR / Webhook mở rộng)
├── docs/
│   ├── guides/                 # Hướng dẫn cài đặt, chạy dự án & danh sách kiểm thử
│   ├── specs/                  # Bộ đặc tả nghiệp vụ & kiến trúc hệ thống (00..50, features/F01..F07, GUI.md)
│   └── reports/                # Tài liệu báo cáo đồ án & đặc tả Use Case (.docx, .md)
├── openspec/                   # Quản lý thay đổi theo quy trình OpenSpec CLI (specs & changes)
├── .agents/                    # Quy chuẩn (rules) & kỹ năng (skills) cho AI Coding Agent (Antigravity)
├── AGENTS.md                   # Quy chuẩn kiến trúc, phong cách & tuần tự code bắt buộc của nhóm
└── package.json                # Script điều phối nhanh từ thư mục gốc sang apps/mobile
```

> **Phân vai tài liệu đặc tả:**
> - [`docs/specs/`](docs/specs/00-overview.md) lưu bộ đặc tả hệ thống đầy đủ (`00`–`50`, `F01`–`F07`, `GUI.md`, công cụ truy vết `trace.py`).
> - [`openspec/`](openspec/config.yaml) phục vụ quy trình đề xuất, rà soát và lưu trữ thay đổi (`openspec/changes/`) của OpenSpec CLI.

---

## 2. Bắt đầu nhanh (Quick Start)

1. **Cài đặt thư viện cho ứng dụng di động:**
   ```bash
   npm --prefix apps/mobile install
   ```
   *(Giữ nguyên tệp [`apps/mobile/.npmrc`](apps/mobile/.npmrc) với `legacy-peer-deps=true`.)*

2. **Cấu hình biến môi trường Supabase:**
   Sao chép [`apps/mobile/.env.example`](apps/mobile/.env.example) thành `apps/mobile/.env` và điền khóa dự án Supabase:
   ```bash
   cp apps/mobile/.env.example apps/mobile/.env
   ```

3. **Chạy cổng kiểm tra chất lượng toàn diện (TypeScript + Boundaries + UI Tokens + Tests):**
   ```bash
   npm run check
   ```

4. **Khởi động Metro Bundler (Expo Go / Android Emulator):**
   ```bash
   npm run start
   # hoặc mở thẳng trên máy ảo / thiết bị Android cắm cáp:
   npm run android
   ```

Xem hướng dẫn chi tiết từng bước, cách xử lý lỗi thường gặp và danh sách kiểm thử nghiệm thu tại **[`docs/guides/getting-started.md`](docs/guides/getting-started.md)**.

---

## 3. Các lệnh Workspace thường dùng (chạy từ thư mục gốc)

| Lệnh | Mô tả |
|---|---|
| `npm run check` | Chạy trọn bộ `typecheck` + `check:boundaries` + `check:ui-tokens` + toàn bộ `node:test` |
| `npm run typecheck` | Kiểm tra kiểu TypeScript (`tsc --noEmit`) |
| `npm run check:boundaries` | Kiểm tra luật biên kiến trúc (`R1`–`R8`, `T1`, `REQ-TST-05`) |
| `npm run check:ui-tokens` | Kiểm tra quy chuẩn token giao diện UI |
| `npm test` | Chạy bộ unit test & SQLite integration test trong `apps/mobile/` |
| `npm run verify:sync` | Kiểm chứng đồng bộ 2 chiều với Supabase thật (cần `apps/mobile/.env`) |
| `npm run start` | Khởi động Expo Metro Bundler cho `apps/mobile` |
| `npm run android` | Mở ứng dụng trên Android Emulator hoặc thiết bị Android kết nối ADB |

---

## 4. Tài liệu tham chiếu

- **Hướng dẫn cài đặt & kiểm thử:** [`docs/guides/getting-started.md`](docs/guides/getting-started.md)
- **Quy chuẩn kiến trúc & code nhóm:** [`AGENTS.md`](AGENTS.md)
- **Tổng quan kiến trúc & mô hình dữ liệu:** [`docs/specs/00-overview.md`](docs/specs/00-overview.md), [`docs/specs/01-data-model.md`](docs/specs/01-data-model.md)
- **Đặc tả chi tiết 7 tính năng cốt lõi (`F01`–`F07`):** [`docs/specs/features/`](docs/specs/features/F01-manual-transaction.md)
- **Migration Cloud Supabase:** [`supabase/migrations/`](supabase/migrations/0001_init_sync_schema.sql)
