# F04 — Ngân sách và cảnh báo

> Đường dẫn: `docs/specs/features/F04-budgets-alerts.md` · Pha 3 · Module: `budgets` (phụ thuộc `transactions`).
> Đọc trước: `00-overview.md` (mục 5.5, 5.6), `01-data-model.md` (bảng `budgets`, `budget_alerts`, mục 7), `02-decisions.md` (DEC-14, 15, 35, 46, 47, 48, 49), `F01-manual-transaction.md` (sự kiện `onChanged`), `11-notifications-and-background.md`.

## 1. Mục tiêu và nỗi đau giải quyết

**Mục tiêu.** Người dùng đặt hạn mức chi cho từng hạng mục theo tuần hoặc tháng, thấy mình đã chi bao nhiêu, và được báo ngay khi đạt 80% và khi vượt 100% hạn mức.

**Nỗi đau (định tính, từ khảo sát đối thủ của nhóm):** chi vượt mà không biết cho tới cuối tháng; cảnh báo ở app đối thủ báo lặp hoặc báo muộn. Số liệu khảo sát chưa được cung cấp (PRP-09), nên tệp này không trích số liệu nào.

| Mã | Yêu cầu |
|---|---|
| REQ-F04-01 | Đặt ngân sách cho một hạng mục chi theo tuần hoặc theo tháng (DEC-14) |
| REQ-F04-02 | Sửa hạn mức; xóa ngân sách |
| REQ-F04-03 | Xem tiến độ: đã chi, hạn mức, phần trăm, còn lại hoặc vượt, số ngày còn lại của kỳ |
| REQ-F04-04 | Cảnh báo "đạt 80%" và "vượt 100%", mỗi mức một lần cho mỗi kỳ (DEC-15) |
| REQ-F04-05 | Cảnh báo được đánh giá lại mỗi khi giao dịch chi thay đổi (thêm, sửa, xóa, hoàn tác, định kỳ) |
| REQ-F04-06 | Từ một ngân sách, xem danh sách giao dịch chi của hạng mục trong kỳ (dùng lại F01) |

## 2. Trong phạm vi / ngoài phạm vi

| Trong phạm vi | Ngoài phạm vi (non-goals) |
|---|---|
| Hạn mức thường trực theo (hạng mục chi, loại kỳ), áp dụng mọi kỳ liên tiếp (DEC-14) | Hạn mức khác nhau cho từng tháng; ngân sách tổng toàn bộ chi tiêu; ngân sách theo thẻ hoặc theo ví |
| Kỳ `week` (thứ Hai đến Chủ nhật) và `month` (theo lịch) | Kỳ tùy chỉnh; kỳ năm; chuyển số dư thừa sang kỳ sau |
| Hai ngưỡng cố định 80% và 100% (hằng số ở `core`) | Người dùng tự chỉnh ngưỡng; gợi ý "chi tối đa mỗi ngày" |
| Thông báo cục bộ ngay khi vượt ngưỡng | Thông báo qua máy chủ; nhắc vào cuối kỳ |
| Chỉ tính giao dịch `expense` (chuyển ví tự bị loại) | Ngân sách cho thu nhập |

## 3. Dữ liệu liên quan

Bảng `budgets`, `budget_alerts` (DDL ở `01-data-model.md` mục 3). Không có bảng mới. `budgets` đọc tổng chi từ `transactions` qua `TransactionsApi` (mục 10), **không** truy vấn bảng giao dịch trực tiếp.

- `budgets`: một dòng cho mỗi cặp (`category_id`, `period`), khóa `UNIQUE (category_id, period)`. `limit_amount` 1…99.999.999.999.
- `budget_alerts`: khóa `(budget_id, period_start, level)`; có dòng nghĩa là mức đó **đã được xử lý** cho kỳ bắt đầu ngày `period_start`. Xóa ngân sách thì dòng này xóa theo (`ON DELETE CASCADE`).
- Cài đặt dùng: `budget_alerts_enabled` (`'1'`/`'0'`, mặc định `'1'`).

### 3.1 Trường của biểu mẫu ngân sách (SCR-41)

| Trường | Kiểu | Bắt buộc | Miền giá trị | Mặc định | Quy tắc kiểm tra | Thông báo lỗi |
|---|---|---|---|---|---|---|
| `categoryId` | `Id` | Có (khi thêm; khóa khi sửa) | hạng mục **chi**, chưa lưu trữ | không chọn | Tồn tại; `kind = 'expense'`; chưa lưu trữ; chưa có ngân sách cùng `period` | `BUDGET_CATEGORY_REQUIRED`: "Vui lòng chọn hạng mục." · `CATEGORY_NOT_FOUND`: "Hạng mục không còn tồn tại." · `CATEGORY_KIND_MISMATCH`: "Chỉ đặt ngân sách cho hạng mục chi." · `CATEGORY_ARCHIVED`: "Hạng mục này đã được lưu trữ." · `BUDGET_EXISTS`: "Hạng mục này đã có ngân sách cho kỳ đó." |
| `period` | `'week' \| 'month'` | Có (khi thêm; khóa khi sửa) | hai giá trị | `month` | Phải thuộc danh sách | `BUDGET_PERIOD_INVALID`: "Kỳ không hợp lệ." |
| `limitAmount` | số nguyên đồng | Có | 1 đến 99.999.999.999 | rỗng | Chỉ nhận chữ số khi gõ (cùng luật ô tiền F01) | `BUDGET_LIMIT_REQUIRED`: "Vui lòng nhập hạn mức." · `BUDGET_LIMIT_NOT_POSITIVE`: "Hạn mức phải lớn hơn 0." · `BUDGET_LIMIT_TOO_LARGE`: "Hạn mức tối đa là 99.999.999.999đ." |
| `id` | `Id` | Có (do `ui` tạo) | | tạo khi mở biểu mẫu thêm | Chống lưu hai lần (DEC-21) | |

### 3.2 Hằng số (đặt ở `src/core/budget.ts`)

```ts
export const BUDGET_WARN_PERCENT = 80;   // dự kiến (DEC-14); không có màn hình chỉnh
export const BUDGET_OVER_PERCENT = 100;  // cố định
```

### 3.3 Kiểu TypeScript (`src/modules/budgets/types.ts`)

```ts
export type BudgetPeriod = 'week' | 'month';              // đã có ở core/types.ts
export type AlertLevel = 'warn' | 'over';                 // đã có ở core/types.ts
export interface CreateBudgetInput { id: Id; categoryId: Id | null; period: BudgetPeriod; limitAmount: number | null }
export interface UpdateBudgetInput { limitAmount: number | null }

export interface BudgetStatus {
  budget: Budget;
  category: { id: Id; name: string; icon: string; color: string; archived: boolean };
  periodStart: IsoDate; periodEnd: IsoDate;               // kỳ chứa "hôm nay"
  daysLeft: number;                                       // gồm cả hôm nay (BR-F04-06)
  spent: Vnd;                                             // tổng chi của hạng mục trong kỳ
  remaining: Vnd;                                         // limit - spent; âm khi vượt
  percent: number;                                        // floor(spent*100/limit), không giới hạn trên
  level: AlertLevel | null;
}

export interface BudgetNotice {                           // gửi qua Notifier (BR-F04-12)
  budgetId: Id; level: AlertLevel; categoryName: string; period: BudgetPeriod;
  periodStart: IsoDate; spent: Vnd; limit: Vnd; percent: number;
}
export interface BudgetNotifier { notifyBudget(n: BudgetNotice): Promise<void> }   // infra cài đặt
```

## 4. Quy tắc nghiệp vụ

Ví dụ dùng chung: hôm nay `2026-11-26` (thứ Năm); hạng mục `Ăn uống`; ngân sách tháng 3.000.000đ.

| Mã | Điều kiện | Hành vi | Ngoại lệ | Ví dụ số |
|---|---|---|---|---|
| BR-F04-01 | Kỳ của ngân sách | `week`: thứ Hai đến Chủ nhật chứa ngày xét. `month`: ngày 1 đến ngày cuối tháng dương lịch chứa ngày xét. Dùng `periodRange(period, date)` ở `core` | Không | Hôm nay `2026-11-26`: tuần `2026-11-23` đến `2026-11-29`; tháng `2026-11-01` đến `2026-11-30` |
| BR-F04-02 | Chi đã dùng | `spent` = tổng `amount` của giao dịch `kind = 'expense'`, `deleted_at IS NULL`, đúng hạng mục, `occurred_on` trong kỳ (hai đầu đều tính). Chuyển ví và thu nhập không tính | Không | Hạng mục `Ăn uống` có: 1.000.000 (02/11), 1.400.000 (26/11), 999 (30/11), 5.000 (01/12), 7.000 (31/10), một khoản 123.456 đã xóa mềm (10/11), một khoản `Di chuyển` 50.000 (10/11) → `spent` tháng = 2.400.999; tuần (23–29/11) = 1.400.000 |
| BR-F04-03 | Phần trăm | `percent = floor(spent × 100 / limit)` (số nguyên, có thể > 100). Dùng hàm `budgetPercent` ở `core` | Không | 2.999.999 trên 3.000.000 → 99; 3.000.000 → 100; 3.750.000 → 125 |
| BR-F04-04 | Mức cảnh báo | `over` khi `spent > limit`. `warn` khi `spent × 100 ≥ limit × 80` và `spent ≤ limit`. Còn lại là không có mức. So sánh bằng phép nhân số nguyên (DEC-22). Dùng `budgetLevel` ở `core` | Đúng 100% là `warn`, chưa phải `over` | Hạn mức 3.000.000: 2.399.999 → không có; 2.400.000 → `warn`; 3.000.000 → `warn`; 3.000.001 → `over` |
| BR-F04-05 | Còn lại | `remaining = limit − spent`, âm khi vượt. Hiển thị "Còn 450.000đ" hoặc "Vượt 750.000đ" | Không | `spent` 2.550.000, `limit` 3.000.000 → "Còn 450.000đ", 85%; `spent` 3.750.000 → "Vượt 750.000đ", 125% |
| BR-F04-06 | Số ngày còn lại | `daysLeft = daysBetween(today, periodEnd) + 1` (tính cả hôm nay) | Không | Hôm nay `2026-11-26`, kỳ tháng: `2026-11-30` → 5; kỳ tuần: `2026-11-29` → 4 |
| BR-F04-07 | Thêm ngân sách | Kiểm tra theo bảng 3.1. Hạng mục phải là chi, chưa lưu trữ. Mỗi cặp (hạng mục, kỳ) chỉ một ngân sách; một hạng mục có thể có cả ngân sách tuần và tháng | Hạng mục đã có ngân sách `month` vẫn thêm được `week` | `Ăn uống` có `month` 3.000.000: thêm `month` nữa → `BUDGET_EXISTS`; thêm `week` 700.000 → hợp lệ |
| BR-F04-08 | Sửa ngân sách | Chỉ sửa được `limitAmount`. Muốn đổi hạng mục hoặc kỳ thì xóa và tạo lại (DEC-48). Khi đổi hạn mức, xóa mọi dòng `budget_alerts` của **kỳ hiện tại** của ngân sách đó rồi đánh giá lại (DEC-49) | Không | Hạn mức 3.000.000, đã báo `warn`, `over`; nâng lên 5.000.000 (`spent` 3.750.000 = 75%) → xóa dòng cảnh báo; không có mức, không báo. Khi `spent` đạt 4.000.000 (80%) thì báo `warn` lại |
| BR-F04-09 | Xóa ngân sách | Xóa vĩnh viễn dòng `budgets`; `budget_alerts` xóa theo. Có hộp xác nhận (REQ-GLB-10). Giao dịch không bị ảnh hưởng | Không hoàn tác được | "Xóa ngân sách Ăn uống (tháng)? Giao dịch của bạn không bị ảnh hưởng." |
| BR-F04-10 | Hạng mục đã lưu trữ (DEC-35) | Ngân sách vẫn tồn tại và vẫn được tính/cảnh báo; hiển thị thêm nhãn "(đã lưu trữ)". Không thêm được ngân sách mới cho hạng mục đã lưu trữ | Không | Lưu trữ `Giải trí`: ngân sách `Giải trí` vẫn hiện "Giải trí (đã lưu trữ)" với đúng số đã chi |
| BR-F04-11 | Khi nào đánh giá cảnh báo | (a) Sau mỗi `onChanged` từ `transactions` (BR-F01-12): lấy `before` và `after`; với mỗi snapshot có `kind = 'expense'`, `occurredOn` nằm trong kỳ hiện tại của ngân sách, và đúng hạng mục thì đánh giá các ngân sách của hạng mục đó. (b) Sau khi thêm ngân sách. (c) Sau khi sửa hạn mức | Giao dịch ở kỳ đã qua hoặc ngày chưa tới trong kỳ khác: bỏ qua. Thu nhập, chuyển ví: bỏ qua. Cài đặt `budget_alerts_enabled = '0'`: bỏ qua hoàn toàn, không ghi dòng cảnh báo | Sửa giao dịch ngày 05/10 khi hôm nay 26/11: không đánh giá ngân sách tháng. Đổi hạng mục giao dịch từ `Ăn uống` sang `Di chuyển`: đánh giá cả hai hạng mục |
| BR-F04-12 | Gửi cảnh báo | Với mức hiện tại của một ngân sách: nếu chưa có dòng `budget_alerts (budget, period_start, level)` thì ghi dòng đó **trước**, rồi gửi `BudgetNotice`. Mức `over` mà chưa có `warn` thì ghi cả hai dòng nhưng chỉ gửi một thông báo `over`. Mỗi (ngân sách, kỳ, mức) tối đa một thông báo (DEC-15) | Lỗi khi gửi thông báo: bắt, ghi nhật ký, không làm hỏng thao tác ghi giao dịch; dòng cảnh báo vẫn giữ (không gửi lại) | `spent` đi từ 2.000.000 lên 2.450.000 (82%): ghi `warn`, gửi 1 thông báo. Thêm khoản nữa thành 2.700.000 (90%): đã có `warn`, không gửi. Từ 2.000.000 lên 3.600.000 trong một giao dịch: ghi `warn` và `over`, gửi 1 thông báo `over` |
| BR-F04-13 | Không báo lại khi dao động | Sửa hoặc xóa giao dịch làm `spent` tụt dưới ngưỡng rồi lại vượt trong cùng kỳ: không gửi lại (dòng cảnh báo đã có) | Chỉ trừ BR-F04-08 (đổi hạn mức) | Đã báo `warn`; xóa khoản làm `spent` về 60%; thêm lại lên 85% → không báo |
| BR-F04-14 | Kỳ mới | Kỳ mới có `period_start` mới nên không còn dòng cảnh báo nào; mức được tính lại từ đầu | Không | Sang tháng 12 (`period_start = 2026-12-01`): `spent` 0 → không có mức; dòng cảnh báo tháng 11 vẫn nằm trong bảng, không bị dùng |
| BR-F04-15 | Nội dung thông báo | Tiêu đề "Ngân sách {tên hạng mục}". Nội dung `warn`: "Đã dùng {percent}% ({spent}/{limit}) trong {tuần này\|tháng này}." `over`: "Đã vượt hạn mức: {spent}/{limit} ({percent}%) trong {tuần này\|tháng này}." Tiền định dạng `1.234.567đ` | Không | `warn`: "Đã dùng 82% (2.450.000đ/3.000.000đ) trong tháng này." `over`: "Đã vượt hạn mức: 3.600.000đ/3.000.000đ (120%) trong tháng này." |
| BR-F04-16 | Thứ tự danh sách | Nhóm "Theo tháng" trước "Theo tuần"; trong nhóm sắp theo `percent` giảm dần, hòa thì tên hạng mục theo thứ tự tiếng Việt (DEC-41) | Không | `Giải trí` 125%, `Ăn uống` 85%, `Di chuyển` 40% → thứ tự đó |
| BR-F04-17 | Màu và nhãn tiến độ | Thanh tiến độ: không mức → màu hạng mục; `warn` → vàng + nhãn "Sắp hết"; `over` → đỏ + nhãn "Vượt hạn mức". Nhãn chữ luôn hiện (không chỉ dựa vào màu) | Không | 85% → vàng, "Sắp hết"; 125% → đỏ, "Vượt hạn mức"; 40% → màu hạng mục, không nhãn |

## 5. Luồng

### 5.1 Luồng chính: đặt ngân sách tháng cho một hạng mục

| Bước | Người dùng | Hệ thống |
|---|---|---|
| 1 | Tab **Ngân sách** (SCR-40) → **+ Thêm ngân sách** | Mở SCR-41, tạo `id`, chọn sẵn kỳ `month` |
| 2 | Chọn hạng mục `Ăn uống` | Hạng mục đã có ngân sách `month` bị mờ và không chọn được |
| 3 | Gõ hạn mức `3000000` | Hiện `3.000.000` |
| 4 | **Lưu** | Kiểm tra; ghi; đánh giá ngay (BR-F04-11b); quay về SCR-40 với thanh tiến độ của ngân sách mới; "Đã thêm ngân sách" |

### 5.2 Luồng phụ

| Mã | Tình huống | Các bước chính |
|---|---|---|
| 5.2.a | Nhận cảnh báo | Người dùng ghi chi 50.000đ ở F01 làm `Ăn uống` chạm 80% → thông báo hệ thống hiện ngay; chạm vào thông báo mở SCR-40 |
| 5.2.b | Sửa hạn mức | SCR-40 chạm một ngân sách → SCR-41 (hạng mục, kỳ bị khóa) → đổi hạn mức → **Lưu** |
| 5.2.c | Xóa ngân sách | SCR-41 → **Xóa ngân sách** → hộp xác nhận → **Xóa** |
| 5.2.d | Xem giao dịch của ngân sách | SCR-41 → **Xem giao dịch trong kỳ** → SCR-12 với `TransactionFilter { from: periodStart, to: periodEnd, kinds: ['expense'], categoryId }` |
| 5.2.e | Tắt cảnh báo | Cài đặt (N04) → tắt "Cảnh báo ngân sách" → `budget_alerts_enabled = '0'`; thanh tiến độ vẫn cập nhật, chỉ không có thông báo |

## 6. Màn hình

Chung: đủ 5 trạng thái (REQ-GLB-08). Tuyến (route) là tạm, chốt ở `10-navigation-and-ui.md`.

### 6.1 SCR-40 Danh sách ngân sách

Tab "Ngân sách"; ghép ở `app/(tabs)/budgets.tsx`. `ui` thuộc module `budgets`.

| Thành phần | Nội dung |
|---|---|
| Tiêu đề nhóm | "Theo tháng (11/2026)", "Theo tuần (23/11 – 29/11)" |
| Một ngân sách | Biểu tượng và tên hạng mục (kèm "(đã lưu trữ)" nếu có); thanh tiến độ (BR-F04-17); dòng "2.550.000đ / 3.000.000đ · 85%"; dòng "Còn 450.000đ · còn 5 ngày" hoặc "Vượt 750.000đ"; nhãn "Sắp hết"/"Vượt hạn mức" |
| Nút | **+ Thêm ngân sách** |

| Trạng thái | Hiển thị |
|---|---|
| Trống | "Chưa có ngân sách. Đặt hạn mức để được cảnh báo khi chi tiêu gần hết." + **Thêm ngân sách** |
| Đang tải | 3 khung xám có thanh tiến độ |
| Có dữ liệu | Như bảng trên |
| Lỗi | "Không tải được ngân sách." + **Thử lại** |
| Thành công | Thanh "Đã thêm ngân sách" / "Đã lưu thay đổi" / "Đã xóa ngân sách" |

### 6.2 SCR-41 Thêm / sửa ngân sách

| Thành phần | Nội dung |
|---|---|
| Hạng mục | Ô chọn mở SCR-24 (F02) chế độ `pick`, `kind = expense`; khi sửa: chỉ đọc |
| Kỳ | Hai lựa chọn "Tháng" / "Tuần"; khi sửa: chỉ đọc |
| Hạn mức | Ô số tiền, nhãn "Hạn mức", có dòng gợi ý "Đã chi kỳ này: {spent}" khi đã chọn hạng mục |
| Nút | **Lưu**; khi sửa: **Xem giao dịch trong kỳ**, **Xóa ngân sách** (đỏ) |

| Trạng thái | Hiển thị |
|---|---|
| Trống | Biểu mẫu thêm với mặc định |
| Đang tải | Khi sửa: khung xám tới khi có dữ liệu |
| Có dữ liệu | Biểu mẫu điền sẵn |
| Lỗi | Lỗi dưới ô (bảng 3.1); lỗi ghi: "Không lưu được ngân sách. Vui lòng thử lại."; ngân sách không còn: "Ngân sách không còn tồn tại." và đóng |
| Thành công | Đóng màn hình, thanh thông báo ở SCR-40 |

## 7. Hợp đồng `logic`

Tệp gợi ý: `src/modules/budgets/logic/{budgetService.ts, validateBudget.ts, evaluateAlerts.ts}`. Hàm thuần ở `core`.

```ts
export interface BudgetServiceDeps {
  repo: BudgetRepo;
  transactions: Pick<TransactionsApi, 'getCategory' | 'sumExpenseForCategory'>;   // từ '@/modules/transactions'
  notifier: BudgetNotifier;
  settings: SettingsStore;
  clock: Clock;
  newId?: never;                                   // id do ui tạo, logic không sinh id ngân sách
}
export function createBudgetService(deps: BudgetServiceDeps): BudgetService;

export interface BudgetService {
  list(): Promise<BudgetStatus[]>;                                          // BR-F04-16
  get(id: Id): Promise<Result<BudgetStatus>>;
  create(input: CreateBudgetInput): Promise<Result<BudgetStatus>>;
  updateLimit(id: Id, input: UpdateBudgetInput): Promise<Result<BudgetStatus>>;
  remove(id: Id): Promise<Result<void>>;
  onTransactionChanged(e: TransactionChangeEvent): Promise<void>;          // đăng ký ở chỗ ghép (PRP-10); không ném lỗi
}
```

| Hàm | Lỗi có thể xảy ra (`error.code`) |
|---|---|
| `get` | `BUDGET_NOT_FOUND` ("Ngân sách không còn tồn tại.") |
| `create` | `VALIDATION_FAILED` với `fields`: `categoryId` (`BUDGET_CATEGORY_REQUIRED`, `CATEGORY_NOT_FOUND`, `CATEGORY_KIND_MISMATCH`, `CATEGORY_ARCHIVED`, `BUDGET_EXISTS`), `period` (`BUDGET_PERIOD_INVALID`), `limitAmount` (`BUDGET_LIMIT_REQUIRED`, `BUDGET_LIMIT_NOT_POSITIVE`, `BUDGET_LIMIT_TOO_LARGE`) |
| `updateLimit` | `VALIDATION_FAILED` (khóa `limitAmount`), `BUDGET_NOT_FOUND` |
| `remove` | `BUDGET_NOT_FOUND` |

`create` nhận `id` từ `ui`; gặp khóa chính trùng thì trả thành công với bản ghi đã có (DEC-21). `onTransactionChanged` bắt mọi lỗi bên trong và chỉ ghi nhật ký.

Hàm thuần ở `core`:

```ts
// src/core/date.ts
export function periodRange(period: BudgetPeriod, date: IsoDate): { from: IsoDate; to: IsoDate };
export function daysLeftInPeriod(today: IsoDate, periodEnd: IsoDate): number;   // daysBetween(today, periodEnd) + 1
// src/core/budget.ts
export function budgetPercent(spent: number, limit: number): number;            // floor(spent*100/limit)
export function budgetLevel(spent: number, limit: number): AlertLevel | null;   // BR-F04-04
```

Thuật toán `evaluateBudget(budgetId, today)` (nội bộ, dùng ở mọi điểm đánh giá):
1. Đọc `budget`, tính `[from, to] = periodRange(period, today)`, `spent = transactions.sumExpenseForCategory(categoryId, {from, to})`.
2. `level = budgetLevel(spent, limit)`; nếu `null` thì dừng.
3. Nếu `budget_alerts_enabled = '0'` thì dừng (trước cả bước 1 để tiết kiệm truy vấn).
4. `done = repo.getAlertLevels(budgetId, from)`. Nếu `done` chứa `level` thì dừng.
5. `repo.addAlertLevels(budgetId, from, level === 'over' ? ['warn','over'] : ['warn'], now)` (bỏ qua mức đã có), rồi `notifier.notifyBudget(notice)` trong `try/catch`.

## 8. Hợp đồng `data`

Tệp gợi ý: `src/modules/budgets/data/budgetRepo.ts`.

```ts
export interface BudgetRepo {
  list(): Promise<Budget[]>;
  findById(id: Id): Promise<Budget | null>;
  findByCategoryAndPeriod(categoryId: Id, period: BudgetPeriod): Promise<Budget | null>;
  listByCategory(categoryId: Id): Promise<Budget[]>;
  insert(row: Budget): Promise<'created' | 'duplicate'>;      // duplicate khi trùng khóa chính
  updateLimit(id: Id, limitAmount: Vnd, updatedAt: IsoTimestamp): Promise<boolean>;
  remove(id: Id): Promise<boolean>;                            // xóa cứng; cảnh báo xóa theo
  getAlertLevels(budgetId: Id, periodStart: IsoDate): Promise<AlertLevel[]>;
  addAlertLevels(budgetId: Id, periodStart: IsoDate, levels: AlertLevel[], at: IsoTimestamp): Promise<void>;
  clearAlerts(budgetId: Id, periodStart: IsoDate): Promise<void>;
}
```

| Phương thức | SQL |
|---|---|
| `list` | `SELECT * FROM budgets ORDER BY created_at, id` (logic sắp xếp lại theo BR-F04-16) |
| `findByCategoryAndPeriod` | `SELECT * FROM budgets WHERE category_id = :c AND period = :p` |
| `insert` | `INSERT INTO budgets(...)`. Trùng khóa chính → `'duplicate'`. Trùng `UNIQUE (category_id, period)` → lỗi miền `BUDGET_EXISTS` (xem `01-data-model.md` mục 6) |
| `getAlertLevels` | `SELECT level FROM budget_alerts WHERE budget_id = :b AND period_start = :s` |
| `addAlertLevels` | một giao dịch SQLite: `INSERT OR IGNORE INTO budget_alerts(budget_id, period_start, level, notified_at) VALUES (...)` cho từng mức |
| `clearAlerts` | `DELETE FROM budget_alerts WHERE budget_id = :b AND period_start = :s` |
| `remove` | `DELETE FROM budgets WHERE id = :id` |

Truy vấn tổng chi nằm ở module `transactions` (`TransactionsApi.sumExpenseForCategory`, xem `F05` mục 8 phần `TransactionsApi`):

```sql
SELECT COALESCE(SUM(amount), 0) FROM transactions
WHERE kind = 'expense' AND deleted_at IS NULL AND category_id = :category_id
  AND occurred_on BETWEEN :from AND :to;
```

Bảng kiểm tra truy vấn (đã chạy trong SQLite với DDL thật; dữ liệu ở BR-F04-02):

| Truy vấn | Kết quả |
|---|---|
| `Ăn uống`, `2026-11-01`…`2026-11-30` | 2.400.999 (loại 31/10, 01/12, khoản đã xóa, hạng mục khác, thu nhập, chuyển ví) |
| `Ăn uống`, `2026-11-23`…`2026-11-29` | 1.400.000 |
| hạng mục không có giao dịch | 0 (`COALESCE`) |
| Thêm ngân sách thứ hai cùng (`cat_food`, `month`) | Lỗi `UNIQUE constraint failed: budgets.category_id, budgets.period` |
| `INSERT OR IGNORE` cùng (`b1`, `2026-11-01`, `warn`) lần hai | 0 dòng được thêm; thêm `over` thì có hai dòng `over`, `warn` |
| Xóa ngân sách có dòng cảnh báo (kết nối bật `foreign_keys`) | `budget_alerts` còn 0 dòng |

## 9. Trường hợp biên và xử lý lỗi

| Tình huống | Hành vi |
|---|---|
| Hạn mức 1đ và chi 1đ | `percent = 100`, `level = warn`; chi 2đ → `over` |
| Hạng mục bị lưu trữ giữa lúc mở biểu mẫu thêm | Lúc lưu: `CATEGORY_ARCHIVED` |
| Hai giao dịch chi cùng lúc cùng vượt ngưỡng | Dòng cảnh báo khóa chính chặn lần hai; chỉ một thông báo |
| Giao dịch ngày tương lai (không có, DEC-27) | Không xảy ra |
| Định kỳ tự ghi nhiều khoản cùng lúc (F06) | Mỗi khoản phát một `onChanged`; mỗi sự kiện đánh giá, nhưng cảnh báo theo BR-F04-12 chỉ gửi một thông báo cho mỗi mức |
| Thông báo bị người dùng tắt ở hệ điều hành | Dòng cảnh báo vẫn ghi; thanh tiến độ trong app vẫn đúng (xem `11-notifications-and-background.md`) |
| `onChanged` đến khi hôm nay đã sang kỳ mới | Đánh giá theo kỳ chứa `Clock.today()`, không theo kỳ lúc giao dịch ghi |
| Xóa ngân sách rồi tạo lại cùng (hạng mục, kỳ) | Ngân sách mới có `id` mới, không có dòng cảnh báo; có thể báo lại trong kỳ hiện tại |
| Hoàn tác xóa giao dịch chi (`restore`) | `onChanged` `restore` có `after`; đánh giá như thêm mới |
| Đổi hạng mục giao dịch (F02 `changeCategory`) | `onChanged` `update` có `before` và `after` khác hạng mục; đánh giá cả hai |
| Ngân sách của hạng mục chi nhưng hạng mục bị sửa thành loại khác | Không xảy ra: không đổi `kind` hạng mục (BR-F02-04) |

## 10. Phụ thuộc module và kiểm tra vòng

| Mã nguồn | Phụ thuộc | Cách dùng | Luật |
|---|---|---|---|
| `budgets/logic` | `@/core`; `budgets/data`, `budgets/types`; `@/modules/transactions` (qua `index.ts`) | `TransactionsApi.getCategory`, `sumExpenseForCategory`; kiểu `TransactionChangeEvent` | 4, 6 |
| `budgets/data` | `@/core`, `@/infra` | SQLite | 5 |
| `budgets/ui` | `@/core`, `@/shared`; `budgets/logic`; `@/modules/transactions` | SCR-40, SCR-41; ô chọn hạng mục `CategoryPicker` | 3, 6 |
| Thông báo | `infra` cài `BudgetNotifier`; chỗ ghép (PRP-10) truyền vào | không import `infra` ở `logic` | 4 |

Chiều phụ thuộc: `budgets → transactions → wallets`. `transactions` không import `budgets`; nó phát `onChanged`, chỗ ghép đăng ký `budgetService.onTransactionChanged` làm người nhận (`00-overview.md` mục 5.6). Không có vòng (luật 7).

`TransactionsApi` (xuất ở `@/modules/transactions` `index.ts`, mô tả đầy đủ ở `00-overview.md` mục 5.5.1):

```ts
export interface TransactionsApi {
  getCategory(id: Id): Promise<Category | null>;
  listCategories(kind: CategoryKind, opts?: { includeArchived?: boolean }): Promise<Category[]>;
  sumExpenseForCategory(categoryId: Id, range: DateRange): Promise<Vnd>;
  // các hàm khác dùng ở F05, F06: xem F05 mục 7, F06 mục 7
}
```

## 11. Tiêu chí chấp nhận

| Mã | Tiêu chí (Given / When / Then) |
|---|---|
| AC-F04-01 | **Given** chưa có ngân sách, **when** mở SCR-40, **then** hiện "Chưa có ngân sách. Đặt hạn mức để được cảnh báo khi chi tiêu gần hết." |
| AC-F04-02 | **Given** SCR-41, **when** chọn `Ăn uống`, kỳ Tháng, hạn mức 3.000.000, **Lưu**, **then** SCR-40 hiện ngân sách với "0đ / 3.000.000đ · 0%" |
| AC-F04-03 | **Given** `Ăn uống` đã có ngân sách tháng, **when** thêm ngân sách tháng nữa cho `Ăn uống`, **then** hiện "Hạng mục này đã có ngân sách cho kỳ đó." |
| AC-F04-04 | **Given** `Ăn uống` có ngân sách tháng, **when** thêm ngân sách tuần cho `Ăn uống`, **then** lưu thành công, SCR-40 có hai dòng |
| AC-F04-05 | **Given** hạn mức rỗng, **when** **Lưu**, **then** hiện "Vui lòng nhập hạn mức." |
| AC-F04-06 | **Given** ngân sách tháng 3.000.000 và đã chi 2.399.999, **when** ghi thêm một khoản chi 1 đồng `Ăn uống`, **then** hiện đúng một thông báo "Ngân sách Ăn uống" nội dung "Đã dùng 80% (2.400.000đ/3.000.000đ) trong tháng này." |
| AC-F04-07 | **Given** đã báo mức 80%, **when** ghi thêm khoản chi vẫn dưới 100%, **then** không có thông báo mới |
| AC-F04-08 | **Given** ngân sách và đã chi 2.000.000, **when** ghi một khoản 1.600.000, **then** có đúng một thông báo "vượt hạn mức" (không có thêm thông báo 80%) |
| AC-F04-09 | **Given** chi đúng bằng hạn mức 3.000.000, **when** xem SCR-40, **then** hiện 100% và nhãn "Sắp hết", chưa phải "Vượt hạn mức" |
| AC-F04-10 | **Given** đã vượt, **when** xóa giao dịch làm chi tụt xuống 60% rồi hoàn tác, **then** không có thêm thông báo |
| AC-F04-11 | **Given** đã báo 80% và 100% ở hạn mức 3.000.000, **when** sửa hạn mức thành 5.000.000 (chi 3.750.000 = 75%), **then** không có thông báo; khi chi tiếp tới 4.000.000 thì có thông báo 80% |
| AC-F04-12 | **Given** sửa một giao dịch ngày kỳ trước, **when** lưu, **then** không có đánh giá và không thông báo cho kỳ hiện tại |
| AC-F04-13 | **Given** tắt "Cảnh báo ngân sách" ở cài đặt, **when** chi vượt hạn mức, **then** không có thông báo, nhưng SCR-40 hiện "Vượt hạn mức" |
| AC-F04-14 | **Given** ngân sách `Ăn uống` đã chi 2.550.000/3.000.000, **when** đổi hạng mục một khoản chi 100.000 từ `Ăn uống` sang `Di chuyển`, **then** SCR-40 hiện `Ăn uống` 2.450.000 (81%) và `Di chuyển` tăng 100.000 |
| AC-F04-15 | **Given** chuyển ví 1.000.000đ trong kỳ, **when** xem tiến độ mọi ngân sách, **then** không đổi |
| AC-F04-16 | **Given** SCR-41 khi sửa, **when** bấm **Xem giao dịch trong kỳ**, **then** mở SCR-12 chỉ có chi của hạng mục đó trong kỳ |
| AC-F04-17 | **Given** SCR-41, **when** bấm **Xóa ngân sách** rồi **Xóa**, **then** ngân sách biến mất, giao dịch còn nguyên |
| AC-F04-18 | **Given** chế độ máy bay, **when** thêm ngân sách và ghi chi, **then** thông báo cục bộ vẫn hiện |

## 12. Test case cho `core` và `logic`

Các giá trị ngày và ngưỡng đã kiểm bằng một bản cài đặt tham chiếu viết nhanh bằng JavaScript (Node 22); truy vấn đã kiểm bằng SQLite (mục 8). TC của dịch vụ là kỳ vọng thiết kế dùng repo giả.

### 12.1 `core/date.ts`: `periodRange`, `daysLeftInPeriod`

| TC | Hàm | Input | Kết quả |
|---|---|---|---|
| TC-F04-01 | `periodRange('week', d)` | `2026-11-26` (thứ Năm) | `2026-11-23` … `2026-11-29` |
| TC-F04-02 | `periodRange('week', d)` | `2026-11-29` (Chủ nhật) | `2026-11-23` … `2026-11-29` |
| TC-F04-03 | `periodRange('week', d)` | `2026-11-23` (thứ Hai) | `2026-11-23` … `2026-11-29` |
| TC-F04-04 | `periodRange('week', d)` | `2026-01-01` (thứ Năm, tuần giao năm) | `2025-12-29` … `2026-01-04` |
| TC-F04-05 | `periodRange('month', d)` | `2026-11-26` | `2026-11-01` … `2026-11-30` |
| TC-F04-06 | `periodRange('month', d)` | `2028-02-10` (năm nhuận) | `2028-02-01` … `2028-02-29` |
| TC-F04-07 | `daysLeftInPeriod` | `today = 2026-11-26`, `periodEnd = 2026-11-30` | `5` |
| TC-F04-08 | `daysLeftInPeriod` | `today = 2026-11-26`, `periodEnd = 2026-11-29` | `4` |
| TC-F04-09 | `daysLeftInPeriod` | `today = periodEnd` | `1` |

### 12.2 `core/budget.ts`: `budgetPercent`, `budgetLevel` (hạn mức 3.000.000)

| TC | Hàm | `spent` | Kết quả |
|---|---|---|---|
| TC-F04-10 | `budgetPercent` | 0 | 0 |
| TC-F04-11 | `budgetPercent` | 2.999.999 | 99 |
| TC-F04-12 | `budgetPercent` | 3.000.000 | 100 |
| TC-F04-13 | `budgetPercent` | 3.750.000 | 125 |
| TC-F04-14 | `budgetPercent` | 2.550.000 | 85 |
| TC-F04-15 | `budgetLevel` | 2.399.999 | `null` |
| TC-F04-16 | `budgetLevel` | 2.400.000 | `'warn'` (đúng 80%) |
| TC-F04-17 | `budgetLevel` | 3.000.000 | `'warn'` (đúng 100%) |
| TC-F04-18 | `budgetLevel` | 3.000.001 | `'over'` |
| TC-F04-19 | `budgetLevel` | 0 | `null` |
| TC-F04-20 | `budgetLevel` (hạn mức 1) | `spent = 1` | `'warn'` |
| TC-F04-21 | `budgetLevel` (hạn mức 1) | `spent = 2` | `'over'` |
| TC-F04-22 | `budgetLevel` (hạn mức 99.999.999.999) | `spent = 79.999.999.999` | `null` (79.999.999.999 × 100 < 99.999.999.999 × 80) |

### 12.3 `logic/validateBudget.ts` và `budgetService` (repo giả; hôm nay `2026-11-26`; đồng hồ `2026-11-26T03:00:00.000Z`)

Dữ liệu cơ sở: hạng mục chi `cat_food` (`Ăn uống`), `cat_transport`, `cat_old` (đã lưu trữ), hạng mục thu `cat_salary`; chưa có ngân sách. `sumExpenseForCategory` giả trả theo bảng ở BR-F04-02.

| TC | Hành động | Kết quả kỳ vọng |
|---|---|---|
| TC-F04-23 | `create` `{id:'b1', categoryId:'cat_food', period:'month', limitAmount:3000000}` | `ok`; `BudgetStatus`: `periodStart='2026-11-01'`, `periodEnd='2026-11-30'`, `daysLeft=5`, `spent=2400999`, `remaining=599001`, `percent=80`, `level='warn'` |
| TC-F04-24 | `create` với `categoryId = null` | `fields.categoryId.code='BUDGET_CATEGORY_REQUIRED'` |
| TC-F04-25 | `create` với `categoryId='cat_salary'` | `fields.categoryId.code='CATEGORY_KIND_MISMATCH'` |
| TC-F04-26 | `create` với `categoryId='cat_old'` | `fields.categoryId.code='CATEGORY_ARCHIVED'` |
| TC-F04-27 | `create` với hạng mục không có | `fields.categoryId.code='CATEGORY_NOT_FOUND'` |
| TC-F04-28 | `create` lần hai cùng (`cat_food`, `month`) | `fields.categoryId.code='BUDGET_EXISTS'` |
| TC-F04-29 | `create` (`cat_food`, `week`, 700000) khi đã có (`cat_food`, `month`) | `ok` |
| TC-F04-30 | `create` với `limitAmount = null` | `fields.limitAmount.code='BUDGET_LIMIT_REQUIRED'` |
| TC-F04-31 | `create` với `limitAmount = 0` | `BUDGET_LIMIT_NOT_POSITIVE` |
| TC-F04-32 | `create` với `limitAmount = 100000000000` | `BUDGET_LIMIT_TOO_LARGE` |
| TC-F04-33 | `create` với `period = 'year'` | `fields.period.code='BUDGET_PERIOD_INVALID'` |
| TC-F04-34 | `create` với `categoryId=null`, `limitAmount=0`, `period='x'` | ba khóa `categoryId`, `period`, `limitAmount` cùng có lỗi |
| TC-F04-35 | `create` khi repo `insert` trả `'duplicate'` | `ok` với bản đã có; không đánh giá lại |
| TC-F04-36 | `get('khong_co')` | `BUDGET_NOT_FOUND`, message "Ngân sách không còn tồn tại." |
| TC-F04-37 | `list()` với: `Giải trí` tháng 125%, `Ăn uống` tháng 85%, `Di chuyển` tháng 40%, `Ăn uống` tuần 50% | thứ tự: `Giải trí` (tháng), `Ăn uống` (tháng), `Di chuyển` (tháng), `Ăn uống` (tuần) |
| TC-F04-38 | `list()` với hai ngân sách tháng cùng 50%: `Đi chơi`, `Di chuyển` | `Di chuyển`, `Đi chơi` (thứ tự tiếng Việt) |
| TC-F04-39 | `remove('b1')` | `ok`; repo `remove` gọi một lần |
| TC-F04-40 | `remove('khong_co')` | `BUDGET_NOT_FOUND` |
| TC-F04-41 | `updateLimit('b1', {limitAmount: 5000000})` khi `spent = 3750000` và đã có dòng `warn`, `over` kỳ `2026-11-01` | `ok`; `clearAlerts('b1','2026-11-01')` gọi 1 lần; `percent=75`, `level=null`; `notifier` không gọi |
| TC-F04-42 | `updateLimit` rồi `spent` tăng lên 4.000.000 và `onTransactionChanged` | `notifyBudget` gọi 1 lần với `level='warn'`, `percent=80` |
| TC-F04-43 | `updateLimit('b1', {limitAmount: 0})` | `fields.limitAmount.code='BUDGET_LIMIT_NOT_POSITIVE'`; `clearAlerts` không gọi |

### 12.4 `onTransactionChanged` (hạn mức tháng 3.000.000, `Ăn uống`; hôm nay `2026-11-26`)

Mỗi dòng: trạng thái trước → sự kiện → kết quả. `Snapshot(c, d, a)` là `{kind:'expense', categoryId:c, occurredOn:d, amount:a}`.

| TC | Tình huống | Kết quả kỳ vọng |
|---|---|---|
| TC-F04-44 | `spent` sau sự kiện = 2.450.000; chưa có dòng cảnh báo; `create` `after=Snapshot('cat_food','2026-11-26',50000)` | `addAlertLevels('b1','2026-11-01',['warn'])` 1 lần; `notifyBudget` 1 lần: `level='warn'`, `percent=81`, `spent=2450000`, `limit=3000000`, `categoryName='Ăn uống'`, `period='month'` |
| TC-F04-45 | như TC-F04-44 nhưng đã có dòng `warn`; `spent = 2.700.000` | không gọi `addAlertLevels`, không gọi `notifyBudget` |
| TC-F04-46 | `spent` sau sự kiện = 3.600.000; chưa có dòng nào | `addAlertLevels(..., ['warn','over'])`; `notifyBudget` 1 lần với `level='over'`, `percent=120` |
| TC-F04-47 | `spent = 3.600.000`; đã có dòng `warn` | `addAlertLevels(..., ['warn','over'])` (mức đã có bị bỏ qua ở repo); `notifyBudget` 1 lần `over` |
| TC-F04-48 | `spent = 3.600.000`; đã có cả `warn` và `over` | không thông báo |
| TC-F04-49 | `spent = 1.800.000` (60%) | không ghi, không thông báo |
| TC-F04-50 | `after = Snapshot('cat_food','2026-10-05',50000)` (kỳ trước) | không gọi `sumExpenseForCategory`, không thông báo |
| TC-F04-51 | `after = {kind:'income', ...}` | bỏ qua |
| TC-F04-52 | `after = {kind:'transfer_out', ...}` | bỏ qua |
| TC-F04-53 | `update` với `before = Snapshot('cat_food', ...)`, `after = Snapshot('cat_transport', ...)` cả hai trong tháng này; mỗi hạng mục có ngân sách | đánh giá ngân sách của cả hai hạng mục |
| TC-F04-54 | `remove` với `before = Snapshot('cat_food','2026-11-10',...)`, `after = null`; `spent` sau đó 1.000.000 | đánh giá, không có mức, không thông báo |
| TC-F04-55 | `restore` với `after = Snapshot(...)` làm `spent = 2.500.000` | đánh giá như thêm mới: báo `warn` nếu chưa có dòng |
| TC-F04-56 | `settings.get('budget_alerts_enabled') = '0'`, `spent = 3.600.000` | không gọi `sumExpenseForCategory`, không ghi, không thông báo |
| TC-F04-57 | `notifyBudget` ném lỗi | `onTransactionChanged` không ném; dòng cảnh báo đã ghi |
| TC-F04-58 | `Ăn uống` có cả ngân sách tuần (700.000) và tháng; giao dịch 1.400.000 ngày `2026-11-26` | đánh giá cả hai: tuần `over` (200%), tháng theo `spent` tháng; mỗi ngân sách một thông báo riêng |
| TC-F04-59 | giao dịch ngày `2026-11-02` (trong tháng, ngoài tuần hiện tại) | đánh giá ngân sách tháng; bỏ qua ngân sách tuần |
| TC-F04-60 | sự kiện đến khi `Clock.today()` là `2026-12-01` cho giao dịch ngày `2026-11-30`; hạng mục có ngân sách tháng và ngân sách tuần | ngân sách tháng (kỳ `2026-12-01`…`2026-12-31`): bỏ qua; ngân sách tuần (kỳ `2026-11-30`…`2026-12-06` chứa ngày đó): đánh giá |
| TC-F04-61 | lỗi repo ném trong lúc đánh giá | không ném ra ngoài `onTransactionChanged` |

## 13. Phi chức năng riêng

| Mã | Yêu cầu | Số đo (dự kiến) |
|---|---|---|
| REQ-F04-NFR-01 | Mở SCR-40 với 20 ngân sách và 50.000 giao dịch | ≤ 300 ms |
| REQ-F04-NFR-02 | Đánh giá cảnh báo sau khi lưu giao dịch (chạy nền, không chặn màn hình xác nhận) | ≤ 200 ms, không làm chậm "đã lưu" của F01 (≤ 300 ms, REQ-NFR-05) |
| REQ-F04-NFR-03 | Không báo trùng | Mỗi (ngân sách, kỳ, mức) tối đa một thông báo, kể cả khi hai đánh giá chạy gần nhau (khóa chính `budget_alerts`) |
| REQ-F04-NFR-04 | Chạy ngoại tuyến | Không có lời gọi mạng |

## 14. Câu hỏi mở và quyết định mặc định

| Mã | Câu hỏi | Mặc định đang dùng |
|---|---|---|
| OQ-12 | Người dùng có cần ngân sách tổng (mọi chi tiêu) không? | Không (DEC-14); đề xuất thêm sau nếu giảng viên yêu cầu |
| OQ-13 | Có cần thông báo nhắc cuối kỳ ("còn 3 ngày, đã chi 70%")? | Không, ngoài danh sách tính năng |
| DEC-14, 15, 35, 46, 47, 48, 49 | Ngân sách thường trực; chống báo lặp; hạng mục đã lưu trữ; ghi dòng cảnh báo trước khi gửi; chỗ ghép onChanged; chỉ sửa hạn mức; đổi hạn mức xóa cảnh báo kỳ hiện tại | Xem `02-decisions.md` |
