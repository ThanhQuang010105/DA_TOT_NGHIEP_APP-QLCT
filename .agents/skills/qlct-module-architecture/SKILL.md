---
name: qlct-module-architecture
description: >-
  Quy chuẩn kiến trúc Modular Monolith + N-Layer, đi dây phụ thuộc qua Composition Root / ServicesContext, luồng làm mới dữ liệu và kiểm soát ranh giới import cho dự án QLCT.
  DÙNG KHI thêm tính năng/module mới, thêm route màn hình trong `app/**`, tổ chức cấu trúc 5 phần `src/modules/*/{types.ts,data,logic,ui,index.ts}`, ghép repo/service ở `src/config/composition.ts` và `src/config/ServicesContext.tsx`, kết nối `dataEvents.ts`/`hooks.ts`, hoặc refactor/sửa vi phạm ranh giới phụ thuộc (`R1`–`R8`, `T1`, `REQ-TST-05`) giữa `app/`, `src/modules/*`, `src/config/`, `src/infra/` và `src/shared/`.
  KHÔNG DÙNG KHI chỉ chỉnh sửa styling, màu sắc `theme.ts`, spacing hay chọn component UI Kit trong màn hình có sẵn (chuyển sang `qlct-ui-layout`); hoặc khi chỉ viết công thức tính tiền `Vnd`, kỳ ngày `IsoDate`, validator tài chính, chuỗi `i18n/vi.ts` và unit test nghiệp vụ (chuyển sang `qlct-finance-domain`).
---

# QLCT Module Architecture Skill

Skill này hướng dẫn cách tổ chức module, đi dây phụ thuộc và giữ sạch ranh giới kiến trúc Modular Monolith + N-Layer của ứng dụng QLCT (được kiểm tra tự động bởi `scripts/boundaries.ts`).

## Tài liệu tham chiếu bắt buộc (Progressive Disclosure)

Trước khi tạo file mới, thêm câu lệnh `import` liên vùng hoặc chỉnh sửa `src/config/`, đọc:

- [`./references/boundary-rules.md`](./references/boundary-rules.md) — **Bắt buộc đọc khi thiết kế module, thêm import giữa các tầng/module hoặc sửa lỗi `check:boundaries`:** bảng tổng hợp đầy đủ các luật `R1`–`R8`, `T1`, `REQ-TST-05`, ma trận import hợp lệ của từng vùng và sơ đồ DAG khởi tạo trong `src/config/composition.ts`.

## 5 Nguyên tắc Kiến trúc Bất biến

### 1. Cấu trúc chuẩn 5 phần của một Module (`src/modules/<tên>/`)
Tên thư mục module phải khớp biểu thức `/^[a-z][a-z0-9-]*$/` (hiện có: `wallets`, `transactions`, `budgets`, `goals`, `recurring`, `reports`). Mọi file trong module bắt buộc nằm đúng một trong 5 phần (file đặt lạc chỗ sẽ bị `boundaries.ts` gắn cờ vi phạm):

```text
src/modules/<feature>/
├── types.ts        # Entity, Input/Patch, *FieldErrors, *Repo, *ServiceDeps, *Service, *Api
├── data/           # <entity>Repo.ts (SQL CRUD thuần trên SqlDb) + *.sql.test.ts (reports không có data/)
├── logic/          # validate<Entity>.ts + <entity>Service.ts (nhận deps, trả Result<T>) + *.test.ts
├── ui/             # <Name>Screen.tsx, <Name>Picker.tsx (1 màn hình/component = 1 file PascalCase)
│   └── index.ts    # Cổng xuất riêng cho React Native UI & kiểu *Ui
└── index.ts        # Cổng xuất công khai cho types, create*Repo, create*Service, validate*
```

> **Tách đôi cổng xuất (`index.ts` vs `ui/index.ts`):** `src/modules/<feature>/index.ts` **tuyệt đối không** re-export từ `./ui` để khi chạy `npm test` trên Node (`node:test`), trình nạp không đụng phải `react-native` hay `expo-*`. Chỉ `app/`, `src/config/` và tầng `ui/` của module khác được import `@/modules/<feature>/ui`.

### 2. `app/**` chỉ là Thin Route Wrapper
- File route trong `app/` không chứa SQL, không chứa tính toán nghiệp vụ, và **cấm import trực tiếp `@/infra/*`**.
- Nhiệm vụ duy nhất của `app/<route>.tsx`:
  1. Đọc và ép kiểu tham số từ `useLocalSearchParams()`.
  2. Khai báo `<Stack.Screen options={{ headerShown: true, presentation?: 'modal', title: ... }} />` (với route con/modal).
  3. Lấy gói dịch vụ qua `useServices()` hoặc hook chuyên biệt (`useTransactionUi()`, `useBudgetUi()`, `useRecurringUi()`, `useGoalUi()`, `useReportUi()`) từ `@/config/ServicesContext` rồi truyền qua prop `ui` cho màn hình nhập từ `@/modules/<feature>/ui`.

### 3. Đi dây tập trung tại `src/config/` (`bootstrap.ts` ➔ `composition.ts` ➔ `ServicesContext.tsx`)
- **`src/config/bootstrap.ts`**: Nơi duy nhất chạm hạ tầng Expo thật khi mở app (`openDatabase`, `adaptExpoDb`, `createClock`, `uuidGenerator`, `getSupabaseClient`, `createAuthService`, `createSyncService`, `createRealtimeSync`, `createNetworkMonitor`, `createBudgetNotifier`, `createReminderScheduler`) rồi truyền vào `composeApp(...)`.
- **`src/config/composition.ts`**: Nơi duy nhất khởi tạo toàn bộ `*Repo` và `*Service` theo thứ tự đồ thị không chu trình (DAG) và trả về `AppServices`. Không import gói `expo-*` tại đây để `composition.test.ts` chạy trực tiếp trên Node.
- **`src/config/ServicesContext.tsx`**: Bọc `ServicesProvider` ở `app/_layout.tsx` và đóng gói các adapter hook `use*Ui()` cho `app/` truyền xuống `modules/*/ui` (vì tầng `ui` của module không được phép import `@/config/*` theo luật `R3`).

### 4. Phản ứng dữ liệu một chiều qua `dataEvents.ts` & `useLoad` (Không Polling)
- Đọc dữ liệu ở màn hình: dùng `useLoad(loader, deps)` từ `@/shared/hooks` (tự động tải lại khi màn hình nhận focus qua `useFocusEffect` và khi lắng nghe `subscribeDataChanged`).
- Sau mọi thao tác Thêm / Sửa / Xóa / Hoàn tác thành công ở tầng UI: **bắt buộc gọi `notifyDataChanged()`** (`@/shared/dataEvents`) để mọi màn hình đang mở làm mới tức thì và kích hoạt `StartupGate` đồng bộ nền lên Supabase.
- Giữa các tầng `logic` khi cần báo ngược chiều phụ thuộc (ví dụ `transactions` báo cho `budgets` kiểm tra ngưỡng cảnh báo mà không vi phạm `R7`): tiêm callback `onChanged` từ `composition.ts`.

### 5. Tuần tự từ Lõi ra Vỏ khi Thêm Tính năng / Module mới
Luôn triển khai theo đúng thứ tự:
1. Rà đặc tả `docs/specs/` (hỏi lại người dùng nếu cần cài thêm package `npm` hoặc đổi hành vi `F01`–`F07`).
2. Migration SQLite (`src/infra/migrations/`) & đồng bộ Supabase (`sync.ts`, `realtimeSync.ts`, `auth.ts`) nếu có bảng/cột mới.
3. `types.ts` ➔ hàm thuần `src/core/` & khóa chuỗi `src/core/i18n/vi.ts`.
4. `data/<entity>Repo.ts` + `<entity>Repo.sql.test.ts`.
5. `logic/validate<Entity>.ts` + `logic/<entity>Service.ts` + `*.test.ts`.
6. Xuất API tại `src/modules/<feature>/index.ts`.
7. Ghép vào `AppServices` trong `src/config/composition.ts` và thêm hook `use<Feature>Ui()` trong `src/config/ServicesContext.tsx`.
8. Tạo màn hình tại `src/modules/<feature>/ui/<Name>Screen.tsx`, xuất qua `ui/index.ts`.
9. Tạo route mỏng tại `app/<feature>/...`.

## Ví dụ Thực hành (Good vs. Bad)

```tsx
// BAD (app/budgets/edit.tsx): Route tự import infra, tự khởi tạo Repo/Service và truy cập sâu nội bộ module
import { openDatabase } from '@/infra/db'; // Vi phạm: app/ không import infra
import { createBudgetRepo } from '@/modules/budgets/data/budgetRepo'; // Vi phạm R6: import sâu

// GOOD (app/budgets/edit.tsx): Thin route wrapper chuẩn của dự án
import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useBudgetUi } from '@/config/ServicesContext';
import { BudgetFormScreen } from '@/modules/budgets/ui';

export default function BudgetEditRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, presentation: 'modal', title: id ? 'Sửa ngân sách' : 'Thêm ngân sách' }} />
      <BudgetFormScreen ui={useBudgetUi()} id={id ? String(id) : undefined} />
    </>
  );
}
```

## Cổng kiểm chứng bắt buộc

Sau mỗi lần thêm/sửa file hoặc câu lệnh import, chạy từ thư mục gốc repo (hoặc trong `apps/mobile/`):

```bash
npm run check:boundaries
npm run typecheck
npm test
```

Kết quả `check-boundaries` bắt buộc đạt **0 vi phạm** trước khi hoàn tất tác vụ.
