# CLAUDE.md — Ngữ cảnh & Quy tắc Chung (`specs-pha1-5`)

> **Quy tắc kiến trúc & phong cách toàn nhóm nằm tại [`../AGENTS.md`](../AGENTS.md).** File này cung cấp ngữ cảnh luôn bật (always-on) khi mở trực tiếp `specs-pha1-5/`; nếu có khác biệt, **ưu tiên tuân thủ `../AGENTS.md`** và đối chiếu đặc tả chi tiết tại `docs/specs/`.
> **Thiết lập máy mới (Multi-tool Sync):** Thành viên mới clone repo bắt buộc chạy `npm run sync:agents` bên trong `specs-pha1-5/` để tự động tạo liên kết `.agent/` (Antigravity) và `.claude/` (Claude Code) trỏ về nguồn chuẩn `.agents/skills/` và `CLAUDE.md`. Không chỉnh sửa trực tiếp trong `.agent/` hay `.claude/`.

---

## 1. Tổng quan & Thực trạng hiện tại

- **Đề tài:** Ứng dụng Quản lý Tài chính Cá nhân Thông minh, Tích hợp Trợ lý AI Phân tích Chi tiêu (Đồ án tốt nghiệp Hệ thống thông tin — Applied AI).
- **Nền tảng:** React Native + Expo + Expo Router + TypeScript (`strict: true`), chạy trên **Android / iOS / Web**.
- **Lưu trữ & Đồng bộ:** **Offline-First** trên SQLite cục bộ (`app.db` qua `expo-sqlite`) đồng bộ 2 chiều với **Supabase** (Auth Email/Google OAuth bắt buộc, RLS theo `user_id`, trigger `server_updated_at` + LWW, `sync_tombstones` trên Cloud, Realtime trên 11 bảng, tự đồng bộ tức thì `0ms`, khi ra nền và khi có mạng lại). Không còn dữ liệu mẫu/seed cứng ở FE.
- **Kiến trúc:** Modular Monolith + N-Layer (`app/` ➔ `config/` ➔ `modules/*` (`ui` ➔ `logic` ➔ `data`) ➔ `infra/` + `core/` + `shared/`), kiểm soát bằng `npm run check:boundaries`.
- **Chống tràn Context:** **Tuyệt đối KHÔNG đọc nguyên file `docs/specs/GUI.md` (~627 KB).** Khi cần tra cứu bố cục/màn hình, đọc `docs/specs/10-navigation-and-ui.md`, kích hoạt skill `qlct-ui-layout`, hoặc chỉ tìm kiếm dòng tiêu đề (`# ` / `## `) trong `docs/specs/GUI.md`.

## 2. Bảng Định tuyến Agent Skills (`.agents/skills/`)

Trước khi viết hoặc sửa code, kích hoạt đúng Skill tương ứng với phạm vi công việc:

| Skill (`.agents/skills/<tên>/`) | Khi nào BẮT BUỘC DÙNG | Khi nào KHÔNG DÙNG |
|---|---|---|
| **`qlct-ui-layout`** | Tạo/sửa màn hình, UI component, điều hướng (Tabs, Stack, `TabHeader`, `Fab`), màu ngữ nghĩa (`theme.ts`, `palette.ts`), spacing, biểu mẫu, 4 trạng thái tải hoặc biểu đồ (`app/**`, `src/shared/ui/**`, `src/modules/*/ui/**`). | Không dùng cho công thức tiền/ngày ở `core/`, truy vấn SQL ở `data/*Repo.ts`, migration hay cấu hình wiring `composition.ts`. |
| **`qlct-module-architecture`** | Thêm tính năng/module mới, thêm route `app/**`, tổ chức 5 phần của `src/modules/<feature>/`, đi dây `composition.ts` & `ServicesContext.tsx`, kết nối `dataEvents.ts`/`hooks.ts`, hoặc sửa lỗi biên `R1`–`R8`. | Không dùng khi chỉ chỉnh màu sắc/spacing thuần túy hoặc viết công thức tính tiền/ngày bên trong 1 hàm có sẵn. |
| **`qlct-finance-domain`** | Tính toán/hiển thị tiền nguyên `Vnd` (`money.ts`), ngày/kỳ `IsoDate` UTC+7 (`date.ts`, `recurrence.ts`), chuyển khoản `transfer_pair_id`, ngân sách, mục tiêu, viết `validate*.ts`, xử lý `Result<T>`/`DomainError`, thêm khóa `src/core/i18n/vi.ts`, hoặc viết unit/SQLite test (`fakes.ts`, `sqlite.ts`). | Không dùng cho chỉnh sửa layout/màu sắc thuần túy hay đi dây dependency giữa các vùng kiến trúc. |

## 3. Tuần tự làm việc & Kiểm chuẩn (đồng bộ với `../AGENTS.md`)

1. **Thêm tính năng mới:** rà `docs/specs/` ➔ DB SQLite + Supabase migration (nếu có bảng/cột mới) ➔ `types.ts` ➔ `core/` + `core/i18n/vi.ts` ➔ `data/` (`*Repo.ts`) ➔ `logic/` (`validate*.ts`, `*Service.ts`) ➔ `index.ts` ➔ `src/config/composition.ts` ➔ `ui/` (1 màn hình/component mới = 1 file `PascalCase`, gọi `notifyDataChanged()` sau mutation) + `ui/index.ts` ➔ `app/` ➔ test.
2. **Sửa code / fix bug:** truy từ `app/` xuống `ui/` ➔ `logic/` ➔ `data/` ➔ `infra/sync` / DB, sửa đúng tầng, giữ quy tắc `R1`–`R8`, `T1`, `REQ-TST-05`.
3. **Phạm vi:** 7 tính năng cơ bản (`F01`–`F07`) trong `docs/specs/features/`. Chỉ cài thêm gói `npm` mới hoặc mở rộng/đổi 7 tính năng cốt lõi khi người dùng yêu cầu/xác nhận rõ; các phần AI (`RQ1`–`RQ4`), chat/giọng nói, OCR làm theo đúng yêu cầu từng đợt.
4. **Kiểm tra trước khi báo xong:**
   - Chạy `npm run check` (`tsc --noEmit` + `check:boundaries` + `check:ui-tokens` + `node:test`) luôn xanh 100% (`0` lỗi kiểu, `0` vi phạm biên, `0` mã màu hardcode, `0` test fail).
   - Chạy thêm `npx tsx scripts/verify-supabase-sync.ts` và/hoặc `npx expo export --platform android` khi chạm sync, schema DB hoặc `app/` router.

## 4. Khung nghiên cứu AI (cho các tính năng nâng cao `RQ1`–`RQ4`)

| RQ | Nội dung | Cách làm |
|---|---|---|
| RQ1 Spending Analysis | Phát hiện mẫu chi tiêu từ lịch sử | Thống kê mô tả (`SUM` / `GROUP BY`) |
| RQ2 Change Attribution | Chi tiêu đổi do đâu | Phân rã biến thiên theo hạng mục / số lượng / giá trị trung bình |
| RQ3 Anomaly Detection | Giao dịch bất thường | MAD + EWMA theo từng hạng mục; Isolation Forest / LOF chỉ khi được yêu cầu |
| RQ4 Explainability | Giải thích ngôn ngữ tự nhiên | Gọi LLM **chỉ để diễn giải số đã tính sẵn** (grounding), không để LLM tự tính |

Thứ tự phụ thuộc: `RQ1` ➔ `RQ2` ➔ `RQ3` ➔ `RQ4`. Nhập liệu chat/giọng nói luôn có bước người dùng xác nhận trước khi lưu; bộ dữ liệu kiểm thử luôn có cột nhãn (ground truth).
