# Chi tiết Luật Ranh giới Phụ thuộc & Sơ đồ Wiring (`qlct-module-architecture`)

Tài liệu này phản ánh chính xác bộ quy tắc đang được thực thi tự động trong `scripts/boundaries.ts`, `scripts/check-boundaries.ts` và sơ đồ ghép phụ thuộc trong `src/config/composition.ts`.

---

## 1. Bảng các Luật Kiểm tra Tự động (`scripts/boundaries.ts`)

| Mã luật | Nội dung quy định chính xác | Ngoại lệ / Ghi chú kỹ thuật |
|---|---|---|
| **`R1`** | `src/core/**` **chỉ** được import `src/core/**`. Cấm mọi thư viện ngoài và cấm `node:*`. | File `*.test.ts(x)` được phép import `node:test`, `node:assert`. |
| **`R2`** | `src/infra/**` **chỉ** được import `core`, `infra` và thư viện ngoài (`expo-*`, `@supabase/supabase-js`, `node:*`). Cấm import `shared`, `config`, `modules`, `app`. | Giữ lớp hạ tầng độc lập hoàn toàn với nghiệp vụ và giao diện. |
| **`R3`** | `src/modules/<m>/ui/**` **chỉ** được import: `logic`, `types`, `ui` của **cùng module `<m>`**; `core`; `shared`; hoặc module khác qua cổng công khai (`@/modules/<khác>` hoặc `@/modules/<khác>/ui`) và gói UI ngoài. | **Cấm** import `data` (kể cả cùng module), `infra`, `config`. Vì vậy `ui` nhận dịch vụ qua props `ui: <Module>Ui` từ `app/`. |
| **`R4`** | `src/modules/<m>/logic/**` **chỉ** được import: `data`, `types`, `logic` của **cùng module `<m>`**; `core`; hoặc `@/modules/<khác>` (chỉ qua `index.ts`). | **Cấm** import `ui`, `infra`, `shared`, `config`, `node:*` (trừ test) và mọi gói giao diện (`react`, `react-native*`, `expo-router`, `@react-navigation/*`). |
| **`R5`** | `src/modules/<m>/data/**` **chỉ** được import: `types`, `data` của **cùng module `<m>`**; `core`; `infra`. | **Cấm** import `logic`, `ui`, module khác và mọi gói React/giao diện. Mỗi `*Repo.ts` chỉ truy vấn bảng SQLite do module đó sở hữu. |
| **`R6`** | **Cấm import sâu** vào nội bộ module khác (ví dụ `@/modules/wallets/logic/walletService` hoặc `@/modules/wallets/types` đều bị chặn). | Chỉ được đi qua `@/modules/<khác>` (`index.ts`), hoặc `@/modules/<khác>/ui` (`ui/index.ts`) khi nơi gọi là `app/`, `config/` hoặc `modules/*/ui`. |
| **`R7`** | **Cấm vòng phụ thuộc** giữa các module (`findModuleCycles` duyệt DFS trên đồ thị cạnh `module A ➔ module B`). | Bất kỳ chu trình nào (kể cả gián tiếp `A ➔ B ➔ C ➔ A`) đều báo lỗi trên `src/modules`. |
| **`R8`** | Mọi import vượt ranh giới vùng hoặc sang module khác **bắt buộc dùng bí danh `@/`** (`@/core/...`, `@/shared/...`, `@/modules/...`). | Đường dẫn tương đối (`./`, `../`) chỉ hợp lệ khi cả file nguồn và file đích nằm trong **cùng một vùng** (hoặc cùng một module). |
| **`T1`** | Trong `src/core/**` và `src/modules/*/logic/**` (trừ `*.test.ts(x)`), **cấm gọi** `new Date(...)`, `Date.now(...)`, `Math.random(...)`. | Phải nhận thời gian và ID qua `Clock` (`clock.now()`, `clock.today()`) và `IdGenerator` (`ids.next()`) được tiêm vào `deps`. |
| **`REQ-TST-05`** | `src/test-support/**` **chỉ** được import bởi các file `*.test.ts(x)` hoặc file bên trong chính `src/test-support/**`. | Bản thân `src/test-support/**` được tự do import mã thật để dựng fake và bộ nhớ SQLite. |
| **Quy tắc vùng phụ** | - `src/shared/**`: chỉ import `core`, `shared` và gói ngoài.<br>- `app/**`: không được import `@/infra/*` trực tiếp.<br>- `modules/<m>/types.ts`: chỉ import `core`, `types` cùng module, hoặc `@/modules/<khác>`.<br>- `modules/<m>/index.ts`: chỉ import nội bộ cùng module, `core`, hoặc `@/modules/<khác>`. | Mọi file trực tiếp dưới `src/modules/<m>/` ngoài `types.ts`, `index.ts`, `ui/`, `logic/`, `data/` đều bị báo lỗi phân tầng `other`. |

---

## 2. Ma trận Tra cứu Nhanh Cho phép Import

| Từ vùng \ Tới vùng | `core` | `shared` | `infra` | `config` | `modules/<m>` (cùng module) | `@/modules/<khác>` (`index.ts`) | `@/modules/<khác>/ui` | Gói React / RN / Expo Router |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **`core`** | Có | Không | Không | Không | Không | Không | Không | Không |
| **`shared`** | Có | Có | Không | Không | Không | Không | Không | Có |
| **`infra`** | Có | Không | Có | Không | Không | Không | Không | Có (hạ tầng) |
| **`modules/<m>/types.ts`** | Có | Không | Không | Không | `types` | Có | Không | Không |
| **`modules/<m>/data/*`** | Có | Không | Có | Không | `types`, `data` | Không | Không | Không |
| **`modules/<m>/logic/*`** | Có | Không | Không | Không | `types`, `data`, `logic` | Có | Không | Không |
| **`modules/<m>/ui/*`** | Có | Có | Không | Không | `types`, `logic`, `ui` | Có | Có | Có |
| **`modules/<m>/index.ts`** | Có | Không | Không | Không | `types`, `data`, `logic` | Có | Không | Không |
| **`config`** | Có | Có | Có | Có | Không (qua `index`) | Có | Có (kiểu `*Ui`) | Có (`ServicesContext`) |
| **`app`** | Có | Có | **Không** | Có | Không (qua `index`/`ui`) | Có | Có | Có |

---

## 3. Đồ thị Phụ thuộc Module (DAG) & Wiring trong `src/config/composition.ts`

### 3.1. Chiều phụ thuộc một chiều giữa 6 module nghiệp vụ (`R7`)

```text
  budgets ──────┐
  reports ──────┼──► transactions ──► wallets   (đáy DAG)
  recurring ────┘         │               ▲
       └──────────────────┴───────────────┘
  goals  (độc lập hoàn toàn ở đáy DAG)
```

- **Tầng đáy (không phụ thuộc module nào):** `wallets`, `goals`.
- **Tầng trung tâm:** `transactions` (sở hữu cả giao dịch, hạng mục `categories`, thẻ `tags`, chuyển khoản `transfers`, số dư `balances` và cổng tổng hợp `TransactionsApi`) — chỉ phụ thuộc `wallets`.
- **Tầng trên:**
  - `budgets` phụ thuộc `transactions` (qua `TransactionsApi`).
  - `reports` phụ thuộc `transactions` (qua `TransactionsApi`, không có bảng SQLite hay tầng `data/` riêng).
  - `recurring` phụ thuộc `transactions` (`TransactionsApi`) và `wallets` (`WalletService`).

### 3.2. Kỹ thuật Đảo chiều Sự kiện (Callback Injection) tránh vòng lặp `R7`
Khi thêm/sửa/xóa giao dịch ở `transactions`, ứng dụng cần kiểm tra lại ngưỡng cảnh báo ở `budgets`. Vì `budgets` đã phụ thuộc `transactions`, `transactions` **không được** import `budgets`. Trong `composeApp` (`src/config/composition.ts`), bài toán này được giải quyết bằng closure trung gian:

1. Khai báo `let budgets: BudgetService | null = null;` và hàm `const onChanged = async (e: TransactionChangeEvent) => { await budgets?.onTransactionChanged(e); };`.
2. Tiêm `onChanged` vào `createTransactionService`, `createTransferService` và `createTransactionsApi`.
3. Khởi tạo `budgets = createBudgetService({ repo: createBudgetRepo(db), transactions: transactionsApi, ... })` ngay bên dưới.

Khi thêm module mới (ví dụ module phân tích AI `RQ1`–`RQ4`), luôn đặt module mới ở tầng trên phụ thuộc vào `TransactionsApi` / `ReportService` / `BudgetService` hoặc dùng callback tiêm tại `composition.ts` nếu cần lắng nghe sự kiện ghi giao dịch.
