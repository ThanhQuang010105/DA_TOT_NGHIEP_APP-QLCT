# F07 — Mục tiêu tiết kiệm

> Đường dẫn: `docs/specs/features/F07-savings-goals.md` · Pha 3 · Module: `goals` (không phụ thuộc module nào).
> Đọc trước: `00-overview.md` (mục 5.5), `01-data-model.md` (bảng `goals`, `goal_contributions`), `02-decisions.md` (DEC-17, 22, 58, 59, 60).

## 1. Mục tiêu và nỗi đau giải quyết

**Mục tiêu.** Người dùng nhập một mục tiêu (tên, số tiền, thời hạn) và chọn tích theo tuần hoặc tháng; ứng dụng tính **số cần tích mỗi kỳ** và hiện tiến độ khi người dùng nạp hoặc rút.

**Nỗi đau (định tính, từ khảo sát đối thủ của nhóm):** đặt mục tiêu mà không biết mỗi tháng phải để dành bao nhiêu; app đối thủ chỉ có thanh tiến độ, không chia nhỏ theo kỳ. Số liệu khảo sát chưa được cung cấp (PRP-09), nên tệp này không trích số liệu nào.

| Mã | Yêu cầu |
|---|---|
| REQ-F07-01 | Tạo mục tiêu: tên, số tiền mục tiêu, ngày bắt đầu, thời hạn, kỳ tích (tuần/tháng) |
| REQ-F07-02 | Sửa, lưu trữ, khôi phục mục tiêu |
| REQ-F07-03 | Nạp tiền và rút tiền khỏi mục tiêu (ghi lại từng lần, có ngày và ghi chú) |
| REQ-F07-04 | Tính số cần tích mỗi kỳ = phần còn thiếu chia đều cho số kỳ còn lại, làm tròn lên (DEC-22) |
| REQ-F07-05 | Hiện tiến độ: đã tích, còn thiếu, phần trăm, số ngày còn lại, trạng thái (đang tích, đã đạt, quá hạn) |
| REQ-F07-06 | Xem lịch sử nạp/rút và xóa một lần ghi nhầm |
| REQ-F07-07 | Mục tiêu là theo dõi "ảo": không tạo giao dịch, không đổi số dư ví, không vào báo cáo (DEC-17) |

## 2. Trong phạm vi / ngoài phạm vi

| Trong phạm vi | Ngoài phạm vi (non-goals) |
|---|---|
| Theo dõi số đã tích bằng cách người dùng tự ghi nạp/rút | Gắn mục tiêu với ví thật, tự trừ tiền ví khi nạp (DEC-17) |
| Số cần tích mỗi kỳ theo tuần hoặc tháng | Lãi suất, nhắc nhở nạp định kỳ, thông báo khi đạt mục tiêu |
| Trạng thái: đang tích, đã đạt, quá hạn, lưu trữ | Chia sẻ mục tiêu; mục tiêu nhóm; hình ảnh cho mục tiêu |
| Lưu trữ mục tiêu (không xóa mục tiêu) | Xóa vĩnh viễn mục tiêu |

## 3. Dữ liệu liên quan

Bảng `goals`, `goal_contributions` (DDL ở `01-data-model.md` mục 3). Không có bảng mới. `goals` **không** phụ thuộc module khác: không truy vấn `transactions`, `wallets`.

- `goals.deadline_on > goals.start_on` (CHECK ở DB). `achieved_at` có giá trị khi đã tích đủ (BR-F07-06). `archived_at` có giá trị khi đã lưu trữ.
- `goal_contributions`: `kind` `deposit` hoặc `withdraw`; `amount` 1…99.999.999.999; `ON DELETE CASCADE` theo mục tiêu (mục tiêu không bị xóa trong đợt này nên cascade không xảy ra).
- Số đã tích **không** lưu thành cột: `saved = Σ deposit − Σ withdraw` (luôn tính lại).

### 3.1 Trường của biểu mẫu mục tiêu (SCR-71)

| Trường | Kiểu | Bắt buộc | Miền giá trị | Mặc định | Quy tắc kiểm tra | Thông báo lỗi |
|---|---|---|---|---|---|---|
| `name` | chuỗi | Có | 1 đến 40 ký tự sau chuẩn hóa | rỗng | NFC, cắt đầu cuối, gộp khoảng trắng; được phép trùng tên | `GOAL_NAME_REQUIRED`: "Vui lòng nhập tên mục tiêu." · `GOAL_NAME_TOO_LONG`: "Tên mục tiêu tối đa 40 ký tự." |
| `targetAmount` | số nguyên đồng | Có | 1 đến 99.999.999.999 | rỗng | Luật ô tiền F01 | `GOAL_TARGET_REQUIRED`: "Vui lòng nhập số tiền mục tiêu." · `GOAL_TARGET_NOT_POSITIVE`: "Số tiền mục tiêu phải lớn hơn 0." · `GOAL_TARGET_TOO_LARGE`: "Số tiền mục tiêu tối đa là 99.999.999.999đ." |
| `startOn` | `IsoDate` | Có | từ 2000-01-01 đến trước `deadlineOn` | hôm nay | Ngày thật; nhỏ hơn `deadlineOn` | `DATE_INVALID`: "Ngày không hợp lệ." · `DATE_TOO_OLD`: "Ngày không được trước 01/01/2000." · `GOAL_START_AFTER_DEADLINE`: "Ngày bắt đầu phải trước thời hạn." |
| `deadlineOn` | `IsoDate` | Có | sau hôm nay, tối đa hôm nay + 3.650 ngày (dự kiến) | rỗng | Ngày thật; sau `startOn`; khi **tạo** hoặc khi **đổi** thời hạn phải sau hôm nay | `DATE_INVALID` · `GOAL_DEADLINE_NOT_FUTURE`: "Thời hạn phải sau hôm nay." · `GOAL_DEADLINE_TOO_FAR`: "Thời hạn tối đa 10 năm tới." |
| `period` | `'week' \| 'month'` | Có | hai giá trị | `month` | Phải thuộc danh sách | `GOAL_PERIOD_INVALID`: "Kỳ tích không hợp lệ." |
| `id` | `Id` | Có (do `ui` tạo) | | tạo khi mở biểu mẫu thêm | Chống lưu hai lần | |

### 3.2 Trường của biểu mẫu nạp/rút (SCR-73)

| Trường | Kiểu | Bắt buộc | Miền giá trị | Mặc định | Quy tắc kiểm tra | Thông báo lỗi |
|---|---|---|---|---|---|---|
| `kind` | `'deposit' \| 'withdraw'` | Có | hai giá trị | theo nút bấm (Nạp / Rút) | | |
| `amount` | số nguyên đồng | Có | 1 đến 99.999.999.999; khi rút ≤ số đã tích | rỗng | Luật ô tiền F01 | `AMOUNT_REQUIRED`, `AMOUNT_NOT_POSITIVE`, `AMOUNT_TOO_LARGE` (như F01) · `GOAL_WITHDRAW_EXCEEDS`: "Số rút vượt số đã tích ({số đã tích})." |
| `contributedOn` | `IsoDate` | Có | 2000-01-01 đến hôm nay | hôm nay | Ngày thật; không sau hôm nay | `DATE_INVALID` · `DATE_TOO_OLD` · `DATE_IN_FUTURE` (như F01) |
| `note` | chuỗi hoặc rỗng | Không | tối đa 200 ký tự | rỗng | Luật ghi chú F01 | `NOTE_TOO_LONG` |
| `id` | `Id` | Có (do `ui` tạo) | | tạo khi mở biểu mẫu | Chống lưu hai lần | |

### 3.3 Hằng số

```ts
export const MAX_ACTIVE_GOALS = 20;              // dự kiến, chỉ chặn khi thêm mới (DEC-45)
export const GOAL_DEADLINE_MAX_DAYS = 3650;      // dự kiến
```

### 3.4 Kiểu TypeScript (`src/modules/goals/types.ts`)

```ts
export interface CreateGoalInput {
  id: Id; name: string; targetAmount: number | null;
  startOn: string; deadlineOn: string; period: BudgetPeriod;           // BudgetPeriod = 'week' | 'month' (core/types.ts)
}
export type UpdateGoalInput = Omit<CreateGoalInput, 'id'>;
export interface CreateContributionInput {
  id: Id; goalId: Id; kind: ContributionKind; amount: number | null; contributedOn: string; note: string | null;
}

export type GoalStatus = 'active' | 'achieved' | 'overdue' | 'archived';
export interface GoalProgress {
  goal: Goal;
  status: GoalStatus;                  // BR-F07-07
  saved: Vnd;                          // Σ deposit − Σ withdraw
  remaining: Vnd;                      // max(0, target − saved)
  percent: number;                     // min(100, floor(saved × 100 / target))
  daysLeft: number;                    // daysBetween(today, deadline); âm khi quá hạn
  periodsLeft: number;                 // BR-F07-03
  requiredPerPeriod: Vnd;              // BR-F07-04; 0 khi đã đạt
}
```

## 4. Quy tắc nghiệp vụ

Ví dụ dùng chung: hôm nay `2026-11-26`; mục tiêu "Mua laptop" 30.000.000đ, bắt đầu `2026-11-26`, thời hạn `2027-05-26`, kỳ tháng.

| Mã | Điều kiện | Hành vi | Ngoại lệ | Ví dụ số |
|---|---|---|---|---|
| BR-F07-01 | Tạo mục tiêu | Kiểm tra theo bảng 3.1. Tối đa 20 mục tiêu chưa lưu trữ (dự kiến); vượt → `GOAL_LIMIT`: "Tối đa 20 mục tiêu đang theo dõi. Hãy lưu trữ bớt mục tiêu." Mục tiêu mới: `achieved_at = NULL`, `archived_at = NULL` | Giới hạn không chặn khôi phục (DEC-45) | Tạo "Mua laptop" ở trên → hợp lệ; 0 đồng đã tích |
| BR-F07-02 | Sửa mục tiêu | Sửa được tên, số tiền, ngày bắt đầu, thời hạn, kỳ tích. Lịch sử nạp/rút giữ nguyên. Sau khi sửa, tính lại `achieved_at` (BR-F07-06). Không sửa được mục tiêu đã lưu trữ: `GOAL_ARCHIVED_READONLY`: "Hãy khôi phục mục tiêu trước khi sửa." Thời hạn chỉ phải "sau hôm nay" nếu bị **đổi** | Mục tiêu quá hạn: sửa tên được mà không phải đổi thời hạn | Mục tiêu quá hạn 20 ngày: sửa tên thành công; đổi thời hạn thành `2026-11-20` → `GOAL_DEADLINE_NOT_FUTURE` |
| BR-F07-03 | Số kỳ còn lại `periodsLeft` | Gọi `from = max(hôm nay, startOn)`. Nếu `from ≥ deadlineOn` thì 0. Kỳ `week`: `max(1, ceil(daysBetween(from, deadlineOn) / 7))`. Kỳ `month`: số nguyên `m ≥ 1` nhỏ nhất sao cho `addMonthsClamped(from, m) ≥ deadlineOn`. Hàm `periodsLeft` ở `core` | Không | Từ `2026-11-26` đến `2027-05-26`, tháng: 6. Đến `2027-05-27`: 7. Đến `2026-11-27`: 1. Đến `2026-11-26`: 0. Tuần: đến `2026-12-03` (7 ngày): 1; `2026-12-04` (8 ngày): 2; `2027-01-26` (61 ngày): 9. Bắt đầu tương lai `2026-12-01` đến `2027-05-26`: 6 |
| BR-F07-04 | Số cần tích mỗi kỳ | `remaining = max(0, target − saved)`. `requiredPerPeriod = remaining` nếu `periodsLeft = 0`; ngược lại `ceil(remaining / periodsLeft)` tính bằng số nguyên (DEC-22) | Đã đạt (`remaining = 0`) → 0 | 30.000.000đ, đã tích 6.000.000đ, 6 kỳ: `ceil(24.000.000 / 6) = 4.000.000`. Đã tích 6.000.001đ: `ceil(23.999.999 / 6) = 4.000.000`. Đã tích 30.000.000đ hoặc 31.000.000đ: 0. 10.000.000đ, đã tích 3.000.000đ, 0 kỳ: 7.000.000. 1.000.000đ, chưa tích, 3 kỳ: 333.334 |
| BR-F07-05 | Phần trăm tiến độ | `percent = min(100, floor(saved × 100 / target))` | Không | 29.999.999 trên 30.000.000: 99; 30.000.000: 100; 31.000.000: 100; 6.500.000: 21 |
| BR-F07-06 | Đạt mục tiêu | Sau mỗi lần nạp, rút, xóa lần ghi, sửa số tiền mục tiêu: nếu `saved ≥ target` và `achieved_at` rỗng thì đặt `achieved_at = Clock.now()`; nếu `saved < target` và `achieved_at` có giá trị thì đặt `NULL`. Không có thông báo hệ thống; `ui` hiện thanh chúc mừng "Chúc mừng! Bạn đã đạt mục tiêu {tên}." ở lần chuyển sang đã đạt | Mục tiêu đã đạt vẫn nạp/rút được | Nạp đến 30.000.000đ → `achieved_at` đặt; rút 1đ → `saved = 29.999.999` → `achieved_at = NULL` |
| BR-F07-07 | Trạng thái | Theo thứ tự ưu tiên: `archived` nếu `archived_at`; `achieved` nếu `achieved_at`; `overdue` nếu `hôm nay > deadlineOn`; còn lại `active` | Ngày đúng bằng `deadlineOn` vẫn là `active` ("Hạn hôm nay") | Thời hạn `2027-05-26`: hôm nay `2027-05-26` → `active`, `periodsLeft = 0`; hôm nay `2027-05-27` → `overdue` |
| BR-F07-08 | Nạp tiền | Ghi một dòng `deposit` với `contributed_on` (không sau hôm nay), `created_at = Clock.now()`. Không có giới hạn trên của tổng đã tích (có thể vượt mục tiêu) | Không | Nạp 6.000.000đ ngày `2026-11-26` → `saved = 6.000.000`, `percent = 20`, cần 4.000.000đ/tháng |
| BR-F07-09 | Rút tiền | Ghi một dòng `withdraw`; số rút ≤ `saved` hiện tại, nếu không `GOAL_WITHDRAW_EXCEEDS` | Không | `saved = 6.500.000`: rút 6.500.000 → `saved = 0`; rút 6.500.001 → lỗi "Số rút vượt số đã tích (6.500.000đ)." |
| BR-F07-10 | Xóa một lần ghi | Xóa vĩnh viễn một dòng `goal_contributions` (có hộp xác nhận, REQ-GLB-10). Từ chối nếu sau khi xóa `saved < 0`: `GOAL_DELETE_BREAKS_BALANCE`: "Không xóa được vì số đã tích sẽ âm. Hãy xóa các lần rút sau đó trước." Sau khi xóa tính lại `achieved_at` (BR-F07-06) | Không | Có nạp 10.000.000, rút 4.000.000: xóa lần nạp → `saved = -4.000.000` → từ chối; xóa lần rút → `saved = 10.000.000` |
| BR-F07-11 | Lưu trữ và khôi phục | `archived_at = Clock.now()` / `NULL`. Mục tiêu đã lưu trữ ẩn khỏi danh sách chính, vẫn xem được ở mục "Đã lưu trữ"; không nạp/rút được: `GOAL_ARCHIVED_READONLY` | Lưu trữ mục tiêu đã lưu trữ: thành công, không đổi | Lưu trữ "Mua laptop": biến khỏi mục "Đang tích" |
| BR-F07-12 | Mục tiêu không đụng tiền thật (DEC-17) | Nạp/rút không tạo giao dịch, không đổi số dư ví, không xuất hiện ở báo cáo (F05) hay ngân sách (F04) | Không | Nạp 6.000.000đ vào mục tiêu: tổng số dư ví và báo cáo chi không đổi |
| BR-F07-13 | Thứ tự danh sách | "Đang tích" (gồm `active` và `overdue`): `overdue` trước, rồi theo `deadlineOn` tăng dần, hòa thì tên theo thứ tự tiếng Việt (DEC-41). Sau đó "Đã đạt" (theo `achieved_at` giảm dần), rồi "Đã lưu trữ" (thu gọn) | Không | Hai mục tiêu `active`: thời hạn `2027-01-26` rồi `2027-03-26` → theo thứ tự đó; một mục tiêu `overdue` đứng đầu |
| BR-F07-14 | Số ngày còn lại | `daysLeft = daysBetween(hôm nay, deadlineOn)`; hiển thị: dương "Còn {n} ngày"; 0 "Hạn hôm nay"; âm "Quá hạn {n} ngày" | Không | Hôm nay `2026-11-26`, thời hạn `2027-05-26`: "Còn 181 ngày" |
| BR-F07-15 | Hiển thị số cần tích | `active`: "Cần tích {số tiền}/{tháng\|tuần}"; khi `periodsLeft = 0` và còn thiếu: "Cần tích {số tiền} ngay"; `achieved`: "Đã đạt mục tiêu"; `overdue` còn thiếu: "Quá hạn, còn thiếu {số tiền}" | Không | 4.000.000đ/tháng: "Cần tích 4.000.000đ/tháng"; hạn hôm nay, còn thiếu 7.000.000đ: "Cần tích 7.000.000đ ngay" |

## 5. Luồng

### 5.1 Luồng chính: đặt mục tiêu và nạp lần đầu

| Bước | Người dùng | Hệ thống |
|---|---|---|
| 1 | Thêm → **Mục tiêu** (SCR-70) → **+ Thêm mục tiêu** | Mở SCR-71, tạo `id`, mặc định bắt đầu hôm nay, kỳ Tháng |
| 2 | Nhập tên "Mua laptop", số tiền `30000000`, thời hạn `26/05/2027` | Xem trước dòng "Cần tích 5.000.000đ/tháng" (6 kỳ, chưa tích) |
| 3 | **Lưu** | Ghi; về SCR-70 với thẻ mục tiêu 0%, "Cần tích 5.000.000đ/tháng · Còn 181 ngày" |
| 4 | Chạm thẻ → SCR-72 → **Nạp tiền** → nhập `6000000` → **Lưu** | Ghi lần nạp; SCR-72 cập nhật: 6.000.000đ (20%), "Cần tích 4.000.000đ/tháng" |

### 5.2 Luồng phụ

| Mã | Tình huống | Các bước chính |
|---|---|---|
| 5.2.a | Rút tiền | SCR-72 → **Rút tiền** → số tiền ≤ đã tích → **Lưu** |
| 5.2.b | Đạt mục tiêu | Lần nạp làm `saved ≥ target`: thẻ chuyển sang nhóm "Đã đạt", thanh chúc mừng |
| 5.2.c | Sửa mục tiêu | SCR-72 → **Sửa** → SCR-71 điền sẵn → **Lưu**; số cần tích tính lại ngay |
| 5.2.d | Xóa lần ghi nhầm | SCR-72 giữ lâu một dòng lịch sử (hoặc nút "…") → **Xóa** → xác nhận |
| 5.2.e | Lưu trữ và khôi phục | SCR-72 → **Lưu trữ**; SCR-70 mục "Đã lưu trữ" → chạm → **Khôi phục** |
| 5.2.f | Quá hạn | Thẻ hiện "Quá hạn {n} ngày", nhãn đỏ; sửa thời hạn để tiếp tục |

## 6. Màn hình

Chung: đủ 5 trạng thái (REQ-GLB-08). Tuyến (route) là tạm, chốt ở `10-navigation-and-ui.md`.

### 6.1 SCR-70 Danh sách mục tiêu

Route `app/goals/index.tsx` (từ tab "Thêm"). `ui` thuộc `goals`.

| Thành phần | Nội dung |
|---|---|
| Thẻ mục tiêu | Tên; thanh tiến độ; "6.500.000đ / 30.000.000đ · 21%"; dòng BR-F07-15; dòng BR-F07-14; nhãn "Quá hạn" (đỏ) hoặc "Đã đạt" (xanh) |
| Nhóm | "Đang tích", "Đã đạt", "Đã lưu trữ (n)" (thu gọn) |
| Nút | **+ Thêm mục tiêu** |

| Trạng thái | Hiển thị |
|---|---|
| Trống | "Chưa có mục tiêu. Đặt một mục tiêu để biết mỗi tháng cần để dành bao nhiêu." + **Thêm mục tiêu** |
| Đang tải | 3 thẻ khung xám |
| Có dữ liệu | Như bảng trên |
| Lỗi | "Không tải được mục tiêu." + **Thử lại** |
| Thành công | Thanh "Đã thêm mục tiêu" / "Đã lưu thay đổi" / "Đã lưu trữ mục tiêu" / "Đã khôi phục mục tiêu" |

### 6.2 SCR-71 Thêm / sửa mục tiêu

| Thành phần | Nội dung |
|---|---|
| Tên | Ô một dòng, nhãn "Tên mục tiêu", bộ đếm `n/40` |
| Số tiền | Ô số tiền, nhãn "Số tiền mục tiêu" |
| Ngày bắt đầu, thời hạn | Chọn ngày (PRP-11); thời hạn có nhãn "Thời hạn" |
| Kỳ tích | "Tháng" / "Tuần" |
| Xem trước | Dòng "Cần tích {số tiền}/{tháng\|tuần} trong {n} kỳ" khi số tiền và thời hạn hợp lệ (tính bằng `periodsLeft` và `requiredPerPeriod` với `saved` hiện có) |
| Nút | **Lưu**; khi sửa: **Lưu trữ** |

| Trạng thái | Hiển thị |
|---|---|
| Trống | Biểu mẫu thêm với mặc định |
| Đang tải | Khi sửa: khung xám |
| Có dữ liệu | Biểu mẫu điền sẵn |
| Lỗi | Lỗi dưới ô (bảng 3.1); `GOAL_LIMIT` hiện ở đầu biểu mẫu; lỗi ghi "Không lưu được mục tiêu. Vui lòng thử lại."; không còn: "Mục tiêu không còn tồn tại." và đóng |
| Thành công | Đóng, thanh thông báo ở SCR-70 |

### 6.3 SCR-72 Chi tiết mục tiêu

Route `app/goals/[id].tsx`.

| Thành phần | Nội dung |
|---|---|
| Đầu trang | Tên; thanh tiến độ lớn; "Đã tích {saved}"; "Còn thiếu {remaining}"; "Mục tiêu {target}"; "{percent}%" |
| Thông tin kỳ | Dòng BR-F07-15; "Còn {periodsLeft} {tháng\|tuần} · {dòng BR-F07-14}"; "Thời hạn {dd/MM/yyyy}" |
| Nút | **Nạp tiền**, **Rút tiền** (ẩn khi lưu trữ), **Sửa** |
| Lịch sử | Danh sách mới nhất trước: ngày, "+6.000.000đ" (nạp, xanh) hoặc "-4.000.000đ" (rút, cam), ghi chú; mỗi dòng có thao tác xóa |

| Trạng thái | Hiển thị |
|---|---|
| Trống | Lịch sử trống: "Chưa có lần nạp nào. Bấm Nạp tiền để bắt đầu." |
| Đang tải | Khung xám |
| Có dữ liệu | Như bảng trên |
| Lỗi | "Không tải được mục tiêu." + **Thử lại** |
| Thành công | Thanh "Đã nạp {số tiền}" / "Đã rút {số tiền}" / "Đã xóa lần ghi"; khi đạt: "Chúc mừng! Bạn đã đạt mục tiêu {tên}." |

### 6.4 SCR-73 Nạp / rút (bảng trượt)

| Thành phần | Nội dung |
|---|---|
| Tiêu đề | "Nạp tiền vào {tên}" hoặc "Rút tiền khỏi {tên}" |
| Ô | Số tiền (khi rút hiện "Tối đa {saved}"), ngày (mặc định hôm nay), ghi chú |
| Nút | **Lưu** |

| Trạng thái | Hiển thị |
|---|---|
| Trống | Biểu mẫu mặc định |
| Đang tải | Nút bị vô hiệu khi đang ghi |
| Có dữ liệu | Không áp dụng (biểu mẫu mới) |
| Lỗi | Lỗi dưới ô (bảng 3.2); "Không lưu được. Vui lòng thử lại." |
| Thành công | Đóng bảng, thanh thông báo ở SCR-72 |

## 7. Hợp đồng `logic`

Tệp gợi ý: `src/modules/goals/logic/{goalService.ts, validateGoal.ts, progress.ts}`. Hàm thuần ở `core`.

```ts
export interface GoalServiceDeps {
  repo: GoalRepo;
  clock: Clock;
}
export function createGoalService(deps: GoalServiceDeps): GoalService;

export interface GoalService {
  list(): Promise<GoalProgress[]>;                                              // BR-F07-13
  get(id: Id): Promise<Result<GoalProgress>>;
  create(input: CreateGoalInput): Promise<Result<GoalProgress>>;
  update(id: Id, input: UpdateGoalInput): Promise<Result<GoalProgress>>;
  archive(id: Id): Promise<Result<GoalProgress>>;
  restore(id: Id): Promise<Result<GoalProgress>>;
  listContributions(goalId: Id): Promise<Result<Contribution[]>>;               // mới nhất trước
  addContribution(input: CreateContributionInput): Promise<Result<GoalProgress>>;
  removeContribution(goalId: Id, contributionId: Id): Promise<Result<GoalProgress>>;
  previewRequired(p: { targetAmount: number; startOn: IsoDate; deadlineOn: IsoDate; period: BudgetPeriod; saved: number }): { periodsLeft: number; requiredPerPeriod: Vnd };   // cho xem trước ở SCR-71, thuần
}
export type Contribution = GoalContribution;      // kiểu ở core/types.ts
```

| Hàm | Lỗi có thể xảy ra (`error.code`) |
|---|---|
| `get`, `archive`, `restore`, `listContributions` | `GOAL_NOT_FOUND` ("Mục tiêu không còn tồn tại.") |
| `create` | `VALIDATION_FAILED` với `fields`: `name`, `targetAmount`, `startOn`, `deadlineOn`, `period` (mã ở bảng 3.1); hoặc `GOAL_LIMIT` |
| `update` | `VALIDATION_FAILED`, `GOAL_NOT_FOUND`, `GOAL_ARCHIVED_READONLY` |
| `addContribution` | `VALIDATION_FAILED` với `fields`: `amount`, `contributedOn`, `note` (mã ở bảng 3.2), `GOAL_NOT_FOUND`, `GOAL_ARCHIVED_READONLY` |
| `removeContribution` | `GOAL_NOT_FOUND`, `CONTRIBUTION_NOT_FOUND` ("Lần ghi không còn tồn tại."), `GOAL_DELETE_BREAKS_BALANCE` |

`create` và `addContribution` nhận `id` từ `ui`; gặp khóa chính trùng thì trả thành công với bản ghi đã có (DEC-21).

Hàm thuần:

```ts
// src/core/goal.ts
export function periodsLeft(from: IsoDate, deadlineOn: IsoDate, period: BudgetPeriod): number;       // BR-F07-03
export function requiredPerPeriod(target: number, saved: number, periods: number): number;           // BR-F07-04
export function goalPercent(saved: number, target: number): number;                                  // BR-F07-05
export function goalStatus(g: { achievedAt: string | null; archivedAt: string | null; deadlineOn: IsoDate }, today: IsoDate): GoalStatus;  // BR-F07-07
// src/modules/goals/logic/validateGoal.ts
export function validateGoalDraft(d: Omit<CreateGoalInput, 'id'>, ctx: { today: IsoDate; existing?: { deadlineOn: IsoDate } }): GoalFieldErrors;
export function validateContributionDraft(d: Omit<CreateContributionInput, 'id' | 'goalId'>, ctx: { today: IsoDate; saved: number }): ContributionFieldErrors;
```

## 8. Hợp đồng `data`

Tệp gợi ý: `src/modules/goals/data/goalRepo.ts`.

```ts
export interface GoalRow { goal: Goal; saved: Vnd }
export interface GoalRepo {
  listWithSaved(): Promise<GoalRow[]>;                       // mọi mục tiêu kể cả lưu trữ
  findWithSaved(id: Id): Promise<GoalRow | null>;
  countActive(): Promise<number>;                            // archived_at IS NULL
  insert(row: Goal): Promise<'created' | 'duplicate'>;
  update(id: Id, patch: { name: string; targetAmount: Vnd; startOn: IsoDate; deadlineOn: IsoDate; period: BudgetPeriod }, updatedAt: IsoTimestamp): Promise<boolean>;
  setArchived(id: Id, archivedAt: IsoTimestamp | null, updatedAt: IsoTimestamp): Promise<boolean>;
  setAchieved(id: Id, achievedAt: IsoTimestamp | null, updatedAt: IsoTimestamp): Promise<boolean>;
  listContributions(goalId: Id): Promise<GoalContribution[]>;      // ORDER BY contributed_on DESC, created_at DESC, id DESC
  findContribution(id: Id): Promise<GoalContribution | null>;
  insertContribution(row: GoalContribution): Promise<'created' | 'duplicate'>;
  removeContribution(id: Id): Promise<boolean>;
}
```

```sql
-- listWithSaved (findWithSaved thêm WHERE g.id = :id)
SELECT g.*, COALESCE(SUM(CASE c.kind WHEN 'deposit' THEN c.amount ELSE -c.amount END), 0) AS saved
FROM goals g
LEFT JOIN goal_contributions c ON c.goal_id = g.id
GROUP BY g.id;

-- sau khi xóa một lần ghi, kiểm tra trước (logic): số đã tích nếu bỏ lần ghi :cid
SELECT COALESCE(SUM(CASE kind WHEN 'deposit' THEN amount ELSE -amount END), 0)
FROM goal_contributions WHERE goal_id = :gid AND id <> :cid;
```

`insertContribution`, `setAchieved` và việc cập nhật `achieved_at` do `logic` quyết định; `logic` gọi tuần tự trong cùng một thao tác dịch vụ (thao tác chỉ đụng bảng của `goals`, nhưng vẫn là hai câu; nếu bị ngắt giữa chừng thì lần mở sau `get`/`list` tự đồng bộ `achieved_at` theo BR-F07-06 khi đọc: `logic` sửa nếu thấy lệch).

Bảng kiểm tra truy vấn (đã chạy trong SQLite với DDL thật):

| Dữ liệu | Kết quả |
|---|---|
| `g1` (30.000.000) có nạp 10.000.000 (26/11), rút 4.000.000 (27/11), nạp 500.000 (28/11); `g2` (6.000.000) nạp 4.500.000 | `listWithSaved`: `g1` = 6.500.000; `g2` = 4.500.000 |
| Số đã tích của `g1` nếu bỏ lần nạp 10.000.000 | -3.500.000 (nên từ chối xóa, BR-F07-10) |
| Chèn mục tiêu có `deadline_on = start_on` | Lỗi `CHECK constraint failed: ... deadline_on > start_on` |
| Xóa mục tiêu `g2` (kết nối bật `foreign_keys`) | Dòng nạp của `g2` bị xóa theo; còn 3 dòng (của `g1`) |

## 9. Trường hợp biên và xử lý lỗi

| Tình huống | Hành vi |
|---|---|
| Thời hạn bằng hôm nay | `active`, `periodsLeft = 0`, "Hạn hôm nay", cần tích toàn bộ phần còn thiếu ngay |
| Bắt đầu ở tương lai | `periodsLeft` tính từ `startOn`; tích trước vẫn được |
| Nạp vượt mục tiêu | Cho phép; `percent = 100`; đã đạt |
| Rút làm tụt dưới mục tiêu sau khi đã đạt | `achieved_at` về `NULL` (BR-F07-06); trạng thái `active` hoặc `overdue` |
| Sửa số tiền mục tiêu xuống dưới số đã tích | `achieved_at` đặt, trạng thái `achieved` |
| Sửa số tiền mục tiêu lên cao hơn số đã tích sau khi đạt | `achieved_at` về `NULL` |
| Bấm **Lưu** nạp hai lần | Một lần ghi (khóa chính, DEC-21) |
| Xóa lần nạp đã dùng làm nền cho lần rút | `GOAL_DELETE_BREAKS_BALANCE` |
| Tháng ngắn khi tính số kỳ | Dùng `addMonthsClamped` (31/01 + 1 tháng = 28/02); ví dụ `from = 2026-01-31`, `deadline = 2026-02-28`: `m = 1` |
| Đổi kỳ tích từ tháng sang tuần | `periodsLeft` và số cần tích tính lại ngay; lịch sử không đổi |
| Đồng hồ máy chỉnh lùi | Dùng ngày của máy (OQ-06); không xử lý riêng |
| Mục tiêu lưu trữ có nạp/rút | Từ chối `GOAL_ARCHIVED_READONLY` |

## 10. Phụ thuộc module và kiểm tra vòng

| Mã nguồn | Phụ thuộc | Cách dùng | Luật |
|---|---|---|---|
| `goals/logic` | `@/core`; `goals/data`, `goals/types` | hàm ngày, tiền, `Result`, `Clock` | 4 |
| `goals/data` | `@/core`, `@/infra` | SQLite | 5 |
| `goals/ui` | `@/core`, `@/shared`; `goals/logic`, `goals/types` | SCR-70…73 | 3 |
| Module khác | **Không** | | |

`goals` không import module nào và không module nào import `goals` (trừ `app/` ghép màn hình chính N02). Không có vòng (luật 7).

## 11. Tiêu chí chấp nhận

| Mã | Tiêu chí (Given / When / Then) |
|---|---|
| AC-F07-01 | **Given** chưa có mục tiêu, **when** mở SCR-70, **then** hiện "Chưa có mục tiêu. Đặt một mục tiêu để biết mỗi tháng cần để dành bao nhiêu." |
| AC-F07-02 | **Given** SCR-71 hôm nay 26/11/2026, **when** nhập "Mua laptop", 30.000.000, thời hạn 26/05/2027, kỳ Tháng, **then** xem trước "Cần tích 5.000.000đ/tháng trong 6 kỳ"; sau **Lưu**, thẻ hiện 0% và "Còn 181 ngày" |
| AC-F07-03 | **Given** mục tiêu ở trên, **when** nạp 6.000.000đ, **then** hiện "6.000.000đ / 30.000.000đ · 20%", "Cần tích 4.000.000đ/tháng" |
| AC-F07-04 | **Given** đã tích 6.000.001đ, **when** xem, **then** vẫn "Cần tích 4.000.000đ/tháng" (làm tròn lên) |
| AC-F07-05 | **Given** thời hạn `2027-05-27`, **when** xem số cần tích với 0 đã tích, **then** chia cho 7 kỳ: "Cần tích 4.285.715đ/tháng" |
| AC-F07-06 | **Given** kỳ Tuần, thời hạn sau 61 ngày, mục tiêu 6.000.000đ, đã tích 4.500.000đ, **when** xem, **then** "Cần tích 166.667đ/tuần" |
| AC-F07-07 | **Given** đã tích 6.500.000đ, **when** rút 6.500.001đ, **then** hiện "Số rút vượt số đã tích (6.500.000đ)." |
| AC-F07-08 | **Given** nạp đến đủ 30.000.000đ, **when** lưu, **then** thẻ chuyển sang "Đã đạt", hiện "Chúc mừng! Bạn đã đạt mục tiêu Mua laptop." |
| AC-F07-09 | **Given** đã đạt, **when** rút 1đ, **then** mục tiêu quay lại "Đang tích", 99% |
| AC-F07-10 | **Given** thời hạn đã qua 10 ngày và chưa đạt, **when** xem, **then** nhãn đỏ "Quá hạn 10 ngày" và "Quá hạn, còn thiếu {số tiền}" |
| AC-F07-11 | **Given** một lần nạp 10.000.000đ và một lần rút 4.000.000đ, **when** xóa lần nạp, **then** hiện "Không xóa được vì số đã tích sẽ âm. Hãy xóa các lần rút sau đó trước." |
| AC-F07-12 | **Given** nạp 6.000.000đ vào mục tiêu, **when** xem tổng số dư ví (F03) và báo cáo (F05), **then** không đổi |
| AC-F07-13 | **Given** thời hạn là hôm nay hoặc trước, **when** tạo mục tiêu mới, **then** hiện "Thời hạn phải sau hôm nay." |
| AC-F07-14 | **Given** tên trống, **when** **Lưu**, **then** hiện "Vui lòng nhập tên mục tiêu." |
| AC-F07-15 | **Given** mục tiêu đã lưu trữ, **when** thử nạp tiền (gọi trực tiếp), **then** `GOAL_ARCHIVED_READONLY`; ở giao diện nút Nạp/Rút bị ẩn |
| AC-F07-16 | **Given** chế độ máy bay, **when** thêm mục tiêu và nạp tiền, **then** hoạt động bình thường |

## 12. Test case cho `core` và `logic`

Các giá trị số kỳ, số cần tích đã kiểm bằng một bản cài đặt tham chiếu viết nhanh bằng JavaScript (Node 22); truy vấn kiểm bằng SQLite (mục 8). TC của dịch vụ là kỳ vọng thiết kế dùng repo giả.

### 12.1 `core/goal.ts`: `periodsLeft` (`from = 2026-11-26` nếu không ghi khác)

| TC | `deadlineOn`, `period` | Kết quả |
|---|---|---|
| TC-F07-01 | `2027-05-26`, month | 6 |
| TC-F07-02 | `2027-05-27`, month | 7 |
| TC-F07-03 | `2026-11-27`, month | 1 |
| TC-F07-04 | `2026-11-26`, month | 0 (`from = deadline`) |
| TC-F07-05 | `2026-11-20`, month | 0 (đã qua) |
| TC-F07-06 | `2026-12-03`, week | 1 (7 ngày) |
| TC-F07-07 | `2026-12-04`, week | 2 (8 ngày) |
| TC-F07-08 | `2026-12-10`, week | 2 (14 ngày) |
| TC-F07-09 | `2027-01-26`, week | 9 (61 ngày) |
| TC-F07-10 | `2027-01-26`, month | 2 |
| TC-F07-11 | `2026-11-27`, week | 1 (1 ngày, tối thiểu 1) |
| TC-F07-12 | `from = 2026-12-01`, `2027-05-26`, month | 6 |
| TC-F07-13 | `from = 2026-12-01`, `2027-05-31`, month | 6 |
| TC-F07-14 | `from = 2026-01-31`, `2026-02-28`, month | 1 |
| TC-F07-15 | `2027-03-26`, month | 4 |

### 12.2 `core/goal.ts`: `requiredPerPeriod`, `goalPercent`

| TC | Hàm | Input | Kết quả |
|---|---|---|---|
| TC-F07-16 | `requiredPerPeriod` | target 30.000.000, saved 6.000.000, 6 kỳ | 4.000.000 |
| TC-F07-17 | `requiredPerPeriod` | target 30.000.000, saved 6.000.001, 6 kỳ | 4.000.000 |
| TC-F07-18 | `requiredPerPeriod` | target 30.000.000, saved 30.000.000, 6 kỳ | 0 |
| TC-F07-19 | `requiredPerPeriod` | target 30.000.000, saved 31.000.000, 6 kỳ | 0 |
| TC-F07-20 | `requiredPerPeriod` | target 10.000.000, saved 3.000.000, 0 kỳ | 7.000.000 |
| TC-F07-21 | `requiredPerPeriod` | target 1.000.000, saved 0, 3 kỳ | 333.334 |
| TC-F07-22 | `requiredPerPeriod` | target 30.000.000, saved 0, 7 kỳ | 4.285.715 |
| TC-F07-23 | `requiredPerPeriod` | target 6.000.000, saved 4.500.000, 9 kỳ | 166.667 |
| TC-F07-24 | `requiredPerPeriod` | target 25.000.000, saved 8.000.000, 4 kỳ | 4.250.000 |
| TC-F07-25 | `requiredPerPeriod` | target 30.000.000, saved 0, 6 kỳ | 5.000.000 |
| TC-F07-26 | `goalPercent` | 6.500.000 / 30.000.000 | 21 |
| TC-F07-27 | `goalPercent` | 29.999.999 / 30.000.000 | 99 |
| TC-F07-28 | `goalPercent` | 30.000.000 / 30.000.000 | 100 |
| TC-F07-29 | `goalPercent` | 31.000.000 / 30.000.000 | 100 |
| TC-F07-30 | `goalPercent` | 0 / 30.000.000 | 0 |

### 12.3 `core/goal.ts`: `goalStatus` (`deadlineOn = 2027-05-26`)

| TC | Input | Kết quả |
|---|---|---|
| TC-F07-31 | `archivedAt` có giá trị, `achievedAt` có giá trị | `'archived'` |
| TC-F07-32 | `achievedAt` có giá trị, hôm nay `2027-06-01` | `'achieved'` |
| TC-F07-33 | hôm nay `2027-05-27`, chưa đạt | `'overdue'` |
| TC-F07-34 | hôm nay `2027-05-26`, chưa đạt | `'active'` |
| TC-F07-35 | hôm nay `2026-11-26`, chưa đạt | `'active'` |

### 12.4 `goals/logic/validateGoal.ts` (`today = 2026-11-26`)

| TC | Input (khác bản hợp lệ: "Mua laptop", 30.000.000, `2026-11-26`→`2027-05-26`, month) | Kết quả |
|---|---|---|
| TC-F07-36 | bản hợp lệ | `{}` |
| TC-F07-37 | `name = ''` | `name → GOAL_NAME_REQUIRED` |
| TC-F07-38 | `name` 41 ký tự | `name → GOAL_NAME_TOO_LONG` |
| TC-F07-39 | `targetAmount = null` | `targetAmount → GOAL_TARGET_REQUIRED` |
| TC-F07-40 | `targetAmount = 0` | `targetAmount → GOAL_TARGET_NOT_POSITIVE` |
| TC-F07-41 | `targetAmount = 100000000000` | `targetAmount → GOAL_TARGET_TOO_LARGE` |
| TC-F07-42 | `deadlineOn = '2026-11-26'` (tạo mới) | `deadlineOn → GOAL_DEADLINE_NOT_FUTURE` |
| TC-F07-43 | `deadlineOn = '2036-11-23'` | hợp lệ (3.650 ngày) |
| TC-F07-44 | `deadlineOn = '2036-11-24'` | `deadlineOn → GOAL_DEADLINE_TOO_FAR` |
| TC-F07-45 | `startOn = '2027-05-26'`, `deadlineOn = '2027-05-26'` | `startOn → GOAL_START_AFTER_DEADLINE` |
| TC-F07-46 | `startOn = '2026-02-30'` | `startOn → DATE_INVALID` |
| TC-F07-47 | `startOn = '1999-12-31'` | `startOn → DATE_TOO_OLD` |
| TC-F07-48 | `period = 'year'` | `period → GOAL_PERIOD_INVALID` |
| TC-F07-49 | sửa với `existing.deadlineOn = '2026-11-06'` và `deadlineOn = '2026-11-06'` | hợp lệ (thời hạn không đổi) |
| TC-F07-50 | sửa với `existing.deadlineOn = '2026-11-06'` và `deadlineOn = '2026-11-20'` | `deadlineOn → GOAL_DEADLINE_NOT_FUTURE` |
| TC-F07-51 | `name = ''`, `targetAmount = 0`, `period = 'x'` | ba khóa cùng có lỗi |

### 12.5 `validateContributionDraft` (`today = 2026-11-26`)

| TC | Input | Kết quả |
|---|---|---|
| TC-F07-52 | nạp 6.000.000, `contributedOn = '2026-11-26'`, `saved = 0` | `{}` |
| TC-F07-53 | `amount = null` | `amount → AMOUNT_REQUIRED` |
| TC-F07-54 | `amount = 0` | `amount → AMOUNT_NOT_POSITIVE` |
| TC-F07-55 | rút 6.500.000, `saved = 6.500.000` | `{}` |
| TC-F07-56 | rút 6.500.001, `saved = 6.500.000` | `amount → GOAL_WITHDRAW_EXCEEDS`, message "Số rút vượt số đã tích (6.500.000đ)." |
| TC-F07-57 | `contributedOn = '2026-11-27'` | `contributedOn → DATE_IN_FUTURE` |
| TC-F07-58 | `note` 201 ký tự | `note → NOTE_TOO_LONG` |

### 12.6 `goals/logic/goalService.ts` (repo giả; đồng hồ `2026-11-26T03:00:00.000Z`; hôm nay `2026-11-26`)

Mục tiêu `g1` = "Mua laptop", 30.000.000, `2026-11-26`→`2027-05-26`, month.

| TC | Hành động | Kết quả kỳ vọng |
|---|---|---|
| TC-F07-59 | `create` bản hợp lệ của `g1` | `ok`; `GoalProgress`: `status = 'active'`, `saved = 0`, `remaining = 30000000`, `percent = 0`, `daysLeft = 181`, `periodsLeft = 6`, `requiredPerPeriod = 5000000`; dòng ghi `achieved_at = null`, `archived_at = null`, `created_at = updated_at = '2026-11-26T03:00:00.000Z'` |
| TC-F07-60 | `create` khi `countActive = 20` | `GOAL_LIMIT`, message "Tối đa 20 mục tiêu đang theo dõi. Hãy lưu trữ bớt mục tiêu." |
| TC-F07-61 | `create` khi repo trả `'duplicate'` | `ok` với bản đã có |
| TC-F07-62 | `addContribution` nạp 6.000.000 ngày `2026-11-26` | `ok`; `saved = 6000000`, `percent = 20`, `requiredPerPeriod = 4000000`; `setAchieved` không gọi |
| TC-F07-63 | tiếp: nạp 24.000.000 | `saved = 30000000`; `setAchieved('g1','2026-11-26T03:00:00.000Z')` gọi; `status = 'achieved'`; `requiredPerPeriod = 0` |
| TC-F07-64 | tiếp: rút 1 | `saved = 29999999`; `setAchieved('g1', null)` gọi; `status = 'active'`; `percent = 99` |
| TC-F07-65 | `addContribution` rút 6.500.001 khi `saved = 6.500.000` | `fields.amount.code = 'GOAL_WITHDRAW_EXCEEDS'`; `insertContribution` không gọi |
| TC-F07-66 | `addContribution` với mục tiêu đã lưu trữ | `GOAL_ARCHIVED_READONLY` |
| TC-F07-67 | `addContribution` mục tiêu không có | `GOAL_NOT_FOUND` |
| TC-F07-68 | `addContribution` khi repo trả `'duplicate'` | `ok`, `saved` không đổi |
| TC-F07-69 | `removeContribution` lần nạp 10.000.000 khi còn lần rút 4.000.000 | `GOAL_DELETE_BREAKS_BALANCE`, message "Không xóa được vì số đã tích sẽ âm. Hãy xóa các lần rút sau đó trước."; `removeContribution` repo không gọi |
| TC-F07-70 | `removeContribution` lần rút 4.000.000 | `ok`; `saved = 10000000` |
| TC-F07-71 | `removeContribution` làm `saved` tụt dưới mục tiêu khi đang `achieved` | `achieved_at` về `null` |
| TC-F07-72 | `removeContribution` id không có | `CONTRIBUTION_NOT_FOUND` |
| TC-F07-73 | `update('g1', …)` đổi `targetAmount` thành 5.000.000 khi `saved = 6.000.000` | `ok`; `achieved_at` đặt; `status = 'achieved'` |
| TC-F07-74 | `update` mục tiêu đã lưu trữ | `GOAL_ARCHIVED_READONLY` |
| TC-F07-75 | `update` mục tiêu quá hạn chỉ đổi tên (cùng `deadlineOn` trong quá khứ) | `ok` |
| TC-F07-76 | đồng hồ `2027-05-27`, `g1` chưa đạt, `saved = 20.000.000` | `get('g1')`: `status = 'overdue'`, `periodsLeft = 0`, `requiredPerPeriod = 10000000`, `daysLeft = -1` |
| TC-F07-77 | đồng hồ `2027-05-26` | `status = 'active'`, `daysLeft = 0`, `periodsLeft = 0`, `requiredPerPeriod = 30000000 − saved` |
| TC-F07-78 | `archive('g1')` rồi `list()` | `status = 'archived'`; có mặt ở cuối danh sách |
| TC-F07-79 | `restore('g1')` khi đã có 20 mục tiêu chưa lưu trữ | `ok` (giới hạn chỉ chặn khi thêm) |
| TC-F07-80 | `list()` với: `overdue` hạn `2026-11-01`, `active` hạn `2027-03-26`, `active` hạn `2027-01-26`, `achieved`, `archived` | thứ tự: `overdue`, `active` `2027-01-26`, `active` `2027-03-26`, `achieved`, `archived` |
| TC-F07-81 | `list()` hai `active` cùng hạn: "Đi chơi", "Di chuyển" | "Di chuyển" trước "Đi chơi" |
| TC-F07-82 | `listContributions('g1')` với ba lần ghi ngày `11-26`, `11-27`, `11-28` | thứ tự `11-28`, `11-27`, `11-26` |
| TC-F07-83 | trạng thái lệch: `saved = 30.000.000` nhưng `achieved_at = null` (bị ngắt giữa chừng) | `get` đồng bộ: gọi `setAchieved` một lần và trả `status = 'achieved'` |
| TC-F07-84 | `previewRequired({ target 30000000, startOn '2026-11-26', deadlineOn '2027-05-26', period 'month', saved 6000000 })` hôm nay `2026-11-26` | `{ periodsLeft: 6, requiredPerPeriod: 4000000 }` |

## 13. Phi chức năng riêng

| Mã | Yêu cầu | Số đo (dự kiến) |
|---|---|---|
| REQ-F07-NFR-01 | Mở SCR-70 với 20 mục tiêu và 2.000 lần nạp/rút | ≤ 200 ms |
| REQ-F07-NFR-02 | Tính toán thuần (số kỳ, số cần tích) | Không truy cập cơ sở dữ liệu; kết quả giống nhau với cùng đầu vào |
| REQ-F07-NFR-03 | Chạy ngoại tuyến | Không có lời gọi mạng |

## 14. Câu hỏi mở và quyết định mặc định

| Mã | Câu hỏi | Mặc định đang dùng |
|---|---|---|
| OQ-16 | Có cần nhắc nạp tiền theo kỳ và thông báo khi đạt mục tiêu? | Không; ngoài danh sách tính năng (kế hoạch chỉ ghi "tính số cần tích và hiện tiến độ") |
| OQ-17 | Có nên cho mục tiêu gắn với ví thật? | Không (DEC-17); đổi bằng migration thêm `wallet_id` nếu nhóm muốn |
| DEC-17, 22, 41, 45, 58, 59, 60 | Theo dõi ảo; làm tròn lên; sắp xếp tiếng Việt; giới hạn chỉ chặn khi thêm; số kỳ tháng tính bằng `addMonthsClamped`; `achieved_at` tính lại sau mỗi thay đổi; không xóa lần ghi làm số đã tích âm | Xem `02-decisions.md` |
