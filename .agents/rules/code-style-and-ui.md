---
trigger: model_decision
description: >-
  Nạp khi thêm hoặc sửa code trong specs-pha1-5/src/ và specs-pha1-5/app/ để thống nhất cấu trúc nội bộ từng file, đặt tên file/hàm, i18n vi.ts, xử lý lỗi Result<T> và phát sự kiện notifyDataChanged().
---

# Quy chuẩn chi tiết trong file & UI/Logic/Data (`specs-pha1-5`)

## 1. Cấu trúc chuẩn bên trong 1 file

Sắp xếp luôn theo 6 khối từ trên xuống:
1. Import ngoài (`react`, `react-native`, `expo-router`, thư viện npm).
2. Import nội bộ dùng `@/` (`@/core/*`, `@/shared/*`, `@/infra/*`, `@/config/*`, `@/modules/*`).
3. Import tương đối nội bộ module (`../types`, `./validate...`).
4. Hằng số nội bộ (`const PERIODS = ...`), interface ánh xạ SQL (`interface FooRow`), helper thuần (`ok`, `fail`, `validationFailed`, `fe`, `toFoo`).
5. Hàm/component chính được `export function ...` (không export biến arrow ngẫu nhiên thay factory/component chính).
6. Sub-function / sub-component nội bộ (`Missing`, `Form`) và `StyleSheet.create({ ... })` ở cuối file.

## 2. Khuôn mẫu từng tầng

- **`data/<entity>Repo.ts`:**
  - Xuất `create<Entity>Repo(db: SqlDb): <Entity>Repo`.
  - Mọi câu SQL dùng tham số `?`, ánh xạ qua `to<Entity>(row: <Entity>Row)`.
  - Bắt `isUniqueViolation(e, 'table.col')` và ném `new DomainError('ERROR_CODE', e)`. Không chứa `if/else` quy tắc nghiệp vụ.
- **`logic/<entity>Service.ts` & `validate<Entity>.ts`:**
  - Xuất `create<Entity>Service(deps: <Entity>ServiceDeps): <Entity>Service` và `validate<Entity>Draft(...)`.
  - Chuẩn hóa tên/màu/tiền bằng `@/core/text`, `@/core/palette`, `@/core/money`; lấy giờ/ID qua `deps.clock`, `deps.newId`.
  - Luôn trả `Result<T>` (`{ ok: true, value }` hoặc `{ ok: false, error }`); lỗi từng trường form trả `code: 'VALIDATION_FAILED'` kèm `fields`.
- **`ui/<Name>Screen.tsx` & `ui/index.ts`:**
  - Code UI mới tuân thủ **1 màn hình hoặc 1 component lớn = 1 file `PascalCase`** (ví dụ `GoalDetailScreen.tsx`), export qua `ui/index.ts`.
  - Mọi chữ hiển thị và thông báo lỗi mới thêm vào `src/core/i18n/vi.ts` (khóa phẳng `'feature.key'`, `'error.CODE'`) rồi gọi `t('...')`.
  - Form lưu xong phải: khóa nút khi `busy`, giữ `id` một lần bằng `useRef` để chống bấm đúp, tắt `dirty` (cho `useDiscardGuard`), gọi `notifyDataChanged()`, hiện `snackbar.show(...)` và điều hướng lại (`router.back()`).
- **`app/<route>.tsx`:**
  - Route mỏng `export default function <Name>Route()`, lấy dịch vụ từ `useServices()`, đặt `<Stack.Screen options={...} />` và truyền props vào component từ `@/modules/<tên>/ui`.
