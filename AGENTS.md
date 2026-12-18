# AGENTS.md — Quy chuẩn Kiến trúc, Phong cách & Tuần tự Code Chung của Nhóm

> File này áp dụng cho **mọi AI Coding Agent** (Antigravity, Claude Code, Cursor, Codex, Windsurf...) khi thành viên clone repo về làm việc ở bất kỳ máy nào. Mọi agent phải tuân thủ cùng một phong cách, cấu trúc file và trình tự triển khai dưới đây.
> Tài liệu đặc tả nghiệp vụ chi tiết nằm tại `docs/specs/` (quy trình quản lý thay đổi của OpenSpec CLI nằm tại `openspec/`). Khi chưa rõ nghiệp vụ hoặc spec mâu thuẫn, **hỏi lại người dùng**, không tự suy đoán.

---

## 1. Bản đồ dự án & Công nghệ hiện tại

- **Cấu trúc Monorepo tại thư mục gốc:**
  - `apps/mobile/`: **Mã nguồn ứng dụng di động Expo** (không tạo mã ứng dụng ở thư mục gốc repo).
  - `supabase/`: Hạ tầng Cloud & Backend (`supabase/migrations/0001..0003_*.sql` cho PostgreSQL + RLS + Realtime; `supabase/functions/` cho Supabase Edge Functions / AI).
  - `docs/`: Tài liệu tập trung (`docs/specs/` đặc tả `00`–`50` & `features/F01`–`F07`, `docs/guides/getting-started.md`, `docs/reports/`).
  - `openspec/`: Cấu hình và lịch sử thay đổi của OpenSpec CLI (`openspec/specs/`, `openspec/changes/`).
- **Stack:** React Native + Expo + Expo Router + TypeScript (`strict: true`), chạy đa nền tảng (**Android / iOS / Web**).
- **Lưu trữ & Đồng bộ:** **Offline-First** trên SQLite cục bộ (`expo-sqlite`) kết hợp **Supabase** (Bắt buộc Auth Email/Password hoặc Google OAuth, RLS cô lập theo `user_id`, đồng bộ 2 chiều qua `server_updated_at`, xóa cứng qua `sync_tombstones`, Realtime trên 11 bảng, tự phục hồi khi có mạng & ra nền).
- **Cấu trúc thư mục bên trong `apps/mobile/`:**
  - `app/`: Các route màn hình Expo Router. Mỏng, chỉ ghép UI module qua `@/modules/<tên>/ui` và `useServices()`.
  - `src/core/`: Hàm thuần nghiệp vụ, kiểu nền tảng, quy chuẩn tiền/ngày/màu/văn bản và chuỗi i18n (`src/core/i18n/vi.ts`).
  - `src/shared/`: Component UI dùng chung, `theme.ts`, `Icon.tsx`, `hooks.ts`, `errors.ts`, `dataEvents.ts`.
  - `src/infra/`: Lớp hạ tầng phẳng (SQLite + `migrations/` trên thiết bị, `clock.ts`, `uuid.ts`, `notifications.ts`, `settings.ts`, `supabase.ts`, `auth.ts`, `sync.ts`, `realtimeSync.ts`, `networkMonitor.ts`).
  - `src/modules/<tên>/`: Các module nghiệp vụ (`wallets`, `transactions`, `budgets`, `goals`, `recurring`, `reports`). Mỗi module gồm đúng 5 phần: `types.ts`, `data/`, `logic/`, `ui/` (luôn có `ui/index.ts`), và `index.ts`.
  - `src/config/`: Chỗ ghép phụ thuộc duy nhất (`composition.ts`, `bootstrap.ts`, `ServicesContext.tsx`, `catchUp.ts`, `platform.ts`).
  - `src/test-support/`: Helper/fake dùng riêng cho test.
  - `scripts/`: `boundaries.ts`, `check-boundaries.ts`, `check-ui-tokens.ts`, `verify-supabase-sync.ts`.

---

## 2. Luật kiến trúc & Ranh giới phụ thuộc (khóa bởi `scripts/boundaries.ts`)

Chạy kiểm tra tự động qua `npm run check:boundaries`. Mọi mã mới/sửa đều phải đạt 0 vi phạm:

| Luật | Quy định bắt buộc |
|---|---|
| `R1` | `core` chỉ import `core`. Không dùng thư viện ngoài hay `node:*`. |
| `R2` | `infra` chỉ import `core`, `infra` và thư viện ngoài. Không import `modules`, `shared`, `config`. |
| `R3` | `modules/<m>/ui` chỉ import `logic`/`types`/`ui` cùng module, `core`, `shared`, hoặc module khác qua index (`@/modules/<khác>` hoặc `@/modules/<khác>/ui`). Không SQL, không `infra`. |
| `R4` | `modules/<m>/logic` chỉ import `data`/`types`/`logic` cùng module, `core`, hoặc `@/modules/<khác>`. **Cấm** import `ui`, `infra`, React/RN, `node:*`, hoặc viết SQL. |
| `R5` | `modules/<m>/data` chỉ import `types`/`data` cùng module, `core`, `infra`. **Cấm** import `logic`, `ui`, React/RN. Chỉ truy vấn bảng do module sở hữu. |
| `R6` | Cấm import sâu vào nội bộ module khác (sai: `@/modules/wallets/logic/x`; đúng: `@/modules/wallets`, hoặc `@/modules/wallets/ui` từ `app/`/`config/`/`ui`). |
| `R7` | Cấm vòng phụ thuộc giữa các module (`wallets` & `goals` ở đáy; `transactions -> wallets`; `budgets -> transactions`; `recurring -> transactions, wallets`; `reports -> transactions`). |
| `R8` | Dùng alias `@/` cho mọi import vượt ranh giới vùng; chỉ import tương đối bên trong cùng module/vùng. |
| `app/` | `app/` không import trực tiếp `infra` — mọi dịch vụ phải đi qua `src/config/composition.ts` và `ServicesContext`. |
| `T1` | Trong `core` và `modules/*/logic` (trừ file `*.test.ts`): **cấm** `new Date()`, `Date.now()`, `Math.random()`. Luôn tiêm `Clock` và `IdGenerator`. |
| `REQ-TST-05` | `src/test-support/*` chỉ được import trong `*.test.ts(x)` hoặc trong `src/test-support/`. |

---

## 3. Tuần tự bắt buộc khi THÊM TÍNH NĂNG / MODULE MỚI

Luôn làm **từ lõi ra vỏ** theo đúng thứ tự sau (không nhảy cóc):

1. **Rà đặc tả & phạm vi:** Đọc `docs/specs/`. Nếu tính năng nằm đúng prompt user (kể cả AI `RQ1`–`RQ4` hay tính năng mới), bám theo checklist dưới; **bắt buộc hỏi lại** trước khi cài thêm thư viện `npm` mới hoặc thay đổi hành vi của 7 tính năng cốt lõi (`F01`–`F07`) ngoài yêu cầu.
2. **Database & Sync (nếu có bảng/cột mới):**
   - Viết SQLite migration kế tiếp trong `apps/mobile/src/infra/migrations/` (cùng cột `user_id`, `synced_at`, `dirty`, trigger `dirty = 1`, và `sync_tombstones` nếu cho xóa cứng).
   - Chuẩn bị migration Supabase tương ứng trong `supabase/migrations/` (RLS `(select auth.uid()) = user_id`, cột `server_updated_at`, trigger `trg_sync_lww_guard`, `REPLICA IDENTITY FULL`, publication `supabase_realtime`, cập nhật `sync.ts`, `realtimeSync.ts`, `auth.ts`).
3. **`types.ts`:** Định nghĩa Entity, Input/Patch, `*FieldErrors`, `*Repo`, `*ServiceDeps`, `*Service`, và `*Api` công khai.
4. **`core/` (nếu cần hàm thuần dùng chung):** Viết hàm thuần kèm `*.test.ts`, khai báo chuỗi UI mới trong `src/core/i18n/vi.ts`.
5. **`data/`:** Viết `<entity>Repo.ts` (SQL CRUD thuần trên `SqlDb`) + `<entity>Repo.sql.test.ts` dùng `openMigratedMemoryDb()`.
6. **`logic/`:** Viết `validate<Entity>.ts` + `<entity>Service.ts` (tiêm `deps`, trả `Result<T>`) + `*.test.ts` dùng fakes.
7. **`index.ts`:** Chỉ export factory (`create*Repo`, `create*Service`), hàm validate và types công khai.
8. **`src/config/composition.ts`:** Khởi tạo repo/service theo đúng chiều phụ thuộc và gắn vào `AppServices`.
9. **`ui/` & `ui/index.ts`:** Tạo màn hình/component theo chuẩn **1 màn hình/component = 1 file `PascalCase`** (`<Name>Screen.tsx`, `<Name>Picker.tsx`), export qua `ui/index.ts` (tách riêng `index.ts` để Node test không nạp `react-native`). Mọi thao tác Thêm/Sửa/Xóa thành công phải gọi `notifyDataChanged()`.
10. **`app/`:** Tạo route Expo Router mỏng nhận `useServices()` và gắn component từ `@/modules/<tên>/ui`.

---

## 4. Tuần tự bắt buộc khi SỬA CODE / FIX BUG

1. **Truy vết theo chuỗi:** `app/<route>.tsx` ➔ `modules/*/ui` ➔ `modules/*/logic` ➔ `modules/*/data` ➔ `infra/sync` / migration.
2. **Sửa đúng tầng sở hữu:** Không sửa vá lỗi tính toán/validate ở `ui/` và không đưa nghiệp vụ vào `data/`.
3. **Giữ hợp đồng công khai:** Nếu đổi chữ ký trong `types.ts` / `index.ts`, cập nhật đồng bộ toàn bộ nơi gọi ở `composition.ts`, `app/` và bộ test tương ứng.
4. **Kiểm tra tác dụng phụ đồng bộ:** Mọi thao tác CRUD cục bộ mới/sửa đều phải cập nhật `updated_at = clock.now()`, đánh dấu `dirty = 1` (qua SQLite hoặc trigger) và gọi `notifyDataChanged()` sau khi lưu thành công.

---

## 5. Quy chuẩn Phong cách, Đặt tên & Tổ chức trong 1 File

Mọi máy phải sinh code cùng một khuôn mẫu nhất quán:

- **Định dạng TypeScript:** `strict: true`, thụt lề 2 dấu cách, dấu nháy đơn `'...'`, luôn có `;`, dấu phẩy cuối ở khối nhiều dòng, số tiền lớn dùng gạch dưới cho dễ đọc (`1_500_000`).
- **Ngôn ngữ:**
  - Tên file, biến, hàm, interface, bảng/cột SQL: **tiếng Anh** (`snake_case` cho SQL; `camelCase` cho biến/hàm/file `core`/`data`/`logic`/`infra`; `PascalCase` cho kiểu/interface/component & file UI).
  - Giao diện người dùng, thông báo lỗi, JSDoc ngắn và comment giải thích *tại sao*: **tiếng Việt**.
  - **Không viết cứng chuỗi hiển thị/lỗi mới** trong màn hình hoặc service mới — thêm khóa phẳng vào `src/core/i18n/vi.ts` và gọi `t('...')`. (Chỉ sửa file `*Screens.tsx` cũ hoặc gom text cũ khi có yêu cầu đụng tới file đó.)
- **Đặt tên file & hàm theo tầng:**
  - `data/`: `<entity>Repo.ts` (`export function create<Entity>Repo(db: SqlDb): <Entity>Repo`), mapper `interface <Entity>Row` + `const to<Entity> = (r: <Entity>Row): <Entity> => ...`.
  - `logic/`: `validate<Entity>.ts` (`export function validate<Entity>Draft(...)`), `<entity>Service.ts` (`export function create<Entity>Service(deps: <Entity>ServiceDeps): <Entity>Service`), kèm helper đầu file `const ok = ...`, `const fail = ...`, `const validationFailed = ...`.
  - `ui/`: mỗi màn hình/component mới một file `PascalCase` (`WalletFormScreen.tsx`, `GoalDetailScreen.tsx`), component chính `export function <Name>Screen(props: ...)`; sub-component (`Missing`, `Form`) và `StyleSheet.create` đặt bên dưới.
  - `app/`: `export default function <Name>Route()` mỏng, đọc `useServices()` và `useLocalSearchParams()`.
- **Thứ tự từ trên xuống trong 1 file:**
  1. External imports (`expo-router`, `react`, `react-native`, package ngoài)
  2. `@/` alias imports (`@/core/*`, `@/shared/*`, `@/infra/*`, `@/config/*`, `@/modules/*`)
  3. Relative imports cùng module (`../types`, `./validate*`)
  4. Hằng số nội bộ, row interfaces, helper thuần nội bộ
  5. Exported types (nếu có) & Exported factory / function / component chính
  6. Private sub-functions / sub-components & `StyleSheet.create(...)` ở cuối file
- **Quy ước dữ liệu & lỗi bất biến:**
  - Tiền là số nguyên `Vnd`; ngày `YYYY-MM-DD` (UTC+7); tuần bắt đầu Thứ Hai; không lưu cứng số dư ví (tính từ `initial_balance` + giao dịch); chuyển ví là 2 dòng cùng `transfer_pair_id` và không vào báo cáo chi/thu hay ngân sách.
  - Giao dịch dùng xóa mềm (`deleted_at`); dùng `INSERT ... ON CONFLICT DO NOTHING` cho chèn hàng loạt; **cấm** `INSERT OR IGNORE`.
  - Lỗi nghiệp vụ ở `logic/` trả `Result<T>` (`AppError { code, message, field? }`), không throw; lỗi ràng buộc DB từ `data/` ném `DomainError` cho `logic/` bắt và map sang `Result`.
  - **Cấm tuyệt đối mock/seed dữ liệu mẫu cứng ở FE:** mọi tài khoản mới đều tự tạo dữ liệu và đồng bộ lên Supabase theo `user_id` + RLS.

---

## 6. Kiểm thử & Cổng hoàn thành (Definition of Done)

- **Viết test song hành:** test thuần đặt `<tên>.test.ts` cạnh file; test SQLite đặt `<tên>.sql.test.ts`; dùng mã `TC-Fxx-nn` (nếu bám spec) hoặc `<MODULE>-SQL-nn`; dùng helper từ `@/test-support`.
- **Kiểm tra bắt buộc trước khi báo xong (chạy từ thư mục gốc repo hoặc trong `apps/mobile/`):**
  1. **Mọi task:** `npm run check` (`tsc --noEmit` + `npm run check:boundaries` + `npm run check:ui-tokens` + toàn bộ `node:test`) phải **xanh 100%, 0 skipped/0 failed**.
  2. **Có điều kiện:** chỉ chạy thêm `npm run verify:sync` (`npx tsx scripts/verify-supabase-sync.ts` trong `apps/mobile/`) nếu có chỉnh sync/auth/schema DB, và `npx expo export --platform android` (trong `apps/mobile/`, xóa `dist/` tạm sau khi kiểm chứng) nếu có chỉnh `app/`, cấu hình Expo hoặc bundle.
- **Chống tràn Context:** **Tuyệt đối KHÔNG đọc nguyên file `docs/specs/GUI.md` (~627 KB).** Khi cần tra cứu bố cục/màn hình, đọc `docs/specs/10-navigation-and-ui.md`, kích hoạt skill `qlct-ui-layout`, hoặc chỉ tìm kiếm dòng tiêu đề (`# ` / `## `) trong `docs/specs/GUI.md`.
- **An toàn Git & Bảo mật:** không tự `git commit`/`push`, không lộ hoặc commit `.env`, chỉ báo cáo những gì đã trực tiếp đọc và chạy kiểm chứng sau lần sửa cuối.

---

## 7. Khung nghiên cứu AI (cho các tính năng nâng cao `RQ1`–`RQ4`)

| RQ | Nội dung | Cách làm |
|---|---|---|
| `RQ1` Spending Analysis | Phát hiện mẫu chi tiêu từ lịch sử | Thống kê mô tả (`SUM` / `GROUP BY`) |
| `RQ2` Change Attribution | Chi tiêu đổi do đâu | Phân rã biến thiên theo hạng mục / số lượng / giá trị trung bình |
| `RQ3` Anomaly Detection | Giao dịch bất thường | MAD + EWMA theo từng hạng mục; Isolation Forest / LOF chỉ khi được yêu cầu |
| `RQ4` Explainability | Giải thích ngôn ngữ tự nhiên | Gọi LLM **chỉ để diễn giải số đã tính sẵn** (grounding), không để LLM tự tính |

Thứ tự phụ thuộc: `RQ1` ➔ `RQ2` ➔ `RQ3` ➔ `RQ4`. Nhập liệu chat/giọng nói luôn có bước người dùng xác nhận trước khi lưu; bộ dữ liệu kiểm thử luôn có cột nhãn (ground truth).
