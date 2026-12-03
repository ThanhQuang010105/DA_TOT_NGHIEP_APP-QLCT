# CLAUDE.md — Ngữ cảnh cho Claude Code (`specs-pha1-5`)

> **Quy tắc chung của toàn team nằm tại [`../AGENTS.md`](../AGENTS.md).** File này chỉ tóm tắt ngữ cảnh dành riêng cho Claude Code khi mở trực tiếp thư mục `specs-pha1-5/`; nếu có khác biệt về phong cách hay quy trình làm việc, **làm theo `../AGENTS.md`**, còn chi tiết nghiệp vụ đối chiếu `docs/specs/`.

---

## 1. Tổng quan & Thực trạng hiện tại

- **Đề tài:** Ứng dụng Quản lý Tài chính Cá nhân Thông minh, Tích hợp Trợ lý AI Phân tích Chi tiêu (Đồ án tốt nghiệp Hệ thống thông tin — Applied AI).
- **Nền tảng:** React Native + Expo + Expo Router + TypeScript (`strict: true`), chạy trên **Android / iOS / Web**.
- **Lưu trữ & Đồng bộ:** **Offline-First** trên SQLite cục bộ (`app.db` qua `expo-sqlite`) đồng bộ 2 chiều với **Supabase** (Auth Email/Google OAuth bắt buộc, RLS theo `user_id`, trigger `server_updated_at` + LWW, `sync_tombstones` trên Cloud, Realtime trên 11 bảng, tự đồng bộ tức thì `0ms`, khi ra nền và khi có mạng lại). Không còn dữ liệu mẫu/seed cứng ở FE.
- **Kiến trúc:** Modular Monolith + N-Layer (`app/` ➔ `config/` ➔ `modules/*` (`ui` ➔ `logic` ➔ `data`) ➔ `infra/` + `core/` + `shared/`), kiểm soát bằng `npm run check:boundaries`.

## 2. Tuần tự làm việc & Kiểm chuẩn (đồng bộ với `../AGENTS.md`)

1. **Thêm tính năng mới:** rà `docs/specs/` ➔ DB SQLite + Supabase migration (nếu có bảng/cột mới) ➔ `types.ts` ➔ `core/` + `core/i18n/vi.ts` ➔ `data/` (`*Repo.ts`) ➔ `logic/` (`validate*.ts`, `*Service.ts`) ➔ `index.ts` ➔ `src/config/composition.ts` ➔ `ui/` (1 màn hình/component mới = 1 file `PascalCase`, gọi `notifyDataChanged()` sau mutation) + `ui/index.ts` ➔ `app/` ➔ test.
2. **Sửa code / fix bug:** truy từ `app/` xuống `ui/` ➔ `logic/` ➔ `data/` ➔ `infra/sync` / DB, sửa đúng tầng, giữ quy tắc `R1`–`R8`, `T1`, `REQ-TST-05`.
3. **Phạm vi:** 7 tính năng cơ bản (`F01`–`F07`) trong `docs/specs/features/`. Chỉ cài thêm gói `npm` mới hoặc mở rộng/đổi 7 tính năng cốt lõi khi người dùng yêu cầu/xác nhận rõ; các phần AI (`RQ1`–`RQ4`), chat/giọng nói, OCR làm theo đúng yêu cầu từng đợt.
4. **Kiểm tra trước khi báo xong:** chạy `npm run check` (`tsc --noEmit` + `check:boundaries` + `node:test`) luôn xanh; chạy thêm `npx tsx scripts/verify-supabase-sync.ts` và/hoặc `npx expo export --platform android` khi chạm sync, schema DB hoặc `app/` router.

## 3. Khung nghiên cứu AI (cho các tính năng nâng cao `RQ1`–`RQ4`)

| RQ | Nội dung | Cách làm |
|---|---|---|
| RQ1 Spending Analysis | Phát hiện mẫu chi tiêu từ lịch sử | Thống kê mô tả (`SUM` / `GROUP BY`) |
| RQ2 Change Attribution | Chi tiêu đổi do đâu | Phân rã biến thiên theo hạng mục / số lượng / giá trị trung bình |
| RQ3 Anomaly Detection | Giao dịch bất thường | MAD + EWMA theo từng hạng mục; Isolation Forest / LOF chỉ khi được yêu cầu |
| RQ4 Explainability | Giải thích ngôn ngữ tự nhiên | Gọi LLM **chỉ để diễn giải số đã tính sẵn** (grounding), không để LLM tự tính |

Thứ tự phụ thuộc: `RQ1` ➔ `RQ2` ➔ `RQ3` ➔ `RQ4`. Nhập liệu chat/giọng nói luôn có bước người dùng xác nhận trước khi lưu; bộ dữ liệu kiểm thử luôn có cột nhãn (ground truth).
