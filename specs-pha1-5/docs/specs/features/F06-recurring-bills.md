# F06 — Giao dịch định kỳ và nhắc hóa đơn

> Đường dẫn: `docs/specs/features/F06-recurring-bills.md` · Pha 3 · Module: `recurring` (phụ thuộc `transactions` và `wallets`).
> Đọc trước: `00-overview.md` (mục 5.5, 5.6), `01-data-model.md` (bảng `recurring_rules`, `transactions.recurring_*`), `02-decisions.md` (DEC-16, 27, 50, 54, 55, 56, 57), `F01-manual-transaction.md`, `F03-wallets-transfers.md`, `11-notifications-and-background.md` (cách chạy bù và giới hạn Android).

## 1. Mục tiêu và nỗi đau giải quyết

**Mục tiêu.** Người dùng khai báo một khoản thu/chi lặp lại một lần (tiền nhà, internet, lương, đăng ký tháng). Ứng dụng tự ghi giao dịch đúng ngày (chế độ `auto`) hoặc nhắc trước hạn để người dùng bấm "Đã trả" (chế độ `remind`).

**Nỗi đau (định tính, từ khảo sát đối thủ của nhóm):** quên đóng hóa đơn, quên ghi khoản lặp lại nên báo cáo thiếu. Số liệu khảo sát chưa được cung cấp (PRP-09), nên tệp này không trích số liệu nào.

| Mã | Yêu cầu |
|---|---|
| REQ-F06-01 | Tạo quy tắc: tên, thu/chi, ví, hạng mục, số tiền, ghi chú, tần suất (tuần, tháng, năm), ngày bắt đầu, ngày kết thúc (tùy chọn), chế độ (`auto`/`remind`), số ngày nhắc trước |
| REQ-F06-02 | Sửa, tạm dừng, tiếp tục, xóa quy tắc |
| REQ-F06-03 | Chế độ `auto`: tự ghi giao dịch cho mỗi kỳ đến hạn, kể cả các kỳ đã lỡ khi app không được mở (chạy bù, tối đa 60 kỳ mỗi quy tắc mỗi lần) |
| REQ-F06-04 | Chế độ `remind`: nhắc bằng thông báo cục bộ trước hạn; người dùng bấm **Đã trả** để ghi hoặc **Bỏ qua kỳ này** |
| REQ-F06-05 | Không bao giờ ghi trùng một kỳ, dù mở app nhiều lần hoặc bị ngắt giữa chừng |
| REQ-F06-06 | Xem danh sách quy tắc, kỳ tới, và danh sách việc cần xử lý (đã đến hạn hoặc trong cửa sổ nhắc) |

## 2. Trong phạm vi / ngoài phạm vi

| Trong phạm vi | Ngoài phạm vi (non-goals) |
|---|---|
| Tần suất `weekly`, `monthly`, `yearly` (DEC-16) | Hàng ngày; tần suất tùy chỉnh ("mỗi 2 tuần"); ngày làm việc |
| Chạy bù khi mở app (DEC-16, `11-notifications-and-background.md`) | Chạy nền đúng giờ khi app đóng (Android không đảm bảo) |
| Nhắc trước hạn bằng thông báo cục bộ | Thông báo qua máy chủ; nhắc lặp lại nhiều lần mỗi ngày |
| Ghi giao dịch thu/chi qua `TransactionsApi` | Chuyển ví định kỳ |
| Sửa số tiền của một kỳ sau khi ghi (dùng F01) | Số tiền thay đổi theo kỳ (ví dụ tiền điện): người dùng dùng chế độ `remind` rồi sửa giao dịch ở F01 |

## 3. Dữ liệu liên quan

Bảng `recurring_rules` (DDL ở `01-data-model.md` mục 3) và các cột `transactions.source = 'recurring'`, `recurring_rule_id`, `recurring_due_on` (chỉ mục duy nhất `ux_tx_recurring_occurrence (recurring_rule_id, recurring_due_on)` chống ghi trùng một kỳ).

- `next_due_on`: kỳ **sớm nhất chưa xử lý** (con trỏ). Chỉ tiến về phía trước.
- Quy tắc xóa là xóa mềm (`deleted_at`); các giao dịch đã sinh vẫn còn và vẫn trỏ về quy tắc (khóa ngoại).
- Cài đặt dùng: `bill_reminders_enabled` (mặc định `'1'`), `reminder_hour` (mặc định `'9'`), `last_recurring_run_on` (ghi lại ngày chạy bù gần nhất, chỉ để tham khảo).

### 3.1 Trường của biểu mẫu quy tắc (SCR-61)

| Trường | Kiểu | Bắt buộc | Miền giá trị | Mặc định | Quy tắc kiểm tra | Thông báo lỗi |
|---|---|---|---|---|---|---|
| `name` | chuỗi | Có | 1 đến 40 ký tự sau chuẩn hóa | rỗng | NFC, cắt đầu cuối, gộp khoảng trắng; được phép trùng tên giữa các quy tắc | `RECURRING_NAME_REQUIRED`: "Vui lòng nhập tên." · `RECURRING_NAME_TOO_LONG`: "Tên tối đa 40 ký tự." |
| `kind` | `'expense' \| 'income'` | Có | hai giá trị | `expense` | Khóa khi sửa | |
| `walletId` | `Id` | Có | ví chưa lưu trữ | ví mặc định (DEC-33) | Tồn tại, chưa lưu trữ (trừ khi giữ nguyên khi sửa) | `WALLET_REQUIRED`: "Vui lòng chọn ví." · `WALLET_NOT_FOUND`: "Ví không còn tồn tại." · `WALLET_ARCHIVED`: "Ví này đã được lưu trữ. Vui lòng chọn ví khác." |
| `categoryId` | `Id` | Có | hạng mục cùng `kind`, chưa lưu trữ | rỗng | Tồn tại; cùng loại; chưa lưu trữ (trừ khi giữ nguyên khi sửa) | `CATEGORY_REQUIRED`: "Vui lòng chọn hạng mục." · `CATEGORY_NOT_FOUND` · `CATEGORY_KIND_MISMATCH`: "Hạng mục không phù hợp với loại giao dịch." · `CATEGORY_ARCHIVED`: "Hạng mục này đã được lưu trữ. Vui lòng chọn hạng mục khác." |
| `amount` | số nguyên đồng | Có | 1 đến 99.999.999.999 | rỗng | Luật ô tiền F01 | `AMOUNT_REQUIRED`, `AMOUNT_NOT_POSITIVE`, `AMOUNT_TOO_LARGE` (thông báo như F01) |
| `note` | chuỗi hoặc rỗng | Không | tối đa 200 ký tự | rỗng | Luật ghi chú F01 | `NOTE_TOO_LONG` |
| `frequency` | `'weekly' \| 'monthly' \| 'yearly'` | Có | ba giá trị | `monthly` | Phải thuộc danh sách | `RECURRING_FREQUENCY_INVALID`: "Tần suất không hợp lệ." |
| `startOn` | `IsoDate` | Có | từ hôm nay − 366 ngày đến hôm nay + 3.650 ngày (dự kiến) | hôm nay | Ngày thật | `DATE_INVALID`: "Ngày không hợp lệ." · `RECURRING_START_TOO_OLD`: "Ngày bắt đầu không được trước hơn 1 năm." · `RECURRING_START_TOO_FAR`: "Ngày bắt đầu tối đa 10 năm tới." |
| `endOn` | `IsoDate` hoặc rỗng | Không | ≥ `startOn` | rỗng (không kết thúc) | Ngày thật; không trước `startOn` | `DATE_INVALID` · `RECURRING_END_BEFORE_START`: "Ngày kết thúc phải sau hoặc bằng ngày bắt đầu." |
| `mode` | `'auto' \| 'remind'` | Có | hai giá trị | `remind` | Phải thuộc danh sách | `RECURRING_MODE_INVALID`: "Chế độ không hợp lệ." |
| `remindDaysBefore` | số nguyên | Có khi `mode = 'remind'` | 0 đến 7 | 1 | Số nguyên trong khoảng | `RECURRING_REMIND_INVALID`: "Số ngày nhắc trước từ 0 đến 7." |
| `id` | `Id` | Có (do `ui` tạo) | | tạo khi mở biểu mẫu thêm | Chống lưu hai lần | |

Với `mode = 'auto'`, `remindDaysBefore` không dùng và lưu giá trị 1 (cột có `DEFAULT 1`, không `NULL`).

### 3.2 Hằng số (đặt ở `src/core/recurrence.ts`)

```ts
export const MAX_CATCHUP_PER_RULE = 60;          // DEC-16
export const MAX_ACTIVE_RULES = 50;              // dự kiến
export const START_MAX_PAST_DAYS = 366;          // dự kiến
export const START_MAX_FUTURE_DAYS = 3650;       // dự kiến
export const REMINDER_LOOKAHEAD = 3;             // số kỳ tới được lên lịch nhắc cho mỗi quy tắc
export const MAX_SCHEDULED_REMINDERS = 50;       // trần tổng số thông báo đã lên lịch
```

### 3.3 Kiểu TypeScript (`src/modules/recurring/types.ts`)

```ts
export interface CreateRecurringInput {
  id: Id; name: string; kind: CategoryKind;
  walletId: Id | null; categoryId: Id | null; amount: number | null; note: string | null;
  frequency: Frequency; startOn: string; endOn: string | null;
  mode: RecurringMode; remindDaysBefore: number;
}
export type UpdateRecurringInput = Omit<CreateRecurringInput, 'id' | 'kind'>;

export type RuleStatus = 'active' | 'paused' | 'finished';
export interface RecurringRuleView {
  rule: RecurringRule;
  status: RuleStatus;                       // BR-F06-09
  needsFix: boolean;                        // ví hoặc hạng mục đã lưu trữ (BR-F06-12)
  walletName: string; categoryName: string; categoryIcon: string; categoryColor: string;
}
export interface DueItem {                  // việc cần xử lý của quy tắc remind
  ruleId: Id; name: string; kind: CategoryKind; amount: Vnd;
  dueOn: IsoDate;                           // kỳ sớm nhất chưa xử lý
  daysUntil: number;                        // dueOn - today; âm khi quá hạn
  extraPending: number;                     // số kỳ đã đến hạn nữa phía sau dueOn (tối đa 12)
}
export interface ProcessSummary { createdCount: number; rulesProcessed: number; rulesNeedFix: number; rulesFailed: number }

export interface ReminderPlan {             // gửi cho ReminderScheduler
  key: string;                              // `bill:${ruleId}:${dueOn}`
  fireOn: IsoDate; hour: number;            // giờ địa phương
  title: string; body: string;
}
export interface ReminderScheduler { replaceAll(plans: ReminderPlan[]): Promise<void> }   // infra cài đặt
```

Ở `src/modules/transactions/types.ts` (phần F06, xuất qua `TransactionsApi`):

```ts
export interface RecurringDraft {
  ruleId: Id; dueOn: IsoDate; occurredOn: IsoDate;          // occurredOn = dueOn (auto) hoặc min(dueOn, hôm nay) (Đã trả)
  kind: CategoryKind; walletId: Id; categoryId: Id; amount: Vnd; note: string | null;
}
export interface RecurringBatchResult { createdIds: Id[]; skipped: number }   // skipped: kỳ đã có (trùng)
```

## 4. Quy tắc nghiệp vụ

Ví dụ dùng chung: hôm nay `2026-11-26` (thứ Năm).

| Mã | Điều kiện | Hành vi | Ngoại lệ | Ví dụ số |
|---|---|---|---|---|
| BR-F06-01 | Ngày của kỳ thứ n (n = 0, 1, 2, …) | Tính từ `startOn`, không cộng dồn từ kỳ trước. `weekly`: `addDays(startOn, 7n)`. `monthly`: `addMonthsClamped(startOn, n)`. `yearly`: `addMonthsClamped(startOn, 12n)`. Hàm `occurrenceDate` ở `core` | Ngày 29–31 của tháng ngắn hơn kẹp về ngày cuối tháng; kỳ sau trở lại đúng ngày gốc | Từ `2026-01-31` hàng tháng: `01-31`, `02-28`, `03-31`, `04-30`, `05-31`. Từ `2028-02-29` hàng năm: `2028-02-29`, `2029-02-28`, `2030-02-28`, `2031-02-28`, `2032-02-29`. Từ `2026-11-02` hàng tuần: `11-02`, `11-09`, `11-16` |
| BR-F06-02 | Kỳ kế tiếp | `nextOccurrence(startOn, frequency, after)` là kỳ có ngày nhỏ nhất **lớn hơn** `after` | Không | `nextOccurrence('2026-01-31','monthly','2026-02-28') = '2026-03-31'`; `nextOccurrence('2028-02-29','yearly','2029-02-28') = '2030-02-28'` |
| BR-F06-03 | Tạo quy tắc | Kiểm tra theo bảng 3.1. `next_due_on = startOn` (kể cả khi `startOn` đã qua: các kỳ đã qua sẽ được chạy bù ở chế độ `auto`, hoặc hiện là việc cần xử lý ở chế độ `remind`). Tối đa 50 quy tắc chưa xóa (dự kiến), vượt → `RECURRING_LIMIT`: "Tối đa 50 giao dịch định kỳ. Hãy xóa bớt quy tắc không dùng." | Ngày bắt đầu ngoài khoảng cho phép → lỗi ở bảng 3.1 | `startOn = 2026-08-31`, hàng tháng, `auto`: `next_due_on = 2026-08-31`; khi mở app sẽ ghi 3 giao dịch (31/08, 30/09, 31/10) |
| BR-F06-04 | Chạy bù chế độ `auto` (`processDue(today)`) | Với mỗi quy tắc `auto` chưa xóa, chưa tạm dừng, ví và hạng mục còn dùng được: lấy các kỳ từ `next_due_on` có ngày ≤ `today` và ≤ `endOn` (nếu có), tối đa 60 kỳ. Ghi **một lô** giao dịch qua `TransactionsApi.createRecurringBatch`; sau đó đặt `next_due_on` = kỳ kế tiếp sau kỳ cuối đã lấy | Còn quá 60 kỳ: phần còn lại xử lý ở lần mở app sau (con trỏ dừng ở kỳ thứ 61). Một quy tắc lỗi không làm hỏng quy tắc khác | Hàng tháng từ `2026-08-31`, `next_due_on = 2026-08-31`, hôm nay `2026-11-26`: lấy `08-31`, `09-30`, `10-31`; ghi 3 giao dịch; `next_due_on = 2026-11-30`. Chạy lần hai: không có kỳ nào, không ghi gì |
| BR-F06-05 | Nội dung giao dịch được ghi | `kind`, `wallet_id`, `category_id`, `amount`, `note` lấy từ quy tắc; `occurred_on = dueOn`; `source = 'recurring'`; `recurring_rule_id`; `recurring_due_on = dueOn`; `created_at = updated_at = Clock.now()`; không có thẻ | Không | Quy tắc Netflix 260.000đ, `Giải trí`, kỳ `2026-10-31` → giao dịch chi 260.000đ ngày `2026-10-31` hạng mục `Giải trí`, nguồn `recurring` |
| BR-F06-06 | Chống trùng và bị ngắt giữa chừng | Lô ghi bằng `INSERT ... ON CONFLICT DO NOTHING` trong một giao dịch SQLite; kỳ đã có (`recurring_rule_id`, `recurring_due_on` trùng) được bỏ qua và đếm vào `skipped`. Thứ tự: ghi giao dịch **trước**, đặt `next_due_on` **sau** (DEC-50). Nếu app bị đóng giữa hai bước, lần chạy sau lấy lại cùng kỳ, các kỳ đã ghi bị bỏ qua, rồi con trỏ tiến tới | Không | Chạy bù ghi 3 giao dịch nhưng chưa kịp đặt `next_due_on`: lần sau lấy lại 3 kỳ, `createdIds = []`, `skipped = 3`, con trỏ tiến tới `2026-11-30` |
| BR-F06-07 | Giao dịch tự ghi bị người dùng xóa | Vẫn xóa mềm như mọi giao dịch (F01). Kỳ đó **không** được tạo lại, vì con trỏ đã tiến và chỉ mục duy nhất vẫn giữ dòng đã xóa mềm | Không | Xóa giao dịch Netflix ngày `2026-10-31`; mở app: không tạo lại |
| BR-F06-08 | Chế độ `remind`: việc cần xử lý | Quy tắc `remind` chưa xóa, chưa tạm dừng, chưa kết thúc, có `dueOn − remindDaysBefore ≤ today` (với `dueOn = next_due_on`) hiện trong danh sách "Cần xử lý". `daysUntil = daysBetween(today, dueOn)`. `extraPending` là số kỳ nữa có ngày ≤ `today` (tối đa 12) | Quy tắc `auto` không bao giờ có việc cần xử lý | Tiền nhà hàng tháng ngày 28, nhắc trước 2 ngày: ngày `2026-11-25` chưa hiện; ngày `2026-11-26` hiện "Còn 2 ngày"; ngày `2026-12-01` hiện "Quá hạn 3 ngày" |
| BR-F06-09 | Trạng thái quy tắc | `paused` nếu `paused_at` có giá trị. Ngược lại `finished` nếu `end_on` có và `next_due_on > end_on`. Ngược lại `active` | Không | Hàng tháng từ `2026-01-31`, `end_on = 2026-04-30`: sau khi xử lý kỳ `04-30`, `next_due_on = 2026-05-31` > `end_on` → `finished` |
| BR-F06-10 | **Đã trả** (`confirmPaid(ruleId)`) | Chỉ cho quy tắc `remind` hoạt động có kỳ trong cửa sổ nhắc hoặc quá hạn. Ghi một giao dịch cho `next_due_on` với `occurredOn = min(dueOn, hôm nay)` (không ghi ngày tương lai, DEC-27), `recurring_due_on = dueOn`; rồi `next_due_on` tiến một kỳ. Số tiền lấy từ quy tắc; muốn khác thì sửa giao dịch ở F01 | Kỳ đã có giao dịch (bấm hai lần): trả thành công, vẫn tiến con trỏ một lần duy nhất | Tiền nhà 3.500.000đ, `dueOn = 2026-11-28`, hôm nay `2026-11-26`: ghi chi 3.500.000đ ngày `2026-11-26`, `recurring_due_on = 2026-11-28`; `next_due_on = 2026-12-28`. Nếu quá hạn (hôm nay `2026-12-01`, `dueOn = 2026-11-28`): `occurredOn = 2026-11-28` |
| BR-F06-11 | **Bỏ qua kỳ này** (`skipOccurrence(ruleId)`) | Chỉ tiến `next_due_on` một kỳ, không ghi giao dịch | Không | `next_due_on = 2026-11-28` → `2026-12-28`; không có giao dịch mới |
| BR-F06-12 | Ví hoặc hạng mục đã lưu trữ | `needsFix = true`. Chạy bù bỏ qua quy tắc đó (không tiến con trỏ). Việc cần xử lý của quy tắc `remind` vẫn hiện nhưng nút **Đã trả** báo lỗi `RECURRING_NEEDS_FIX`: "Ví hoặc hạng mục của quy tắc này đã được lưu trữ. Hãy sửa quy tắc trước." Sửa quy tắc sang ví/hạng mục còn dùng thì lần chạy sau xử lý các kỳ tồn đọng | Không | Lưu trữ ví `MB Bank` đang dùng cho quy tắc `auto`: mở app → quy tắc hiện nhãn "Cần sửa", không ghi giao dịch |
| BR-F06-13 | Sửa quy tắc | Sửa được mọi trường trừ `kind`. Nếu `frequency` hoặc `startOn` đổi: `next_due_on = firstOccurrenceOnOrAfter(startOn mới, frequency mới, hôm nay)` (không chạy bù các kỳ cũ, DEC-54). Các trường khác đổi: giữ `next_due_on`. Các giao dịch đã ghi không đổi. Đổi `mode` từ `remind` sang `auto` thì kỳ tồn đọng được chạy bù ở lần mở app sau | Quy tắc đã xóa: `RECURRING_NOT_FOUND` | Đổi từ hàng tháng sang hàng tuần với `startOn = 2026-11-02` (thứ Hai): `next_due_on = 2026-11-30` |
| BR-F06-14 | Tạm dừng và tiếp tục | Tạm dừng: `paused_at = Clock.now()`; không chạy bù, không nhắc. Tiếp tục: `paused_at = NULL` và `next_due_on = firstOccurrenceOnOrAfter(startOn, frequency, hôm nay)` nếu `next_due_on < hôm nay`, ngược lại giữ (DEC-55): kỳ trong thời gian tạm dừng không được ghi bù | Không | Hàng tháng từ `2026-08-31`, tạm dừng khi `next_due_on = 2026-09-30`, tiếp tục ngày `2026-11-26`: `next_due_on = 2026-11-30` |
| BR-F06-15 | Xóa quy tắc | Xóa mềm: `deleted_at = Clock.now()`; có hộp xác nhận (REQ-GLB-10): "Xóa giao dịch định kỳ này? Các giao dịch đã ghi vẫn được giữ." Không hoàn tác | Không | Xóa Netflix: 3 giao dịch đã ghi còn nguyên; quy tắc biến khỏi danh sách |
| BR-F06-16 | Lên lịch nhắc | Với mỗi quy tắc `remind` hoạt động (chưa xóa, chưa tạm dừng, chưa kết thúc), lấy tối đa 3 kỳ tới (`REMINDER_LOOKAHEAD`) bắt đầu từ `next_due_on`, bỏ kỳ có ngày > `endOn`. Mỗi kỳ có `fireOn = dueOn − remindDaysBefore` ngày, giờ `reminder_hour`. Bỏ kế hoạch có (`fireOn`, `hour`) đã qua so với `Clock`. Giữ tối đa 50 kế hoạch sớm nhất. Nếu `bill_reminders_enabled = '0'` thì gửi danh sách rỗng. Gọi `ReminderScheduler.replaceAll(plans)` sau mỗi: mở app (sau chạy bù), tạo/sửa/tạm dừng/tiếp tục/xóa quy tắc, **Đã trả**, **Bỏ qua**, đổi cài đặt nhắc | Không | Tiền nhà `next_due_on = 2026-11-28`, nhắc trước 2 ngày, giờ 9, bây giờ `2026-11-26 08:00`: kế hoạch `bill:r2:2026-11-28` bắn `2026-11-26 09:00`, kèm `2026-12-28` (bắn `12-26`), `2027-01-28` (bắn `01-26`) |
| BR-F06-17 | Nội dung nhắc | Tiêu đề "Nhắc thanh toán: {tên}". Nội dung: `remindDaysBefore = 0` "Hôm nay đến hạn {số tiền}."; `1` "Ngày mai đến hạn {số tiền}."; `n ≥ 2` "{n} ngày nữa đến hạn ({dd/MM}): {số tiền}." Chỉ dùng cho chế độ `remind`; thu nhập định kỳ dùng chữ "đến hạn" tương tự | Không | Tiền nhà, nhắc trước 2 ngày: "2 ngày nữa đến hạn (28/11): 3.500.000đ." |
| BR-F06-18 | Tần suất hiển thị | `weekly`: "Hàng tuần · Thứ {x}" theo thứ của `startOn` ("Chủ nhật" cho CN); `monthly`: "Hàng tháng · ngày {d}"; `yearly`: "Hàng năm · {dd/MM}" | Không | `startOn = 2026-11-02` hàng tuần → "Hàng tuần · Thứ Hai"; `2026-01-31` hàng tháng → "Hàng tháng · ngày 31" |
| BR-F06-19 | Sắp đến hạn (cho màn hình chính) | `listUpcoming(days)`: các kỳ `next_due_on` của quy tắc hoạt động (cả `auto` và `remind`) có `today < dueOn ≤ today + days`, sắp theo `dueOn` | Không | `days = 7`, hôm nay `2026-11-26`: quy tắc có `next_due_on = 2026-11-30` có mặt; `2026-12-05` không |
| BR-F06-20 | Thứ tự danh sách quy tắc | Nhóm `active` (theo `next_due_on` tăng dần, hòa thì tên theo thứ tự tiếng Việt, DEC-41), rồi `paused`, rồi `finished` | Không | `r_d` (`active`, `2026-11-28`), `r_c` (`active`, `2026-12-01`), `r_a` (`paused`), `r_b` (`finished`) → thứ tự `r_d`, `r_c`, `r_a`, `r_b` |

## 5. Luồng

### 5.1 Luồng chính: tạo nhắc đóng tiền nhà hàng tháng

| Bước | Người dùng | Hệ thống |
|---|---|---|
| 1 | Thêm → **Giao dịch định kỳ** (SCR-60) → **+ Thêm** | Mở SCR-61, tạo `id`, mặc định theo bảng 3.1 |
| 2 | Nhập tên "Tiền nhà", số tiền `3500000`, hạng mục `Nhà ở`, ví, tần suất Hàng tháng, bắt đầu `28/11/2026`, chế độ "Nhắc tôi", nhắc trước 2 ngày | Kiểm tra từng ô |
| 3 | **Lưu** | Kiểm tra; ghi quy tắc `next_due_on = 2026-11-28`; lên lịch nhắc (BR-F06-16); về SCR-60; "Đã thêm giao dịch định kỳ" |
| 4 | Ngày 26/11 đến giờ nhắc | Thông báo "Nhắc thanh toán: Tiền nhà · 2 ngày nữa đến hạn (28/11): 3.500.000đ." |
| 5 | Chạm thông báo → SCR-62 → **Đã trả** | Ghi chi 3.500.000đ ngày 26/11 (BR-F06-10); `next_due_on = 2026-12-28`; "Đã ghi giao dịch" |

### 5.2 Luồng phụ

| Mã | Tình huống | Các bước chính |
|---|---|---|
| 5.2.a | Chế độ `auto` | Chọn "Tự ghi" thay vì "Nhắc tôi"; ô "Nhắc trước" ẩn; lưu xong, mở app đúng hoặc sau ngày đến hạn thì giao dịch xuất hiện; SCR-02 hiện thanh "Đã tự ghi {n} giao dịch định kỳ" |
| 5.2.b | Tạo với ngày bắt đầu đã qua | `startOn = 31/08/2026`, `auto`: lưu xong, chạy bù ngay trong cùng lần lưu và ghi các kỳ đã qua (BR-F06-04) |
| 5.2.c | Bỏ qua kỳ | SCR-62 → **Bỏ qua kỳ này** (BR-F06-11) |
| 5.2.d | Tạm dừng và tiếp tục | SCR-61 → **Tạm dừng**; SCR-60 mục "Tạm dừng" → **Tiếp tục** (BR-F06-14) |
| 5.2.e | Xóa | SCR-61 → **Xóa** → hộp xác nhận → **Xóa** (BR-F06-15) |
| 5.2.f | Quy tắc cần sửa | SCR-60 hiện nhãn "Cần sửa: ví hoặc hạng mục đã lưu trữ" → chạm → SCR-61 chọn lại → **Lưu** |
| 5.2.g | Quá hạn nhiều kỳ | SCR-62 hiện kỳ sớm nhất kèm "+n kỳ nữa"; bấm **Đã trả** từng kỳ (mỗi lần xử lý một kỳ, sớm nhất trước) |

## 6. Màn hình

Chung: đủ 5 trạng thái (REQ-GLB-08). Tuyến (route) là tạm, chốt ở `10-navigation-and-ui.md`.

### 6.1 SCR-60 Giao dịch định kỳ

Route `app/recurring/index.tsx` (từ tab "Thêm"). `ui` thuộc `recurring`.

| Thành phần | Nội dung |
|---|---|
| Mục "Cần xử lý (n)" | Mỗi dòng một `DueItem`: tên, số tiền, "Còn {n} ngày" / "Hôm nay" / "Quá hạn {n} ngày", "+{k} kỳ nữa" nếu có; nút **Đã trả**, **Bỏ qua** (mở SCR-62 khi chạm dòng) |
| Mục "Đang chạy" | Tên, số tiền (màu chi/thu), tần suất (BR-F06-18), "Kỳ tới: {dd/MM/yyyy}", nhãn "Tự ghi" hoặc "Nhắc"; nhãn "Cần sửa" nếu `needsFix` |
| Mục "Tạm dừng" và "Đã kết thúc" | Thu gọn; chạm vào để xem hoặc tiếp tục |
| Nút | **+ Thêm giao dịch định kỳ** |

| Trạng thái | Hiển thị |
|---|---|
| Trống | "Chưa có giao dịch định kỳ. Thêm hóa đơn hoặc khoản thu lặp lại để không bao giờ quên." + **Thêm** |
| Đang tải | 3 dòng khung xám |
| Có dữ liệu | Như bảng trên; mục rỗng thì ẩn |
| Lỗi | "Không tải được giao dịch định kỳ." + **Thử lại** |
| Thành công | Thanh "Đã thêm giao dịch định kỳ" / "Đã lưu thay đổi" / "Đã tạm dừng" / "Đã tiếp tục" / "Đã xóa" / "Đã ghi giao dịch" / "Đã bỏ qua kỳ này" |

### 6.2 SCR-61 Thêm / sửa giao dịch định kỳ

| Thành phần | Nội dung |
|---|---|
| Loại | "Chi" / "Thu" (khóa khi sửa) |
| Tên, số tiền, ghi chú | Ô nhập, nhãn "Tên", "Số tiền", "Ghi chú" |
| Ví, hạng mục | Bộ chọn (`WalletPicker`, `CategoryPicker` SCR-24) |
| Tần suất | Ba lựa chọn "Hàng tuần" / "Hàng tháng" / "Hàng năm" |
| Ngày bắt đầu, ngày kết thúc | Chọn ngày (PRP-11); "Ngày kết thúc" có lựa chọn "Không kết thúc" |
| Chế độ | "Nhắc tôi" (`remind`) / "Tự ghi" (`auto`); giải thích dưới nút: "Nhắc tôi: app báo trước, bạn bấm Đã trả. Tự ghi: app tự ghi giao dịch khi đến hạn." |
| Nhắc trước | Ô số "ngày" 0–7 (chỉ hiện khi "Nhắc tôi"), mặc định 1 |
| Nút | **Lưu**; khi sửa: **Tạm dừng**/**Tiếp tục**, **Xóa** (đỏ) |

| Trạng thái | Hiển thị |
|---|---|
| Trống | Biểu mẫu thêm với mặc định |
| Đang tải | Khi sửa: khung xám |
| Có dữ liệu | Biểu mẫu điền sẵn |
| Lỗi | Lỗi dưới ô (bảng 3.1); `RECURRING_LIMIT` hiện ở đầu biểu mẫu; lỗi ghi "Không lưu được. Vui lòng thử lại."; quy tắc không còn: "Giao dịch định kỳ không còn tồn tại." và đóng |
| Thành công | Đóng màn hình, thanh thông báo ở SCR-60 |

### 6.3 SCR-62 Đến hạn (bảng trượt từ dưới)

| Thành phần | Nội dung |
|---|---|
| Nội dung | Tên, loại, số tiền, "Đến hạn {dd/MM/yyyy}", ví, hạng mục, "+{k} kỳ nữa" |
| Nút | **Đã trả** (hoặc **Đã nhận** nếu là thu), **Bỏ qua kỳ này**, **Đóng** |

| Trạng thái | Hiển thị |
|---|---|
| Trống | Không có (chỉ mở khi có kỳ) |
| Đang tải | Nút bị vô hiệu trong lúc ghi |
| Có dữ liệu | Như bảng trên |
| Lỗi | `RECURRING_NEEDS_FIX` hoặc "Không ghi được. Vui lòng thử lại."; "Giao dịch định kỳ không còn tồn tại." và đóng |
| Thành công | Đóng bảng; thanh "Đã ghi giao dịch" hoặc "Đã bỏ qua kỳ này" |

## 7. Hợp đồng `logic`

Tệp gợi ý: `src/modules/recurring/logic/{recurringService.ts, validateRecurring.ts, processDue.ts, reminderPlans.ts}`. Hàm thuần ở `core`.

```ts
export interface RecurringServiceDeps {
  repo: RecurringRepo;
  wallets: Pick<WalletsApi, 'getWallet'>;                                         // '@/modules/wallets'
  transactions: Pick<TransactionsApi, 'getCategory' | 'createRecurringBatch'>;     // '@/modules/transactions'
  scheduler: ReminderScheduler;
  settings: SettingsStore;
  clock: Clock;
}
export function createRecurringService(deps: RecurringServiceDeps): RecurringService;

export interface RecurringService {
  list(): Promise<RecurringRuleView[]>;                                 // chưa xóa; theo BR-F06-20 (xem dưới)
  get(id: Id): Promise<Result<RecurringRuleView>>;
  create(input: CreateRecurringInput): Promise<Result<RecurringRuleView>>;
  update(id: Id, input: UpdateRecurringInput): Promise<Result<RecurringRuleView>>;
  pause(id: Id): Promise<Result<void>>;
  resume(id: Id): Promise<Result<void>>;
  remove(id: Id): Promise<Result<void>>;
  processDue(): Promise<ProcessSummary>;                                // chạy bù chế độ auto (BR-F06-04); không ném lỗi theo quy tắc
  listDue(): Promise<DueItem[]>;                                        // BR-F06-08
  listUpcoming(days: number): Promise<DueItem[]>;                       // BR-F06-19 (daysUntil > 0)
  confirmPaid(ruleId: Id): Promise<Result<{ transactionId: Id | null }>>;   // null nếu kỳ đã có sẵn
  skipOccurrence(ruleId: Id): Promise<Result<void>>;
  refreshReminders(): Promise<void>;                                    // BR-F06-16
}
```

Thứ tự `list()` theo BR-F06-20.

| Hàm | Lỗi có thể xảy ra (`error.code`) |
|---|---|
| `get`, `update`, `pause`, `resume`, `remove` | `RECURRING_NOT_FOUND` ("Giao dịch định kỳ không còn tồn tại.") |
| `create` | `VALIDATION_FAILED` với `fields`: `name`, `walletId`, `categoryId`, `amount`, `note`, `frequency`, `startOn`, `endOn`, `mode`, `remindDaysBefore` (mã ở bảng 3.1); hoặc `RECURRING_LIMIT` |
| `update` | `VALIDATION_FAILED` (như `create`), `RECURRING_NOT_FOUND` |
| `confirmPaid` | `RECURRING_NOT_FOUND`, `RECURRING_NOT_REMIND` ("Chỉ quy tắc nhắc mới có nút Đã trả."), `RECURRING_NOT_DUE` ("Chưa đến thời điểm nhắc."), `RECURRING_NEEDS_FIX` (BR-F06-12), `RECURRING_FINISHED` ("Giao dịch định kỳ đã kết thúc.") |
| `skipOccurrence` | `RECURRING_NOT_FOUND`, `RECURRING_NOT_REMIND`, `RECURRING_NOT_DUE`, `RECURRING_FINISHED` |

`create` nhận `id` từ `ui`; gặp khóa chính trùng thì trả thành công với bản ghi đã có. Sau `create` và `update` thành công, nếu `mode = 'auto'` và có kỳ đến hạn thì gọi `processDue()` cho riêng quy tắc đó (để người dùng thấy giao dịch ngay), rồi `refreshReminders()`.

`processDue()` bắt mọi lỗi của từng quy tắc (ghi nhật ký, tăng `rulesFailed`) và vẫn tiếp tục các quy tắc sau. Sau khi xong ghi `settings.set('last_recurring_run_on', today)` và gọi `refreshReminders()`.

Hàm thuần ở `core/recurrence.ts`:

```ts
export function occurrenceDate(startOn: IsoDate, frequency: Frequency, n: number): IsoDate;             // BR-F06-01
export function nextOccurrence(startOn: IsoDate, frequency: Frequency, after: IsoDate): IsoDate;        // BR-F06-02
export function firstOccurrenceOnOrAfter(startOn: IsoDate, frequency: Frequency, date: IsoDate): IsoDate;
export function dueOccurrences(p: {
  startOn: IsoDate; frequency: Frequency; nextDueOn: IsoDate; endOn: IsoDate | null;
  today: IsoDate; cap: number;
}): { dues: IsoDate[]; nextPointer: IsoDate };                                                          // BR-F06-04
export function reminderBody(p: { remindDaysBefore: number; dueOn: IsoDate; amount: Vnd }): string;     // BR-F06-17
export function frequencyLabel(frequency: Frequency, startOn: IsoDate): string;                         // BR-F06-18
```

`dueOccurrences`: lấy lần lượt từ `nextDueOn`; dừng khi hết `cap`, khi kỳ > `today`, hoặc kỳ > `endOn`; `nextPointer` là kỳ kế tiếp sau kỳ cuối đã lấy (hoặc `nextDueOn` nếu không lấy kỳ nào).

Hàm thuần ở `recurring/logic/validateRecurring.ts` và `reminderPlans.ts`:

```ts
export function validateRecurringDraft(d: Omit<CreateRecurringInput, 'id' | 'kind'> & { kind: CategoryKind }, ctx: RecurringValidationContext): RecurringFieldErrors;
export interface RecurringValidationContext {
  today: IsoDate;
  wallet: { archived: boolean } | null; category: { kind: CategoryKind; archived: boolean } | null;
  existing?: { walletId: Id; categoryId: Id };       // chỉ khi sửa (được giữ nguyên ví/hạng mục đã lưu trữ)
}
export function buildReminderPlans(rules: RecurringRule[], p: { nowDate: IsoDate; nowHour: number; hour: number; enabled: boolean }): ReminderPlan[];  // BR-F06-16
```

`createRecurringBatch` (ở `transactions`, `TransactionsApi`): nhận danh sách `RecurringDraft`, tạo `Transaction` (id do `IdGenerator`), ghi bằng `transactionRepo.createRecurringBatch` trong **một** giao dịch SQLite, rồi gọi `onChanged` với `action = 'create'` cho **từng** giao dịch được tạo (không gọi cho kỳ bị bỏ qua). Kiểm tra lại ví tồn tại và hạng mục đúng loại; lỗi bất kỳ ở một dòng làm cả lô thất bại (ném `INTERNAL_ERROR`, `recurring` bắt).

## 8. Hợp đồng `data`

### 8.1 `recurring/data/recurringRepo.ts`

```ts
export interface RecurringRepo {
  listAll(): Promise<RecurringRule[]>;                    // chưa xóa mềm
  findById(id: Id): Promise<RecurringRule | null>;        // kể cả đã xóa mềm (logic quyết định)
  countActive(): Promise<number>;                         // chưa xóa mềm
  insert(row: RecurringRule): Promise<'created' | 'duplicate'>;
  update(id: Id, patch: RecurringPatch, nextDueOn: IsoDate | null, updatedAt: IsoTimestamp): Promise<boolean>;   // nextDueOn null = giữ nguyên
  updateNextDue(id: Id, nextDueOn: IsoDate, updatedAt: IsoTimestamp): Promise<boolean>;
  setPaused(id: Id, pausedAt: IsoTimestamp | null, nextDueOn: IsoDate | null, updatedAt: IsoTimestamp): Promise<boolean>;
  setDeleted(id: Id, deletedAt: IsoTimestamp, updatedAt: IsoTimestamp): Promise<boolean>;
}
```

| Phương thức | SQL |
|---|---|
| `listAll` | `SELECT * FROM recurring_rules WHERE deleted_at IS NULL ORDER BY next_due_on, created_at, id` |
| `updateNextDue` | `UPDATE recurring_rules SET next_due_on = :d, updated_at = :now WHERE id = :id AND deleted_at IS NULL` |
| `setDeleted` | `UPDATE recurring_rules SET deleted_at = :at, updated_at = :now WHERE id = :id AND deleted_at IS NULL` |

Chỉ mục `ix_recurring_active (next_due_on) WHERE deleted_at IS NULL AND paused_at IS NULL` phục vụ truy vấn của chạy bù khi số quy tắc lớn.

### 8.2 `transactions/data/transactionRepo.ts` (phần thêm của F06)

```ts
createRecurringBatch(rows: Transaction[]): Promise<{ createdIds: Id[]; skipped: number }>;
```

MỘT giao dịch SQLite; với mỗi dòng:

```sql
INSERT INTO transactions(id, kind, wallet_id, category_id, amount, occurred_on, note, source,
                         recurring_rule_id, recurring_due_on, created_at, updated_at)
VALUES (:id, :kind, :wallet_id, :category_id, :amount, :occurred_on, :note, 'recurring',
        :rule_id, :due_on, :now, :now)
ON CONFLICT DO NOTHING;
```

Số dòng bị thay đổi bằng 0 nghĩa là kỳ đã tồn tại (`skipped += 1`); bằng 1 thì thêm id vào `createdIds`. Dùng `ON CONFLICT DO NOTHING`, **không** dùng `INSERT OR IGNORE` vì câu sau nuốt cả lỗi `CHECK`.

Bảng kiểm tra truy vấn (đã chạy trong SQLite với DDL thật):

| Trường hợp | Kết quả |
|---|---|
| Chèn 3 kỳ `2026-08-31`, `2026-09-30`, `2026-10-31` cho quy tắc `r1` | mỗi dòng 1 thay đổi; 3 giao dịch |
| Chèn lại kỳ `2026-10-31` và kỳ mới `2026-11-30` | dòng trùng 0 thay đổi (bỏ qua), dòng mới 1 thay đổi; tổng 4 giao dịch |
| Dòng có `amount = 0` trong cùng câu | Lỗi `CHECK constraint failed: amount BETWEEN 1 AND 99999999999` (không bị nuốt) |
| Dòng có hạng mục thu cho `kind = 'expense'` | Lỗi `CATEGORY_KIND_MISMATCH` từ trigger (không bị nuốt) |
| Xóa mềm quy tắc `r1` | `SELECT ... WHERE deleted_at IS NULL AND paused_at IS NULL` trả 0 dòng |

## 9. Trường hợp biên và xử lý lỗi

| Tình huống | Hành vi |
|---|---|
| Mở app hai lần liên tiếp | Lần hai không ghi gì (con trỏ đã tiến; nếu chưa kịp tiến thì chỉ mục duy nhất chặn) |
| App bị ngắt giữa lúc ghi lô | Giao dịch SQLite quay lui hoặc hoàn tất nguyên lô; con trỏ cập nhật sau; lần sau hội tụ (BR-F06-06) |
| Người dùng không mở app 8 tháng, quy tắc hàng tuần `auto` | Lần mở đầu ghi 60 kỳ, lần mở sau ghi tiếp phần còn lại (BR-F06-04) |
| Quy tắc `startOn` ngày 31 hàng tháng | Kỳ tháng ngắn kẹp về ngày cuối tháng, tháng sau trở lại 31 (BR-F06-01) |
| Quy tắc hàng năm 29/02 | Năm không nhuận ghi 28/02 (BR-F06-01) |
| Đổi múi giờ máy | Ngày nghiệp vụ lấy theo `Clock.today()` (UTC+7, DEC-05); không xử lý riêng |
| Ví hoặc hạng mục đã lưu trữ | `needsFix`, bỏ qua khi chạy bù (BR-F06-12) |
| `endOn` đã qua khi tạo | Cho phép (`endOn ≥ startOn`); chạy bù ghi các kỳ trong khoảng rồi `finished` |
| **Đã trả** bấm hai lần | Lần hai: `createRecurringBatch` bỏ qua kỳ trùng; con trỏ không tiến thêm một kỳ nữa nhờ kiểm tra `next_due_on` còn bằng `dueOn` đã đọc (đọc lại quy tắc trước khi tiến) |
| Thông báo bị tắt ở hệ điều hành | Việc cần xử lý vẫn hiện trong SCR-60 và SCR-02 |
| `bill_reminders_enabled = '0'` | Không lên lịch nhắc; chạy bù `auto` vẫn hoạt động |
| Quy tắc `remind` khi hôm nay trước cửa sổ nhắc | Chưa hiện ở "Cần xử lý"; vẫn có trong "Đang chạy" và `listUpcoming` |
| Hạng mục thu cho quy tắc chi | `CATEGORY_KIND_MISMATCH` |
| Giao dịch tự ghi làm vượt ngân sách (F04) | `onChanged` được phát cho từng giao dịch; F04 đánh giá như giao dịch thường |
| Đã đủ 50 quy tắc | `RECURRING_LIMIT` khi thêm; sửa không bị chặn |

## 10. Phụ thuộc module và kiểm tra vòng

| Mã nguồn | Phụ thuộc | Cách dùng | Luật |
|---|---|---|---|
| `recurring/logic` | `@/core`; `recurring/data`, `recurring/types`; `@/modules/wallets`; `@/modules/transactions` (qua `index.ts`) | `WalletsApi.getWallet`; `TransactionsApi.getCategory`, `createRecurringBatch` | 4, 6 |
| `recurring/data` | `@/core`, `@/infra` | SQLite | 5 |
| `recurring/ui` | `@/core`, `@/shared`; `recurring/logic`; `@/modules/wallets` (`WalletPicker`); `@/modules/transactions` (`CategoryPicker`) | SCR-60, 61, 62 | 3, 6 |
| `ReminderScheduler` | `infra` cài đặt; chỗ ghép (PRP-10) truyền vào | `logic` không import `infra` | 4 |

Chiều phụ thuộc: `recurring → transactions → wallets` và `recurring → wallets`. `00-overview.md` mục 5.5 ghi cạnh `recurring → wallets` thêm vào để có `WalletPicker` và kiểm tra ví; `wallets` không biết `recurring`; không có vòng (luật 7). Giao dịch do `recurring` tạo đi qua `TransactionsApi` nên vẫn phát `onChanged` cho `budgets`; `recurring` không import `budgets`.

## 11. Tiêu chí chấp nhận

| Mã | Tiêu chí (Given / When / Then) |
|---|---|
| AC-F06-01 | **Given** SCR-61, **when** nhập tên "Tiền nhà", 3.500.000đ, `Nhà ở`, hàng tháng, bắt đầu 28/11/2026, "Nhắc tôi" trước 2 ngày, **Lưu**, **then** SCR-60 hiện "Tiền nhà · 3.500.000đ · Hàng tháng · ngày 28 · Kỳ tới: 28/11/2026 · Nhắc" |
| AC-F06-02 | **Given** quy tắc "Netflix" 260.000đ `auto` hàng tháng bắt đầu 31/08/2026, hôm nay 26/11/2026, **when** lưu, **then** có đúng 3 giao dịch chi ngày 31/08, 30/09, 31/10 với nguồn "định kỳ"; kỳ tới là 30/11/2026 |
| AC-F06-03 | **Given** như trên, **when** mở lại app 2 lần, **then** không có giao dịch mới |
| AC-F06-04 | **Given** quy tắc `remind` có kỳ `2026-11-28` nhắc trước 2 ngày, **when** hôm nay 26/11/2026, **then** SCR-60 mục "Cần xử lý" có "Tiền nhà · Còn 2 ngày" |
| AC-F06-05 | **Given** như trên, **when** bấm **Đã trả**, **then** có 1 giao dịch chi 3.500.000đ ngày 26/11/2026 (không phải ngày tương lai), kỳ tới là 28/12/2026 và dòng biến khỏi "Cần xử lý" |
| AC-F06-06 | **Given** như trên nhưng hôm nay là 01/12/2026 và chưa trả, **when** xem, **then** hiện "Quá hạn 3 ngày"; bấm **Đã trả** ghi giao dịch ngày 28/11/2026 |
| AC-F06-07 | **Given** kỳ `2026-11-28`, **when** bấm **Bỏ qua kỳ này**, **then** không có giao dịch, kỳ tới là 28/12/2026 |
| AC-F06-08 | **Given** quy tắc `auto` hàng tuần đã 105 kỳ tồn đọng, **when** mở app lần đầu, **then** có 60 giao dịch mới; mở lần hai có 45 giao dịch nữa; mở lần ba không có thêm |
| AC-F06-09 | **Given** quy tắc hàng tháng bắt đầu 31/01/2026 kết thúc 30/04/2026 `auto`, hôm nay 26/11/2026, **when** lưu, **then** có 4 giao dịch (31/01, 28/02, 31/03, 30/04) và quy tắc ở nhóm "Đã kết thúc" |
| AC-F06-10 | **Given** quy tắc hàng năm bắt đầu 29/02/2028, **when** xem kỳ tới sau kỳ 2028, **then** là 28/02/2029 |
| AC-F06-11 | **Given** quy tắc `auto` dùng ví `MB Bank`, **when** lưu trữ ví đó rồi mở app khi có kỳ đến hạn, **then** không ghi giao dịch và quy tắc hiện nhãn "Cần sửa"; sau khi đổi sang ví khác, lần mở sau ghi các kỳ tồn đọng |
| AC-F06-12 | **Given** quy tắc hoạt động, **when** bấm **Tạm dừng** rồi **Tiếp tục** sau khi lỡ 2 kỳ, **then** 2 kỳ đó không được ghi; kỳ tới là kỳ đầu tiên ≥ hôm nay |
| AC-F06-13 | **Given** quy tắc có 3 giao dịch đã ghi, **when** xóa quy tắc (có xác nhận), **then** quy tắc biến mất, 3 giao dịch còn nguyên |
| AC-F06-14 | **Given** giao dịch tự ghi bị xóa ở F01, **when** mở lại app, **then** giao dịch đó không được tạo lại |
| AC-F06-15 | **Given** ngày bắt đầu trước hôm nay hơn 1 năm, **when** **Lưu**, **then** hiện "Ngày bắt đầu không được trước hơn 1 năm." |
| AC-F06-16 | **Given** ngày kết thúc trước ngày bắt đầu, **when** **Lưu**, **then** hiện "Ngày kết thúc phải sau hoặc bằng ngày bắt đầu." |
| AC-F06-17 | **Given** `bill_reminders_enabled = '1'`, **when** tạo quy tắc `remind` hợp lệ, **then** `ReminderScheduler.replaceAll` nhận kế hoạch có khóa `bill:{id}:2026-11-28`; khi tắt cài đặt, nhận danh sách rỗng |
| AC-F06-18 | **Given** quy tắc `auto` tạo giao dịch làm chi `Ăn uống` vượt hạn mức F04, **when** chạy bù xong, **then** có một thông báo ngân sách (theo F04) |
| AC-F06-19 | **Given** chế độ máy bay, **when** chạy bù và **Đã trả**, **then** hoạt động bình thường |

## 12. Test case cho `core` và `logic`

Các ngày, con trỏ và số kỳ đã kiểm bằng một bản cài đặt tham chiếu viết nhanh bằng JavaScript (Node 22); truy vấn kiểm bằng SQLite (mục 8). TC của dịch vụ là kỳ vọng thiết kế dùng repo giả.

### 12.1 `core/recurrence.ts`: `occurrenceDate`, `nextOccurrence`, `firstOccurrenceOnOrAfter`

| TC | Hàm | Input | Kết quả |
|---|---|---|---|
| TC-F06-01 | `occurrenceDate` | `('2026-01-31','monthly', n)` với n = 0…4 | `01-31`, `02-28`, `03-31`, `04-30`, `05-31` (năm 2026) |
| TC-F06-02 | `occurrenceDate` | `('2028-02-29','yearly', n)` với n = 0…4 | `2028-02-29`, `2029-02-28`, `2030-02-28`, `2031-02-28`, `2032-02-29` |
| TC-F06-03 | `occurrenceDate` | `('2026-11-02','weekly', n)` với n = 0, 1, 2 | `2026-11-02`, `2026-11-09`, `2026-11-16` |
| TC-F06-04 | `occurrenceDate` | `('2026-08-31','monthly', 3)` | `2026-11-30` |
| TC-F06-05 | `occurrenceDate` | `('2026-12-31','monthly', 2)` | `2027-02-28` |
| TC-F06-06 | `nextOccurrence` | `('2026-01-31','monthly','2026-02-28')` | `2026-03-31` |
| TC-F06-07 | `nextOccurrence` | `('2026-01-31','monthly','2026-03-31')` | `2026-04-30` |
| TC-F06-08 | `nextOccurrence` | `('2028-02-29','yearly','2028-02-29')` | `2029-02-28` |
| TC-F06-09 | `nextOccurrence` | `('2028-02-29','yearly','2029-02-28')` | `2030-02-28` |
| TC-F06-10 | `nextOccurrence` | `('2026-11-02','weekly','2026-11-02')` | `2026-11-09` |
| TC-F06-11 | `nextOccurrence` | `('2026-11-02','weekly','2026-11-05')` | `2026-11-09` |
| TC-F06-12 | `firstOccurrenceOnOrAfter` | `('2026-08-31','monthly','2026-11-26')` | `2026-11-30` |
| TC-F06-13 | `firstOccurrenceOnOrAfter` | `('2026-11-26','monthly','2026-11-26')` | `2026-11-26` (bằng nhau thì lấy chính nó) |
| TC-F06-14 | `firstOccurrenceOnOrAfter` | `('2026-12-05','weekly','2026-11-26')` | `2026-12-05` (bắt đầu ở tương lai) |

### 12.2 `core/recurrence.ts`: `dueOccurrences` (`today = 2026-11-26`)

| TC | Input | Kết quả |
|---|---|---|
| TC-F06-15 | `monthly`, `startOn 2026-08-31`, `nextDueOn 2026-08-31`, `endOn null`, `cap 60` | `dues = [08-31, 09-30, 10-31]`; `nextPointer = 2026-11-30` |
| TC-F06-16 | như TC-F06-15 nhưng `nextDueOn 2026-11-30` | `dues = []`; `nextPointer = 2026-11-30` |
| TC-F06-17 | `weekly`, `startOn 2026-10-05`, `nextDueOn 2026-10-05`, `cap 3` | `dues = [10-05, 10-12, 10-19]`; `nextPointer = 2026-10-26` |
| TC-F06-18 | `weekly`, `startOn 2026-10-05`, `nextDueOn 2026-10-05`, `cap 60` | 8 kỳ: `10-05`, `10-12`, `10-19`, `10-26`, `11-02`, `11-09`, `11-16`, `11-23`; `nextPointer = 2026-11-30` |
| TC-F06-19 | `monthly`, `startOn 2026-01-31`, `nextDueOn 2026-01-31`, `endOn 2026-04-30` | `dues = [01-31, 02-28, 03-31, 04-30]`; `nextPointer = 2026-05-31` |
| TC-F06-20 | `weekly`, `startOn 2024-11-27`, `nextDueOn 2024-11-27`, `cap 60` | 60 kỳ, kỳ cuối `2026-01-14`; `nextPointer = 2026-01-21` |
| TC-F06-21 | tiếp TC-F06-20 với `nextDueOn 2026-01-21`, `cap 60` | 45 kỳ, kỳ cuối `2026-11-25`; `nextPointer = 2026-12-02` |
| TC-F06-22 | `monthly`, `startOn 2026-11-30`, `nextDueOn 2026-11-30` (tương lai) | `dues = []`; `nextPointer = 2026-11-30` |
| TC-F06-23 | `endOn` nhỏ hơn `nextDueOn` (đã kết thúc) | `dues = []`; `nextPointer = nextDueOn` |
| TC-F06-24 | `yearly`, `startOn 2026-11-26`, `nextDueOn 2026-11-26` | `dues = [2026-11-26]`; `nextPointer = 2027-11-26` (kỳ đúng hôm nay vẫn tính) |

### 12.3 `core/recurrence.ts`: `reminderBody`, `frequencyLabel`

| TC | Hàm | Input | Kết quả |
|---|---|---|---|
| TC-F06-25 | `reminderBody` | `remindDaysBefore 0`, `dueOn 2026-11-28`, `3500000` | "Hôm nay đến hạn 3.500.000đ." |
| TC-F06-26 | `reminderBody` | `1` | "Ngày mai đến hạn 3.500.000đ." |
| TC-F06-27 | `reminderBody` | `2` | "2 ngày nữa đến hạn (28/11): 3.500.000đ." |
| TC-F06-28 | `reminderBody` | `7`, `dueOn 2026-12-05`, `260000` | "7 ngày nữa đến hạn (05/12): 260.000đ." |
| TC-F06-29 | `frequencyLabel` | `weekly`, `2026-11-02` | "Hàng tuần · Thứ Hai" |
| TC-F06-30 | `frequencyLabel` | `weekly`, `2026-11-08` | "Hàng tuần · Chủ nhật" |
| TC-F06-31 | `frequencyLabel` | `monthly`, `2026-01-31` | "Hàng tháng · ngày 31" |
| TC-F06-32 | `frequencyLabel` | `yearly`, `2028-02-29` | "Hàng năm · 29/02" |

### 12.4 `recurring/logic/validateRecurring.ts` (`today = 2026-11-26`; ngữ cảnh: ví và hạng mục hợp lệ, cùng loại)

| TC | Input (khác với bản hợp lệ) | Kết quả |
|---|---|---|
| TC-F06-33 | bản hợp lệ: tên "Tiền nhà", 3.500.000, hàng tháng, `startOn 2026-11-28`, `remind`, 2 | `{}` |
| TC-F06-34 | `name = ''` | `name → RECURRING_NAME_REQUIRED` |
| TC-F06-35 | `name` 41 ký tự | `name → RECURRING_NAME_TOO_LONG` |
| TC-F06-36 | `amount = 0` | `amount → AMOUNT_NOT_POSITIVE` |
| TC-F06-37 | `startOn = '2025-11-24'` (367 ngày trước hôm nay) | `startOn → RECURRING_START_TOO_OLD` |
| TC-F06-38 | `startOn = '2025-11-25'` (366 ngày trước, biên được phép) | hợp lệ |
| TC-F06-39 | `startOn = '2036-11-23'` (3.650 ngày sau, biên được phép) | hợp lệ |
| TC-F06-40 | `startOn = '2036-11-24'` (3.651 ngày sau) | `startOn → RECURRING_START_TOO_FAR` |
| TC-F06-41 | `startOn = '2026-11-26'` (hôm nay) | hợp lệ |
| TC-F06-42 | `startOn = '2026-02-30'` | `startOn → DATE_INVALID` |
| TC-F06-43 | `endOn = '2026-11-27'` với `startOn = '2026-11-28'` | `endOn → RECURRING_END_BEFORE_START` |
| TC-F06-44 | `endOn = startOn` | hợp lệ |
| TC-F06-45 | `mode = 'daily'` | `mode → RECURRING_MODE_INVALID` |
| TC-F06-46 | `mode = 'remind'`, `remindDaysBefore = 8` | `remindDaysBefore → RECURRING_REMIND_INVALID` |
| TC-F06-47 | `mode = 'auto'`, `remindDaysBefore = 99` | hợp lệ (bị bỏ qua, lưu 1) |
| TC-F06-48 | `frequency = 'daily'` | `frequency → RECURRING_FREQUENCY_INVALID` |
| TC-F06-49 | ngữ cảnh `wallet = { archived: true }` | `walletId → WALLET_ARCHIVED`; có `existing.walletId` bằng ví đó thì hợp lệ |
| TC-F06-50 | ngữ cảnh `category = { kind: 'income' }` cho `kind = 'expense'` | `categoryId → CATEGORY_KIND_MISMATCH` |
| TC-F06-51 | nhiều lỗi cùng lúc: `name = ''`, `amount = null`, `frequency = 'x'` | ba khóa cùng có lỗi |

### 12.5 `recurring/logic/processDue.ts` (repo, ví, `TransactionsApi` giả; đồng hồ `2026-11-26T03:00:00.000Z`)

Quy tắc `r1`: "Netflix", chi, `w_cash`, `cat_entertainment`, 260.000, hàng tháng, `startOn 2026-08-31`, `auto`, `nextDueOn 2026-08-31`.

| TC | Tình huống | Kết quả kỳ vọng |
|---|---|---|
| TC-F06-52 | `processDue()` với chỉ `r1` | `createRecurringBatch` gọi 1 lần với 3 bản nháp: `dueOn` = `2026-08-31`, `2026-09-30`, `2026-10-31`, `occurredOn` bằng `dueOn`, `amount = 260000`, `kind = 'expense'`, `walletId = 'w_cash'`, `categoryId = 'cat_entertainment'`; `updateNextDue('r1','2026-11-30')` gọi sau; `ProcessSummary = { createdCount: 3, rulesProcessed: 1, rulesNeedFix: 0, rulesFailed: 0 }` |
| TC-F06-53 | `processDue()` lần hai (`nextDueOn = 2026-11-30`) | không gọi `createRecurringBatch`; `createdCount = 0` |
| TC-F06-54 | `createRecurringBatch` trả `createdIds = []`, `skipped = 3` | `updateNextDue` vẫn gọi với `2026-11-30`; `createdCount = 0` |
| TC-F06-55 | `createRecurringBatch` ném lỗi | `updateNextDue` **không** gọi; `rulesFailed = 1`; các quy tắc khác vẫn được xử lý |
| TC-F06-56 | quy tắc `remind` có kỳ đến hạn | không tạo giao dịch, không tiến con trỏ |
| TC-F06-57 | quy tắc đang `paused_at` | bỏ qua |
| TC-F06-58 | quy tắc có `wallets.getWallet` trả ví đã lưu trữ | không gọi `createRecurringBatch`; `rulesNeedFix = 1`; con trỏ giữ nguyên |
| TC-F06-59 | hạng mục của quy tắc đã lưu trữ | như TC-F06-58 |
| TC-F06-60 | quy tắc `startOn 2024-11-27` hàng tuần `auto` | lần 1: 60 bản nháp, con trỏ `2026-01-21`; lần 2: 45 bản nháp, con trỏ `2026-12-02` |
| TC-F06-61 | quy tắc có `endOn 2026-04-30` (hàng tháng từ `2026-01-31`) | 4 bản nháp; con trỏ `2026-05-31`; quy tắc sau đó có `status = 'finished'` |
| TC-F06-62 | sau khi chạy xong | `settings.set('last_recurring_run_on', '2026-11-26')` gọi 1 lần; `scheduler.replaceAll` gọi 1 lần |

### 12.6 `recurringService`: tạo, sửa, trạng thái, đến hạn

Dữ liệu: quy tắc `r2` "Tiền nhà", chi, `w_cash`, `cat_housing`, 3.500.000, hàng tháng, `startOn 2026-11-28`, `remind`, `remindDaysBefore 2`, `nextDueOn 2026-11-28`.

| TC | Hành động | Kết quả kỳ vọng |
|---|---|---|
| TC-F06-63 | `create` bản hợp lệ của `r2` | `ok`; dòng ghi `next_due_on = '2026-11-28'`, `paused_at = null`, `deleted_at = null`; `scheduler.replaceAll` gọi 1 lần |
| TC-F06-64 | `create` `auto` với `startOn = 2026-08-31` (có kỳ tồn đọng) | `ok`; `createRecurringBatch` gọi (3 kỳ) ngay trong lần `create` |
| TC-F06-65 | `create` khi `countActive = 50` | `error.code = 'RECURRING_LIMIT'`, message "Tối đa 50 giao dịch định kỳ. Hãy xóa bớt quy tắc không dùng." |
| TC-F06-66 | `create` khi repo `insert` trả `'duplicate'` | `ok` với bản đã có; không gọi `replaceAll` lần nữa |
| TC-F06-67 | `update('r2', …)` đổi `amount` thành 3.700.000 | `ok`; `next_due_on` giữ `2026-11-28` |
| TC-F06-68 | `update('r2', …)` đổi `frequency` sang `weekly`, `startOn = 2026-11-02` | `next_due_on = '2026-11-30'` |
| TC-F06-69 | `update` quy tắc đã xóa | `RECURRING_NOT_FOUND` |
| TC-F06-70 | `pause('r2')` | `paused_at = '2026-11-26T03:00:00.000Z'`; `replaceAll` gọi (không còn kế hoạch của `r2`) |
| TC-F06-71 | `resume('r2')` khi `nextDueOn = 2026-09-30` đã lỡ (quy tắc monthly start `2026-08-31`) | `next_due_on = '2026-11-30'` |
| TC-F06-72 | `resume('r2')` khi `nextDueOn = 2026-11-28` (chưa lỡ) | `next_due_on` giữ `2026-11-28` |
| TC-F06-73 | `remove('r2')` | `deleted_at` đặt; `replaceAll` gọi |
| TC-F06-74 | `listDue()` hôm nay `2026-11-25` | `[]` (28 − 2 = 26 > 25) |
| TC-F06-75 | `listDue()` hôm nay `2026-11-26` | 1 phần tử: `dueOn = '2026-11-28'`, `daysUntil = 2`, `extraPending = 0` |
| TC-F06-76 | `listDue()` hôm nay `2026-12-01` (chưa trả) | `dueOn = '2026-11-28'`, `daysUntil = -3`, `extraPending = 0` |
| TC-F06-77 | `listDue()` với quy tắc `weekly` `remind` `nextDueOn 2026-11-09` hôm nay `2026-11-26` | `dueOn = '2026-11-09'`, `daysUntil = -17`, `extraPending = 2` (kỳ `11-16`, `11-23`) |
| TC-F06-78 | `listDue()` với quy tắc `auto` | không có |
| TC-F06-79 | `listUpcoming(7)` hôm nay `2026-11-26` với `nextDueOn = 2026-11-30` và `2026-12-05` | chỉ `2026-11-30` (`daysUntil = 4`) |
| TC-F06-80 | `confirmPaid('r2')` hôm nay `2026-11-26` | `ok`; `createRecurringBatch` nhận 1 bản nháp `dueOn='2026-11-28'`, `occurredOn='2026-11-26'`; `updateNextDue('r2','2026-12-28')` |
| TC-F06-81 | `confirmPaid('r2')` hôm nay `2026-12-01` | bản nháp `occurredOn = '2026-11-28'` |
| TC-F06-82 | `confirmPaid('r2')` khi `createRecurringBatch` báo `skipped = 1` | `ok`, `transactionId = null`; `updateNextDue` vẫn gọi một lần |
| TC-F06-83 | `confirmPaid('r1')` (quy tắc `auto`) | `RECURRING_NOT_REMIND` |
| TC-F06-84 | `confirmPaid('r2')` hôm nay `2026-11-20` (ngoài cửa sổ nhắc) | `RECURRING_NOT_DUE` |
| TC-F06-85 | `confirmPaid` khi ví đã lưu trữ | `RECURRING_NEEDS_FIX` |
| TC-F06-86 | `confirmPaid` quy tắc `finished` | `RECURRING_FINISHED` |
| TC-F06-87 | `skipOccurrence('r2')` hôm nay `2026-11-26` | `ok`; không gọi `createRecurringBatch`; `updateNextDue('r2','2026-12-28')` |
| TC-F06-88 | `skipOccurrence('r1')` (`auto`) | `RECURRING_NOT_REMIND` |
| TC-F06-89 | `list()` với: `r_a` `paused`, `r_b` `finished`, `r_c` `active` `nextDueOn 2026-12-01`, `r_d` `active` `nextDueOn 2026-11-28` | thứ tự `r_d`, `r_c`, `r_a`, `r_b` |

### 12.7 `recurring/logic/reminderPlans.ts` (`buildReminderPlans`)

Quy tắc `r2` như trên; `nowDate = 2026-11-26`, `nowHour = 8`, `hour = 9`, `enabled = true`.

| TC | Tình huống | Kết quả |
|---|---|---|
| TC-F06-90 | chỉ `r2` | 3 kế hoạch: `bill:r2:2026-11-28` (`fireOn 2026-11-26`, `hour 9`), `bill:r2:2026-12-28` (`fireOn 2026-12-26`), `bill:r2:2027-01-28` (`fireOn 2027-01-26`); tiêu đề "Nhắc thanh toán: Tiền nhà"; nội dung kỳ đầu "2 ngày nữa đến hạn (28/11): 3.500.000đ." |
| TC-F06-91 | như TC-F06-90 nhưng `nowHour = 10` | kế hoạch `fireOn 2026-11-26` bị bỏ (đã qua giờ); còn 2 kế hoạch |
| TC-F06-92 | `enabled = false` | `[]` |
| TC-F06-93 | quy tắc `auto` | không có kế hoạch |
| TC-F06-94 | quy tắc `paused` hoặc đã xóa hoặc `finished` | không có kế hoạch |
| TC-F06-95 | `endOn = 2026-12-31` | còn 2 kế hoạch (`11-28`, `12-28`); kỳ `2027-01-28` > `endOn` bị loại |
| TC-F06-96 | 30 quy tắc `remind` mỗi quy tắc 3 kỳ (90 kế hoạch) | giữ đúng 50 kế hoạch có `fireOn` sớm nhất, theo thứ tự `fireOn` tăng dần |
| TC-F06-97 | `remindDaysBefore = 0`, `dueOn = 2026-11-28` | kế hoạch `fireOn 2026-11-28`; nội dung "Hôm nay đến hạn 3.500.000đ." |

## 13. Phi chức năng riêng

| Mã | Yêu cầu | Số đo (dự kiến) |
|---|---|---|
| REQ-F06-NFR-01 | Chạy bù khi khởi động app với 50 quy tắc và 60 kỳ mỗi quy tắc tồn đọng | ≤ 2.000 ms; không chặn việc hiện màn hình chính (chạy sau khi vẽ khung đầu) |
| REQ-F06-NFR-02 | Không ghi trùng | Mở app liên tiếp 10 lần chỉ tạo đúng số giao dịch của các kỳ chưa có (chỉ mục duy nhất + giao dịch SQLite) |
| REQ-F06-NFR-03 | Tối đa thông báo đã lên lịch | ≤ 50 (`MAX_SCHEDULED_REMINDERS`) |
| REQ-F06-NFR-04 | Chạy ngoại tuyến | Không có lời gọi mạng |

## 14. Câu hỏi mở và quyết định mặc định

| Mã | Câu hỏi | Mặc định đang dùng |
|---|---|---|
| OQ-11 | Thông báo đã lên lịch có còn sau khi khởi động lại máy Android không? | Chưa chắc; coi là không đảm bảo. App lên lịch lại mỗi lần mở (BR-F06-16). Cần kiểm chứng trên máy thật |
| OQ-15 | Có cho quy tắc hàng ngày, hoặc "mỗi 2 tuần" không? | Không; ngoài danh sách tần suất của kế hoạch nhóm |
| PRP-03 | Thư viện thông báo cục bộ chưa được duyệt | Spec dùng giao diện `ReminderScheduler` và `BudgetNotifier`; chọn thư viện ở `30-implementation-plan.md` |
| DEC-16, 27, 50, 54, 55, 56, 57 | Định kỳ chạy bù khi mở app; không ghi ngày tương lai; ghi giao dịch trước rồi mới tiến con trỏ; sửa lịch không chạy bù; tiếp tục không ghi bù kỳ đã lỡ; Đã trả dùng ngày không sau hôm nay; recurring dùng thêm WalletsApi | Xem `02-decisions.md` |
