# F05 — Báo cáo theo kỳ

> Đường dẫn: `docs/specs/features/F05-reports.md` · Pha 3 · Module: `reports` (phụ thuộc `transactions`; không có bảng riêng).
> Đọc trước: `00-overview.md` (mục 5.5), `01-data-model.md` (mục 7, hàm ngày mục 9), `02-decisions.md` (DEC-05, 22, 23, 41, 51, 52, 53), `F01-manual-transaction.md` (`TransactionFilter`, SCR-12), `F02-categories-tags.md`.

## 1. Mục tiêu và nỗi đau giải quyết

**Mục tiêu.** Người dùng xem tiền đã đi đâu trong một tuần, tháng hoặc năm: tổng thu, tổng chi, chênh lệch, cơ cấu chi theo hạng mục (biểu đồ tròn), diễn biến theo thời gian (biểu đồ cột), so với kỳ liền trước; bấm vào một mảng màu để xem đúng các giao dịch tạo nên mảng đó.

**Nỗi đau (định tính, từ khảo sát đối thủ của nhóm):** báo cáo ở app đối thủ chậm, số không khớp với danh sách giao dịch, khó biết khoản nào làm tăng chi tiêu. Số liệu khảo sát chưa được cung cấp (PRP-09), nên tệp này không trích số liệu nào.

| Mã | Yêu cầu |
|---|---|
| REQ-F05-01 | Chọn kỳ báo cáo: tuần, tháng, năm; chuyển về kỳ trước và kỳ sau |
| REQ-F05-02 | Hiển thị tổng thu, tổng chi, chênh lệch (thu − chi) của kỳ |
| REQ-F05-03 | So sánh tổng thu và tổng chi với kỳ liền trước: chênh lệch tuyệt đối và phần trăm |
| REQ-F05-04 | Biểu đồ tròn cơ cấu theo hạng mục, chuyển giữa Chi và Thu |
| REQ-F05-05 | Biểu đồ cột thu và chi theo từng đoạn nhỏ của kỳ (ngày, tuần con, tháng) |
| REQ-F05-06 | Bấm vào mảng màu hoặc dòng chú giải để xem danh sách giao dịch tương ứng (dùng lại F01) |
| REQ-F05-07 | Số trên báo cáo luôn bằng tổng danh sách giao dịch đã lọc cùng điều kiện |

## 2. Trong phạm vi / ngoài phạm vi

| Trong phạm vi | Ngoài phạm vi (non-goals) |
|---|---|
| Kỳ tuần (thứ Hai–Chủ nhật), tháng dương lịch, năm dương lịch | Khoảng ngày tùy chọn; báo cáo theo ví, theo thẻ |
| Tổng thu/chi, cơ cấu theo hạng mục, cột theo thời gian, so với kỳ trước | Dự đoán số dư cuối tháng, giải thích nguyên nhân tăng chi (tính năng nâng cao) |
| Chuyển ví không tính vào thu/chi (DEC-06) | Xuất tệp PDF, CSV |
| Giao dịch đã xóa mềm không tính (REQ-GLB-12) | Báo cáo ngân sách (đã có ở F04) |
| Hạng mục đã lưu trữ vẫn hiện đúng tên trong báo cáo | Bộ lọc nâng cao trên màn hình báo cáo |

## 3. Dữ liệu liên quan

Không có bảng mới và `reports` không có SQL riêng. Mọi số lấy từ `TransactionsApi` (mục 8) dựa trên bảng `transactions` (chỉ `kind IN ('income','expense')`, `deleted_at IS NULL`) và `categories`.

### 3.1 Thông số màn hình (SCR-50)

| Trường | Kiểu | Bắt buộc | Miền giá trị | Mặc định | Quy tắc | Thông báo lỗi |
|---|---|---|---|---|---|---|
| `period` | `'week' \| 'month' \| 'year'` | Có | ba giá trị | `month` | Nhớ lựa chọn lần cuối trong phiên (không lưu xuống DB) | |
| `anchor` | `IsoDate` | Có | từ 2000-01-01 đến hôm nay | hôm nay | Một ngày bất kỳ nằm trong kỳ đang xem; bước kỳ trước/sau (BR-F05-02) | |
| `pieKind` | `'expense' \| 'income'` | Có | hai giá trị | `expense` | Chỉ ảnh hưởng biểu đồ tròn và chú giải | |

### 3.2 Kiểu TypeScript (`src/modules/reports/types.ts`)

```ts
export type ReportPeriod = 'week' | 'month' | 'year';
export interface DateRange { from: IsoDate; to: IsoDate }            // hai đầu đều tính; định nghĩa ở core/types.ts

export interface Totals { income: Vnd; expense: Vnd; net: number }   // net = income - expense, có thể âm
export interface Change {
  expense: { diff: number; percent: number | null };                // diff = kỳ này - kỳ trước; percent null khi kỳ trước = 0
  income:  { diff: number; percent: number | null };
}
export interface CategorySlice {
  categoryId: Id; name: string; icon: string; color: string; archived: boolean;
  total: Vnd; count: number; percentTenths: number;                 // phần mười của phần trăm: 615 = 61,5%
}
export interface Bar { from: IsoDate; to: IsoDate; income: Vnd; expense: Vnd }
export interface Report {
  period: ReportPeriod; range: DateRange; previousRange: DateRange;
  totals: Totals; previousTotals: Totals; change: Change;
  expenseSlices: CategorySlice[]; incomeSlices: CategorySlice[];     // đã sắp theo BR-F05-06
  bars: Bar[];                                                      // đã đủ mọi đoạn, kể cả đoạn 0
  isEmpty: boolean;                                                 // income = 0 và expense = 0
  canGoNext: boolean; canGoPrevious: boolean;
}
```

## 4. Quy tắc nghiệp vụ

Ví dụ dùng chung: hôm nay `2026-11-26`; dữ liệu Tháng 11/2026 và Tháng 10/2026 như bảng dưới (chuyển ví 1.000.000đ ngày 12/11 và một khoản chi `Ăn uống` 999.999đ đã xóa mềm ngày 15/11 cũng có trong dữ liệu).

| Ngày | Loại | Hạng mục | Số tiền |
|---|---|---|---|
| 05/11 | Thu | Lương | 15.000.000 |
| 18/11 | Thu | Lương | 2.000.000 |
| 02/11 | Chi | Ăn uống | 1.000.000 |
| 26/11 | Chi | Ăn uống | 1.400.000 |
| 10/11 | Chi | Di chuyển | 300.000 |
| 21/11 | Chi | Giải trí | 700.000 |
| 12/11 | Chi | Hóa đơn & tiện ích | 500.000 |
| 05/10 | Thu | Lương | 15.000.000 |
| 03/10 | Chi | Ăn uống | 2.000.000 |
| 15/10 | Chi | Di chuyển | 400.000 |
| 20/10 | Chi | Giải trí | 600.000 |

| Mã | Điều kiện | Hành vi | Ngoại lệ | Ví dụ số |
|---|---|---|---|---|
| BR-F05-01 | Khoảng của kỳ | Dùng `periodRange` (F04) mở rộng cho `year`: `year` là `YYYY-01-01` đến `YYYY-12-31`. Kỳ chứa ngày `anchor` | Không | Với `2026-11-26`: tuần `2026-11-23`…`2026-11-29`; tháng `2026-11-01`…`2026-11-30`; năm `2026-01-01`…`2026-12-31` |
| BR-F05-02 | Chuyển kỳ | `shiftAnchor(period, anchor, delta)`: tuần ±7 ngày; tháng đến ngày 1 của tháng liền trước/sau; năm đến 01/01 liền trước/sau. `canGoNext = range.to < today`. `canGoPrevious = range.from > 2000-01-01` | Không vượt qua kỳ chứa hôm nay | Đang xem tháng 11/2026 (có hôm nay): nút "Kỳ sau" bị vô hiệu. Đang xem tháng 10/2026: bấm "Kỳ sau" sang 11/2026 |
| BR-F05-03 | Kỳ liền trước | `previousRange` là cả kỳ liền trước (không cắt theo ngày tương ứng) | Kỳ hiện tại chưa kết thúc vẫn so với cả kỳ trước; màn hình ghi chú "Kỳ này chưa kết thúc" khi `range.to ≥ today` | Tuần `23–29/11` ↔ tuần `16–22/11`; tháng 11/2026 ↔ tháng 10/2026; tháng 01/2026 ↔ tháng 12/2025; năm 2026 ↔ năm 2025 |
| BR-F05-04 | Tổng của kỳ | `income` = tổng `amount` dòng `income`; `expense` = tổng `amount` dòng `expense`; `net = income − expense`. Chuyển ví, giao dịch đã xóa mềm không tính | Không | Tháng 11/2026: thu 17.000.000, chi 3.900.000, `net` 13.100.000. Tháng 10/2026: thu 15.000.000, chi 3.000.000 |
| BR-F05-05 | So sánh | `diff = kỳ này − kỳ trước`. `percent = percentChange(cur, prev)`: `null` khi `prev = 0`; ngược lại làm tròn nửa ra xa số 0 đến số nguyên, tính bằng số nguyên: `sign × floor((|cur − prev| × 200 + prev) / (2 × prev))` (DEC-22) | `prev = 0` → hiển thị "Kỳ trước không có dữ liệu" thay cho phần trăm | Chi: 3.900.000 so 3.000.000 → `diff = +900.000`, `percent = 30`. Thu: 17.000.000 so 15.000.000 → `+2.000.000`, 13. Tuần `23–29/11`, chi 1.400.000 so 700.000 → +100. Thu tuần: 0 so 2.000.000 → −100 |
| BR-F05-06 | Cơ cấu theo hạng mục | `slices` gồm mọi hạng mục có tổng > 0 trong kỳ cho loại đang xem, sắp theo `total` giảm dần, hòa thì tên theo thứ tự tiếng Việt (DEC-41). `percentTenths = floor((total × 2000 + sum) / (2 × sum))` (làm tròn nửa lên đến 0,1%), `sum` là tổng các `total` của loại đó | Tổng các `percentTenths` có thể lệch 1000 tối đa vài đơn vị do làm tròn; không điều chỉnh | Chi 11/2026: `Ăn uống` 2.400.000 (61,5%), `Giải trí` 700.000 (17,9%), `Hóa đơn & tiện ích` 500.000 (12,8%), `Di chuyển` 300.000 (7,7%). Ba hạng mục mỗi cái 1 phần ba: 33,3% mỗi cái |
| BR-F05-07 | Vẽ biểu đồ tròn | Vẽ tối đa 8 mảng: 7 hạng mục lớn nhất, nếu còn nhiều hơn thì gộp phần còn lại thành mảng "Còn lại" (màu xám `#9E9E9E`, không bấm được). Chú giải liệt kê **mọi** hạng mục, mỗi dòng bấm được | Không có hạng mục nào: không vẽ (trạng thái trống) | Có 10 hạng mục: 7 mảng + "Còn lại" (3 hạng mục); chú giải 10 dòng |
| BR-F05-08 | Biểu đồ cột | Đoạn theo kỳ: `week` → 7 ngày; `month` → các tuần thứ Hai–Chủ nhật bị cắt ở hai đầu tháng; `year` → 12 tháng. Mọi đoạn đều có mặt, đoạn không dữ liệu có `income = expense = 0`. Mỗi đoạn có hai cột (thu, chi) | Không | Tháng 11/2026 (ngày 01 là Chủ nhật): 6 đoạn `01`, `02–08`, `09–15`, `16–22`, `23–29`, `30`. Tháng 02/2026: 5 đoạn. Tháng 12/2026: 5 đoạn. Chi theo đoạn tháng 11/2026: 0; 1.000.000; 800.000; 700.000; 1.400.000; 0. Thu: 0; 15.000.000; 0; 2.000.000; 0; 0 |
| BR-F05-09 | Bấm để xem danh sách | Bấm mảng màu hoặc dòng chú giải của hạng mục C trong loại K mở SCR-12 với `TransactionFilter { from: range.from, to: range.to, kinds: [K], categoryId: C }`. Bấm vào ô "Tổng chi"/"Tổng thu" mở SCR-12 với `kinds: [K]` và không có `categoryId` | Mảng "Còn lại" không bấm được | Bấm `Ăn uống` (chi 11/2026): SCR-12 liệt kê 2 giao dịch (1.000.000 và 1.400.000), tổng khớp 2.400.000 |
| BR-F05-10 | Báo cáo khớp danh sách | Với mọi bộ lọc ở BR-F05-09, tổng các `amount` trong danh sách bằng đúng con số trên báo cáo | Không | Bấm "Tổng chi" 11/2026: danh sách 5 giao dịch chi, tổng 3.900.000 |
| BR-F05-11 | Kỳ trống | `isEmpty = true` khi `income = 0` và `expense = 0`. Không vẽ biểu đồ; hiện thông điệp trống. So sánh vẫn tính nếu kỳ trước có dữ liệu | Không | Tháng 12/2026: `isEmpty = true` |
| BR-F05-12 | Hạng mục đã lưu trữ | Vẫn xuất hiện với tên và màu cũ, kèm "(đã lưu trữ)" ở chú giải | Không | Lưu trữ `Giải trí` rồi xem 11/2026: dòng "Giải trí (đã lưu trữ)" 700.000 |
| BR-F05-13 | Định dạng | Tiền `1.234.567đ`; phần trăm `61,5%` (dấu phẩy thập phân); nhãn kỳ: tuần "23/11 – 29/11/2026", tháng "Tháng 11/2026", năm "Năm 2026" (DEC-23). Cột năm đặt nhãn "T1"…"T12"; cột tuần đặt "T2"…"T7", "CN"; cột tháng đặt "01", "02–08", … | Không | Chi 3.900.000 → "3.900.000đ"; `percentTenths = 615` → "61,5%" |
| BR-F05-14 | Màu so sánh | Chi tăng: đỏ, giảm: xanh lá; thu tăng: xanh lá, giảm: đỏ. Luôn kèm mũi tên và chữ ("tăng", "giảm"), không chỉ dựa vào màu | Không | "Chi tăng 30% (+900.000đ) so với tháng trước", màu đỏ, mũi tên lên |

## 5. Luồng

### 5.1 Luồng chính: xem báo cáo tháng này và tìm nguyên nhân chi nhiều

| Bước | Người dùng | Hệ thống |
|---|---|---|
| 1 | Mở tab **Báo cáo** | SCR-50, kỳ Tháng, kỳ hiện tại; hiện ba thẻ Chi, Thu, Chênh lệch và dòng so sánh |
| 2 | Nhìn biểu đồ tròn (Chi) | Chú giải xếp theo số tiền giảm dần |
| 3 | Bấm mảng `Ăn uống` | Mở SCR-12 chỉ có chi `Ăn uống` trong tháng; có nút quay lại SCR-50 |

### 5.2 Luồng phụ

| Mã | Tình huống | Các bước chính |
|---|---|---|
| 5.2.a | Đổi loại kỳ | Chạm "Tuần" hoặc "Năm"; `anchor` giữ nguyên, kỳ tính lại |
| 5.2.b | Xem kỳ trước | Chạm "‹"; `anchor` lùi một kỳ; "›" bật lại; không vượt kỳ hiện tại |
| 5.2.c | Chuyển Chi/Thu | Chạm "Thu" ở công tắc trên biểu đồ tròn; chú giải và biểu đồ đổi; biểu đồ cột không đổi |
| 5.2.d | Xem một cột | Chạm cột: hiện chú thích nổi "{khoảng ngày}: Thu {x}, Chi {y}" |
| 5.2.e | Kéo làm mới | Kéo xuống để tính lại (hữu ích khi vừa ghi giao dịch ở màn khác) |

## 6. Màn hình

Chung: đủ 5 trạng thái (REQ-GLB-08). Biểu đồ vẽ bằng thư viện chưa được duyệt (PRP-05); nếu chưa duyệt, `ui` dùng phương án dự phòng: biểu đồ tròn thay bằng thanh ngang xếp chồng và danh sách chú giải; biểu đồ cột vẽ bằng `View`.

### 6.1 SCR-50 Báo cáo

Tab "Báo cáo", ghép ở `app/(tabs)/reports.tsx`. `ui` thuộc module `reports`.

| Thành phần | Nội dung |
|---|---|
| Chọn loại kỳ | Ba lựa chọn "Tuần" / "Tháng" / "Năm" |
| Thanh kỳ | "‹", nhãn kỳ (BR-F05-13), "›" |
| Ghi chú | "Kỳ này chưa kết thúc" khi `range.to ≥ today` |
| Thẻ tổng | Ba thẻ: "Chi", "Thu", "Chênh lệch" với số tiền; dưới "Chi" và "Thu" dòng so sánh (BR-F05-14) hoặc "Kỳ trước không có dữ liệu" |
| Biểu đồ tròn | Công tắc "Chi / Thu"; ở giữa tổng của loại đang xem; mảng bấm được (BR-F05-07, 09) |
| Chú giải | Mỗi hạng mục: chấm màu, biểu tượng, tên, số tiền, phần trăm (`61,5%`); bấm được |
| Biểu đồ cột | Hai cột mỗi đoạn (Thu xanh, Chi cam) kèm nhãn trục (BR-F05-13) |

| Trạng thái | Hiển thị |
|---|---|
| Trống | "Chưa có giao dịch trong kỳ này." + nút **Thêm giao dịch**; không hiện biểu đồ |
| Đang tải | Khung xám cho ba thẻ, một vòng tròn xám và các cột xám |
| Có dữ liệu | Như bảng trên |
| Lỗi | "Không tải được báo cáo." + **Thử lại** |
| Thành công | Không có thao tác ghi |

## 7. Hợp đồng `logic`

Tệp gợi ý: `src/modules/reports/logic/{reportService.ts, buildBars.ts, buildSlices.ts}`. Hàm thuần ở `core`.

```ts
export interface ReportServiceDeps {
  transactions: Pick<TransactionsApi, 'sumByKind' | 'sumByCategory' | 'sumByDay' | 'listCategories'>;   // '@/modules/transactions'
  clock: Clock;
}
export function createReportService(deps: ReportServiceDeps): ReportService;

export interface ReportService {
  getReport(p: { period: ReportPeriod; anchor: IsoDate }): Promise<Result<Report>>;
  shiftAnchor(period: ReportPeriod, anchor: IsoDate, delta: -1 | 1): IsoDate;
}
```

| Hàm | Lỗi có thể xảy ra (`error.code`) |
|---|---|
| `getReport` | `INVALID_ANCHOR` ("Ngày không hợp lệ.") khi `anchor` không phải ngày thật, sau hôm nay, hoặc trước 2000-01-01. Lỗi cơ sở dữ liệu: ném `INTERNAL_ERROR` |

Hàm thuần:

```ts
// src/core/date.ts
export function periodRange(period: 'week' | 'month' | 'year', date: IsoDate): DateRange;       // mở rộng so với F04
export function previousRange(period: 'week' | 'month' | 'year', date: IsoDate): DateRange;     // kỳ liền trước
// src/core/money.ts
export function percentChange(current: number, previous: number): number | null;               // BR-F05-05
export function percentTenths(part: number, sum: number): number;                              // BR-F05-06
// src/modules/reports/logic/buildBars.ts
export function buildBars(period: ReportPeriod, range: DateRange, days: { date: IsoDate; income: number; expense: number }[]): Bar[];
// src/modules/reports/logic/buildSlices.ts
export function buildSlices(rows: { categoryId: Id; total: number; count: number }[], categories: Map<Id, Category>): CategorySlice[];
```

`getReport` chạy ba truy vấn cho kỳ này (`sumByKind`, `sumByCategory('expense')`, `sumByCategory('income')`), một truy vấn `sumByDay`, và một `sumByKind` cho kỳ trước; gọi `listCategories` (kể cả đã lưu trữ) để lấy tên, màu, biểu tượng. Các truy vấn chạy song song.

## 8. Hợp đồng `data`

`reports` không có tầng `data` (không có bảng). Số liệu do `transactions` cung cấp qua `TransactionsApi`, cài đặt ở `src/modules/transactions/data/transactionRepo.ts` (thêm phương thức) và `logic` của `transactions` (chuyển tiếp):

```ts
export interface DateRange { from: IsoDate; to: IsoDate }
export interface KindTotals { income: Vnd; expense: Vnd }
export interface CategoryTotal { categoryId: Id; total: Vnd; count: number }
export interface DayTotals { date: IsoDate; income: Vnd; expense: Vnd }

export interface TransactionsApi {                    // xuất ở '@/modules/transactions' index.ts
  getCategory(id: Id): Promise<Category | null>;
  listCategories(kind: CategoryKind, opts?: { includeArchived?: boolean }): Promise<Category[]>;
  sumExpenseForCategory(categoryId: Id, range: DateRange): Promise<Vnd>;               // F04
  sumByKind(range: DateRange): Promise<KindTotals>;                                    // F05
  sumByCategory(kind: CategoryKind, range: DateRange): Promise<CategoryTotal[]>;       // F05
  sumByDay(range: DateRange): Promise<DayTotals[]>;                                    // F05
  createRecurringBatch(rows: RecurringDraft[]): Promise<RecurringBatchResult>;         // F06
}
```

`listCategories` ở đây trả cả hai loại khi ghép; `reports` gọi hai lần (`expense`, `income`) với `includeArchived: true`.

```sql
-- sumByKind
SELECT COALESCE(SUM(CASE WHEN kind = 'income'  THEN amount END), 0) AS income,
       COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount END), 0) AS expense
FROM transactions
WHERE deleted_at IS NULL AND kind IN ('income', 'expense') AND occurred_on BETWEEN :from AND :to;

-- sumByCategory (kind = 'expense' hoặc 'income')
SELECT category_id, SUM(amount) AS total, COUNT(*) AS n
FROM transactions
WHERE kind = :kind AND deleted_at IS NULL AND occurred_on BETWEEN :from AND :to
GROUP BY category_id ORDER BY total DESC;

-- sumByDay (chỉ những ngày có dữ liệu; logic điền các ngày còn lại)
SELECT occurred_on AS date,
       COALESCE(SUM(CASE WHEN kind = 'income'  THEN amount END), 0) AS income,
       COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount END), 0) AS expense
FROM transactions
WHERE deleted_at IS NULL AND kind IN ('income', 'expense') AND occurred_on BETWEEN :from AND :to
GROUP BY occurred_on ORDER BY occurred_on;
```

Bảng kiểm tra truy vấn (đã chạy trong SQLite với DDL thật và dữ liệu ở mục 4, gồm cả chuyển ví và khoản đã xóa mềm):

| Truy vấn | Kết quả |
|---|---|
| `sumByKind` 01/11–30/11 | thu 17.000.000, chi 3.900.000 |
| `sumByKind` 01/10–31/10 | thu 15.000.000, chi 3.000.000 |
| `sumByKind` 23/11–29/11 | thu 0, chi 1.400.000 |
| `sumByKind` 16/11–22/11 | thu 2.000.000, chi 700.000 |
| `sumByKind` cả năm 2026 | thu 32.000.000, chi 6.900.000 |
| `sumByKind` tháng 12/2026 | thu 0, chi 0 |
| `sumByCategory('expense')` 11/2026 | `Ăn uống` 2.400.000 (2 giao dịch), `Giải trí` 700.000, `Hóa đơn & tiện ích` 500.000, `Di chuyển` 300.000 |
| `sumByCategory('income')` 11/2026 | `Lương` 17.000.000 (2 giao dịch) |
| `sumByDay` 11/2026 | 02/11 (0; 1.000.000), 05/11 (15.000.000; 0), 10/11 (0; 300.000), 12/11 (0; 500.000), 18/11 (2.000.000; 0), 21/11 (0; 700.000), 26/11 (0; 1.400.000); không có 15/11 (đã xóa mềm) và không có chuyển ví |

Chỉ mục dùng: `ix_tx_date` (lọc theo ngày), `ix_tx_category_date` (nhóm theo hạng mục).

## 9. Trường hợp biên và xử lý lỗi

| Tình huống | Hành vi |
|---|---|
| Kỳ không có giao dịch nào | `isEmpty = true`, hiện trạng thái trống (BR-F05-11) |
| Kỳ trước không có dữ liệu | `percent = null`, hiện "Kỳ trước không có dữ liệu" |
| Chỉ có thu, không có chi | Biểu đồ tròn "Chi" trống: hiện "Không có khoản chi trong kỳ này."; chuyển sang "Thu" vẫn xem được |
| Một hạng mục chiếm 100% | Một mảng tròn đầy, `percentTenths = 1000`, hiện "100,0%" |
| 40 hạng mục có dữ liệu | Vẽ 7 mảng + "Còn lại"; chú giải cuộn được |
| Giao dịch có hạng mục đã lưu trữ | Vẫn tính, nhãn "(đã lưu trữ)" |
| Người dùng ghi giao dịch rồi quay lại báo cáo | Báo cáo tính lại khi màn hình lấy lại tiêu điểm (focus) |
| `anchor` sau hôm nay (gọi trực tiếp) | `INVALID_ANCHOR` |
| Năm nhuận, tháng 02 | `range.to = YYYY-02-29`; tháng có 5 đoạn cột nếu ngày 01 không phải thứ Hai (đếm theo BR-F05-08) |
| Kỳ dài (năm) với 50.000 giao dịch | Truy vấn nhóm theo ngày trả tối đa 366 dòng; mục tiêu thời gian ở mục 13 |
| Số rất lớn (tổng thu vượt 99.999.999.999) | Vẫn là số nguyên an toàn; hiển thị đầy đủ chữ số |

## 10. Phụ thuộc module và kiểm tra vòng

| Mã nguồn | Phụ thuộc | Cách dùng | Luật |
|---|---|---|---|
| `reports/logic` | `@/core`; `@/modules/transactions` (qua `index.ts`) | `TransactionsApi.sumByKind`, `sumByCategory`, `sumByDay`, `listCategories` | 4, 6 |
| `reports/ui` | `@/core`, `@/shared`; `reports/logic`, `reports/types`; `@/modules/transactions` | SCR-50; điều hướng sang SCR-12 qua `app/` | 3, 6 |
| `app/(tabs)/reports.tsx` | `@/modules/reports`, `@/modules/transactions` | Ghép; truyền `TransactionFilter` sang SCR-12 | `app/` |

Chiều phụ thuộc: `reports → transactions → wallets`. `reports` không có bảng và không có `data`; `transactions` không biết `reports`. Không có vòng (luật 7).

## 11. Tiêu chí chấp nhận

| Mã | Tiêu chí (Given / When / Then) |
|---|---|
| AC-F05-01 | **Given** dữ liệu ở mục 4, hôm nay 26/11/2026, **when** mở SCR-50 (mặc định Tháng), **then** hiện nhãn "Tháng 11/2026", Chi 3.900.000đ, Thu 17.000.000đ, Chênh lệch 13.100.000đ |
| AC-F05-02 | **Given** như trên, **when** xem dòng so sánh, **then** Chi: "tăng 30% (+900.000đ) so với kỳ trước" màu đỏ; Thu: "tăng 13% (+2.000.000đ)" màu xanh |
| AC-F05-03 | **Given** như trên, **when** xem biểu đồ tròn (Chi), **then** chú giải theo thứ tự `Ăn uống` 61,5%, `Giải trí` 17,9%, `Hóa đơn & tiện ích` 12,8%, `Di chuyển` 7,7% |
| AC-F05-04 | **Given** như trên, **when** bấm `Ăn uống`, **then** SCR-12 liệt kê đúng 2 giao dịch chi `Ăn uống` trong 11/2026 và tổng 2.400.000đ |
| AC-F05-05 | **Given** như trên, **when** bấm thẻ "Chi", **then** SCR-12 liệt kê 5 giao dịch chi, tổng 3.900.000đ, bằng số trên báo cáo |
| AC-F05-06 | **Given** có một chuyển ví 1.000.000đ trong kỳ, **when** xem báo cáo, **then** Thu và Chi không thay đổi |
| AC-F05-07 | **Given** một khoản chi đã bị xóa (xóa mềm) trong kỳ, **when** xem báo cáo, **then** khoản đó không có trong tổng |
| AC-F05-08 | **Given** SCR-50 đang ở Tháng 11/2026, **when** xem nút "›", **then** nút bị vô hiệu; bấm "‹" sang Tháng 10/2026 với Chi 3.000.000đ, Thu 15.000.000đ |
| AC-F05-09 | **Given** chọn "Tuần" ngày 26/11/2026, **when** xem, **then** nhãn "23/11 – 29/11/2026", Chi 1.400.000đ, so tuần trước chi "tăng 100%", thu "giảm 100%"; biểu đồ cột có 7 cột ngày T2…CN |
| AC-F05-10 | **Given** chọn "Năm" 2026, **when** xem, **then** Chi 6.900.000đ, Thu 32.000.000đ; biểu đồ cột có 12 cột T1…T12 |
| AC-F05-11 | **Given** Tháng 11/2026, **when** đếm đoạn cột, **then** có 6 đoạn với chi lần lượt 0, 1.000.000, 800.000, 700.000, 1.400.000, 0 |
| AC-F05-12 | **Given** Tháng 12/2026 chưa có giao dịch, **when** mở, **then** hiện "Chưa có giao dịch trong kỳ này." và nút **Thêm giao dịch**; không có biểu đồ |
| AC-F05-13 | **Given** chuyển công tắc sang "Thu", **when** xem, **then** chú giải chỉ có `Lương` 17.000.000đ (100,0%) |
| AC-F05-14 | **Given** hạng mục `Giải trí` đã lưu trữ, **when** xem 11/2026, **then** chú giải có dòng "Giải trí (đã lưu trữ)" 700.000đ |
| AC-F05-15 | **Given** sau khi ghi thêm một khoản chi 100.000đ ở F01, **when** quay lại tab Báo cáo, **then** Chi tăng 100.000đ |
| AC-F05-16 | **Given** có hơn 8 hạng mục, **when** xem biểu đồ tròn, **then** có đúng một mảng "Còn lại" không bấm được và chú giải đủ mọi hạng mục |
| AC-F05-17 | **Given** chế độ máy bay, **when** xem mọi kỳ, **then** báo cáo hiện bình thường |

## 12. Test case cho `core` và `logic`

Các ngày, khoảng, phần trăm và đoạn cột đã kiểm bằng một bản cài đặt tham chiếu viết nhanh bằng JavaScript (Node 22); tổng theo truy vấn đã kiểm bằng SQLite (mục 8). TC của dịch vụ là kỳ vọng thiết kế dùng `TransactionsApi` giả.

### 12.1 `core/date.ts`: `periodRange` (mở rộng), `previousRange`

| TC | Hàm | Input | Kết quả |
|---|---|---|---|
| TC-F05-01 | `periodRange('year', d)` | `2026-11-26` | `2026-01-01` … `2026-12-31` |
| TC-F05-02 | `previousRange('week', d)` | `2026-11-26` | `2026-11-16` … `2026-11-22` |
| TC-F05-03 | `previousRange('month', d)` | `2026-11-26` | `2026-10-01` … `2026-10-31` |
| TC-F05-04 | `previousRange('month', d)` | `2026-01-15` | `2025-12-01` … `2025-12-31` |
| TC-F05-05 | `previousRange('year', d)` | `2026-11-26` | `2025-01-01` … `2025-12-31` |
| TC-F05-06 | `previousRange('week', d)` | `2026-01-01` | `2025-12-22` … `2025-12-28` |

### 12.2 `core/money.ts`: `percentChange`, `percentTenths`

| TC | Hàm | Input (`current`, `previous`) hoặc (`part`, `sum`) | Kết quả |
|---|---|---|---|
| TC-F05-07 | `percentChange` | 1.500.000, 1.000.000 | 50 |
| TC-F05-08 | `percentChange` | 1.005.000, 1.000.000 | 1 (0,5% làm tròn lên) |
| TC-F05-09 | `percentChange` | 1.004.999, 1.000.000 | 0 |
| TC-F05-10 | `percentChange` | 500.000, 1.000.000 | -50 |
| TC-F05-11 | `percentChange` | 0, 1.000.000 | -100 |
| TC-F05-12 | `percentChange` | 5, 0 | `null` |
| TC-F05-13 | `percentChange` | 0, 0 | `null` |
| TC-F05-14 | `percentChange` | 995.000, 1.000.000 | -1 (-0,5% làm tròn ra xa số 0) |
| TC-F05-15 | `percentChange` | 3.900.000, 3.000.000 | 30 |
| TC-F05-16 | `percentChange` | 17.000.000, 15.000.000 | 13 |
| TC-F05-17 | `percentChange` | 1.400.000, 700.000 | 100 |
| TC-F05-18 | `percentTenths` | 2.400.000, 3.900.000 | 615 |
| TC-F05-19 | `percentTenths` | 700.000, 3.900.000 | 179 |
| TC-F05-20 | `percentTenths` | 500.000, 3.900.000 | 128 |
| TC-F05-21 | `percentTenths` | 300.000, 3.900.000 | 77 |
| TC-F05-22 | `percentTenths` | 1, 3 | 333 |
| TC-F05-23 | `percentTenths` | 2, 3 | 667 |
| TC-F05-24 | `percentTenths` | 5, 5 | 1000 |

### 12.3 `reports/logic/buildBars.ts` (`days` là kết quả `sumByDay`)

| TC | Input | Kết quả |
|---|---|---|
| TC-F05-25 | `month`, `2026-11-01…2026-11-30`, `days` mục 8 | 6 đoạn: `[11-01,11-01]`, `[11-02,11-08]`, `[11-09,11-15]`, `[11-16,11-22]`, `[11-23,11-29]`, `[11-30,11-30]` |
| TC-F05-26 | như TC-F05-25 | chi theo đoạn: 0, 1.000.000, 800.000, 700.000, 1.400.000, 0; thu theo đoạn: 0, 15.000.000, 0, 2.000.000, 0, 0 |
| TC-F05-27 | `month`, `2026-02-01…2026-02-28`, `days = []` | 5 đoạn: `[02-01,02-01]`, `[02-02,02-08]`, `[02-09,02-15]`, `[02-16,02-22]`, `[02-23,02-28]`; mọi giá trị 0 |
| TC-F05-28 | `month`, `2026-12-01…2026-12-31`, `days = []` | 5 đoạn; đoạn đầu `[12-01,12-06]`, đoạn cuối `[12-28,12-31]` |
| TC-F05-29 | `week`, `2026-11-23…2026-11-29`, `days = [{26/11, 0, 1.400.000}]` | 7 đoạn mỗi đoạn một ngày; chi `[0,0,0,1.400.000,0,0,0]` (thứ Năm là đoạn thứ 4) |
| TC-F05-30 | `year`, `2026-01-01…2026-12-31`, `days` gồm 05/10, 03/10, 15/10, 20/10, các ngày tháng 11 | 12 đoạn; tháng 10: thu 15.000.000, chi 3.000.000; tháng 11: thu 17.000.000, chi 3.900.000; 10 tháng còn lại bằng 0 |
| TC-F05-31 | `month` tháng có ngày 01 là thứ Hai (ví dụ `2026-06-01…2026-06-30`), `days = []` | 5 đoạn: `[06-01,06-07]`, `[06-08,06-14]`, `[06-15,06-21]`, `[06-22,06-28]`, `[06-29,06-30]` |

### 12.4 `reports/logic/buildSlices.ts`

Đầu vào `rows` từ `sumByCategory('expense')` 11/2026 và bản đồ hạng mục.

| TC | Input | Kết quả |
|---|---|---|
| TC-F05-32 | 4 hàng của mục 8 | thứ tự `Ăn uống`, `Giải trí`, `Hóa đơn & tiện ích`, `Di chuyển`; `percentTenths` 615, 179, 128, 77; `count` 2, 1, 1, 1 |
| TC-F05-33 | hai hạng mục cùng 500.000: `Đi chơi` và `Di chuyển` | `Di chuyển` trước `Đi chơi` (thứ tự tiếng Việt) |
| TC-F05-34 | hạng mục đã lưu trữ có `total > 0` | có mặt, `archived = true` |
| TC-F05-35 | `rows = []` | `[]` |
| TC-F05-36 | một hàng duy nhất | `percentTenths = 1000` |
| TC-F05-37 | `categoryId` không có trong bản đồ (dữ liệu lỗi) | bỏ qua hàng đó và ghi nhật ký (không ném) |

### 12.5 `reports/logic/reportService.ts` (`TransactionsApi` giả theo mục 8; hôm nay `2026-11-26`)

| TC | Hành động | Kết quả kỳ vọng |
|---|---|---|
| TC-F05-38 | `getReport({ period: 'month', anchor: '2026-11-26' })` | `ok`; `range = 2026-11-01…2026-11-30`; `previousRange = 2026-10-01…2026-10-31`; `totals = { income: 17000000, expense: 3900000, net: 13100000 }`; `previousTotals = { 15000000, 3000000, 12000000 }`; `change.expense = { diff: 900000, percent: 30 }`; `change.income = { diff: 2000000, percent: 13 }`; `isEmpty = false` |
| TC-F05-39 | như TC-F05-38 | `canGoNext = false`; `canGoPrevious = true`; `bars.length = 6`; `expenseSlices.length = 4`; `incomeSlices` = 1 mảng `Lương` 17.000.000, `percentTenths = 1000` |
| TC-F05-40 | `getReport({ period: 'week', anchor: '2026-11-26' })` | `range = 2026-11-23…2026-11-29`; `totals = { 0, 1400000, -1400000 }`; `previousTotals = { 2000000, 700000, 1300000 }`; `change.expense.percent = 100`; `change.income = { diff: -2000000, percent: -100 }`; `bars.length = 7` |
| TC-F05-41 | `getReport({ period: 'year', anchor: '2026-11-26' })` | `totals = { 32000000, 6900000, 25100000 }`; `previousTotals = { 0, 0, 0 }`; `change.expense.percent = null`; `bars.length = 12` |
| TC-F05-42 | `getReport({ period: 'month', anchor: '2026-12-15' })` hôm nay là `2026-11-26` | `error.code = 'INVALID_ANCHOR'`, message "Ngày không hợp lệ." |
| TC-F05-43 | `anchor = '2026-02-30'` | `INVALID_ANCHOR` |
| TC-F05-44 | `anchor = '1999-12-31'` | `INVALID_ANCHOR` |
| TC-F05-45 | `getReport({ period: 'month', anchor: '2026-10-15' })` | `range = 2026-10-01…2026-10-31`; `canGoNext = true` |
| TC-F05-46 | `getReport({ period: 'month', anchor: '2000-01-10' })` | `canGoPrevious = false` |
| TC-F05-47 | tháng 12/2026 không có dữ liệu | `isEmpty = true`; `totals = { 0, 0, 0 }`; `expenseSlices = []`; `bars.length = 5` |
| TC-F05-48 | `shiftAnchor('week', '2026-11-26', -1)` | `'2026-11-19'` |
| TC-F05-49 | `shiftAnchor('month', '2026-11-26', -1)` | `'2026-10-01'` |
| TC-F05-50 | `shiftAnchor('month', '2026-01-15', -1)` | `'2025-12-01'` |
| TC-F05-51 | `shiftAnchor('year', '2026-11-26', 1)` | `'2027-01-01'` |
| TC-F05-52 | `shiftAnchor('month', '2026-10-31', 1)` | `'2026-11-01'` |

## 13. Phi chức năng riêng

| Mã | Yêu cầu | Số đo (dự kiến) |
|---|---|---|
| REQ-F05-NFR-01 | Mở SCR-50 kỳ tháng với 10.000 giao dịch (REQ-NFR-05) | ≤ 500 ms tới khi có số |
| REQ-F05-NFR-02 | Mở kỳ năm với 50.000 giao dịch | ≤ 1.000 ms |
| REQ-F05-NFR-03 | Tính nhất quán | Số trên báo cáo bằng tổng danh sách lọc cùng điều kiện (BR-F05-10); có test đối chiếu (TC-F05-38 với `list`) |
| REQ-F05-NFR-04 | Chạy ngoại tuyến | Không có lời gọi mạng |

## 14. Câu hỏi mở và quyết định mặc định

| Mã | Câu hỏi | Mặc định đang dùng |
|---|---|---|
| PRP-05 | Thư viện vẽ biểu đồ (và UI) chưa được duyệt | Dùng phương án dự phòng ở mục 6 cho tới khi duyệt |
| OQ-14 | Có cần so sánh theo ngày tương ứng (ngày 1–26 của tháng này với ngày 1–26 của tháng trước) thay vì cả tháng trước? | Không; so cả kỳ trước (DEC-51) |
| DEC-22, 23, 41, 51, 52, 53 | Số nguyên cho phần trăm; định dạng; sắp xếp tiếng Việt; so với cả kỳ trước; tối đa 8 mảng; đoạn cột theo tuần thứ Hai–Chủ nhật | Xem `02-decisions.md` |
