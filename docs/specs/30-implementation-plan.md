# 30 – Kế hoạch triển khai cho Claude Code

> Tài liệu này dành cho Claude Code và người điều phối (Quang). Nó chia việc thành các **nhiệm vụ nhỏ có thứ tự**, mỗi nhiệm vụ có file cần tạo, phụ thuộc, tiêu chí xong và câu lệnh gợi ý.
> Thứ tự bám theo đồ thị phụ thuộc: `wallets`, `goals` không phụ thuộc; `transactions → wallets`; `budgets → transactions`; `reports → transactions`; `recurring → transactions, wallets`; `app/` là chỗ ghép.
> Mọi thư viện ở §6 **chưa được duyệt** (PRP). Claude Code **không** tự thêm thư viện: nhiệm vụ nào cần thì dừng và báo.

---

## 1. Quy tắc làm việc (REQ-IMP-01..)

1. **Một nhiệm vụ một lần.** Chỉ làm đúng nhiệm vụ được giao; không làm trước nhiệm vụ sau.
2. **Thứ tự lớp trong mỗi module**: `types.ts` → `core` (hàm thuần + test) → `logic` (+ test với repo giả) → `data` (SQL + test SQL) → `index.ts` → `ui` → `app/` (route mỏng chỉ gọi `ui`).
3. **Test viết cùng lúc với mã**, theo bảng TC ở mục §12 của file tính năng. Tên test bắt đầu bằng mã TC (`20-test-plan.md` REQ-TST-02).
4. **Tiêu chí xong** của nhiệm vụ = `npm run check` xanh (kiểm tra kiểu, ranh giới phụ thuộc, test) + các AC liệt kê trong nhiệm vụ đã tự rà. Chưa xanh thì chưa báo xong.
5. **Không đổi cấu trúc thư mục, không thêm thư viện, không sửa spec.** Nếu spec mâu thuẫn hoặc thiếu: dừng, ghi vào mục "Câu hỏi" của báo cáo, hỏi Quang. Không tự quyết.
6. **Không dùng `new Date()` trong `logic`/`core`**; dùng `Clock` được tiêm vào.
7. **Mọi chuỗi giao diện** đặt trong `src/core/i18n/vi.ts` (`10` §7).
8. Báo cáo cuối nhiệm vụ gồm: file đã tạo/sửa, kết quả `npm run check`, AC đã rà, điều chưa chắc.

## 2. Bản đồ nhiệm vụ

Ký hiệu phụ thuộc: `T00 ← T01` nghĩa là T00 phải xong trước T01.

| Nhóm | Mã | Việc | Phụ thuộc | Cần PRP |
|---|---|---|---|---|
| Nền | T00 | Khung dự án và script kiểm tra | – | PRP-01, PRP-02, PRP-10 |
| | T01 | `core`: kiểu, tiền, ngày, chữ, màu, hạng mục chuỗi | T00 | – |
| | T02 | `infra`: SQLite, migration, đồng hồ, UUID, `settings` | T00, T01 | PRP-01, PRP-02 |
| | T03 | Chỗ ghép, `_layout`, thanh tab, SCR-05, component dùng chung | T01, T02 | PRP-04, PRP-05, PRP-10 |
| F03 | T10 | `wallets`: types, logic, data, `index.ts` | T02 | – |
| | T11 | `wallets`: SCR-30, SCR-32 (SCR-31 để T25) | T03, T10 | – |
| F01 | T20 | `transactions`: types, `core`, `validateDraft`, `formDefaults` | T01, T10 | – |
| | T21 | `transactions`: `createTransactionService`, repo, SQL, `index.ts` | T20 | – |
| | T22 | `transactions`: SCR-10, 11 (biểu mẫu) | T03, T21 | PRP-11 |
| | T23 | `transactions`: SCR-12, 13 (danh sách, lọc), `groupByDate` | T21 | – |
| F02 | T24 | Hạng mục và thẻ: `categoryService`, `tagService`, SQL | T21 | – |
| | T25 | SCR-20..25 và `CategoryPicker`, SCR-31 (lịch sử ví) | T22, T23, T24 | – |
| F03 | T26 | Chuyển tiền: `validateTransfer`, `transferService`, `balanceService` | T21 | – |
| | T27 | SCR-33, SCR-34 | T25, T26 | – |
| F05 | T30 | `TransactionsApi` (tổng hợp) và `reports` logic | T21 | – |
| | T31 | SCR-50 (biểu đồ) | T03, T30 | PRP-05 |
| F04 | T40 | `budgets`: logic, data, `onTransactionChanged` | T21 | – |
| | T41 | SCR-40, 41 | T03, T40 | – |
| F06 | T50 | `recurring`: `core/recurrence`, `validate`, `processDue`, `reminderPlans` | T21, T10 | – |
| | T51 | SCR-60, 61, 62 | T03, T50 | – |
| F07 | T60 | `goals`: `core/goal`, `validateGoal`, `goalService`, data | T02 | – |
| | T61 | SCR-70..73 | T03, T60 | – |
| Nền | T70 | SCR-01 onboarding và SCR-04 cài đặt | T11, T41, T51 | – |
| | T71 | SCR-02 Tổng quan | T31, T41, T51, T61 | – |
| | T72 | Thông báo (`infra`): `BudgetNotifier`, `ReminderScheduler`, quyền, kênh, deep link | T41, T51 | **PRP-03** |
| | T73 | Chạy bù khi mở app, nối vào `_layout` | T50, T72 | – |
| | T74 | Dữ liệu mẫu, màn "Công cụ dev" | T70, T71 | PRP-13 |
| Hoàn thiện | T80 | Rà từng AC thủ công, sửa lỗi, đo NFR | tất cả | – |

Thứ tự gợi ý để giao song song cho nhiều người/phiên: sau T03, bốn nhánh độc lập về `logic`: {T10–T11}, {T60–T61}; sau T21: {T24–T25}, {T26–T27}, {T30–T31}, {T40–T41}, {T50–T51}. Mỗi nhánh một phiên Claude Code riêng, một nhánh git riêng, gộp qua pull request; **chỉ một người sửa** `src/config/composition.ts`, `app/_layout.tsx`, `0001_init.sql`, `00`–`02` để tránh xung đột.

## 3. Chi tiết nhiệm vụ

Mỗi nhiệm vụ: **Đầu vào** (đọc gì) → **Làm** → **File** → **Xong khi**.

### Nhóm Nền

**T00 – Khung dự án**
- Đầu vào: `00-overview.md` §5 (kiến trúc, 8 luật, bố cục), REQ-GLB-01, REQ-GLB-13; `CLAUDE.md` (**đang ghi stack cũ, không theo**, PRP-08).
- Làm: Expo + TypeScript (bản đang dùng của nhóm), `tsconfig` bật `strict`; script `npm run check` = `tsc --noEmit` + `scripts/check-boundaries` + `node --import tsx --test`; thư mục theo `00` §5.8. Script kiểm tra ranh giới đọc `import` của từng file và báo vi phạm 8 luật (ví dụ `logic` import `infra`, module import vào thư mục bên trong module khác).
- File: `package.json`, `tsconfig.json`, `scripts/check-boundaries.*`, khung `src/`, `app/`.
- Xong khi: `npm run check` chạy và xanh trên dự án rỗng; thử cố ý thêm một import vi phạm thì script **đỏ**.

**T01 – `core`**
- Đầu vào: `01-data-model.md` (kiểu), F01 §3, §12.1–12.2; F02 §12.1–12.2; F03 §12.1; `10` §6 (định dạng), `20` §4 (TC-GLB).
- Làm: `types.ts` (`Vnd`, `IsoDate`, `Id`, `Clock`, `IdGenerator`, `Result`, `AppError`), `money.ts` (`vnd`, `formatVnd`, `formatSignedVnd`, `parseAmountText`, `computeBalance`, `computeTotal`, `formatTenths`, `percentChange`, `percentTenths`), `date.ts` (mọi hàm ngày của `10` §6.5 cùng `validateIsoDateForEntry`, `periodRange`, `previousRange`, `daysLeftInPeriod`), `text.ts`, `palette.ts`, `i18n/vi.ts`.
- Xong khi: toàn bộ TC-GLB-01..53 và TC của F01/F02/F03/F04/F05 thuộc `core` đều có test và xanh.

**T02 – `infra`**
- Đầu vào: `01-data-model.md` (DDL và `settings`), `00` §5.6 (tiêm phụ thuộc).
- Làm: mở DB, bật `PRAGMA foreign_keys=ON`, chạy migration từ `docs/specs/migrations/0001_init.sql` (bản đã kiểm bằng SQLite thật, khớp `01-data-model.md`; sao chép vào `src/infra/migrations/`) có kiểm `user_version`, `systemClock` (UTC+7 `today()`), bộ sinh UUID, kho `settings` (get/set theo khóa đã khai báo).
- Xong khi: mở DB lần đầu tạo đủ bảng; chạy lần hai không đổi gì (TC-SQL-07); lỗi migration được ném lên để SCR-05 hiển thị.

**T03 – Chỗ ghép và khung giao diện**
- Đầu vào: `10` toàn bộ, PRP-10.
- Làm: `src/config/composition.ts` (dựng repo, dịch vụ theo thứ tự `wallets` → `transactions` → còn lại; đăng ký `onChanged`); `app/_layout.tsx` theo `10` §3; `app/(tabs)/_layout.tsx` 5 tab; SCR-05; component `src/core/ui/` theo `10` §8; React context cung cấp dịch vụ cho `app/`.
- Xong khi: app mở, hiện 5 tab rỗng đúng nhãn; giả lập lỗi migration thì hiện SCR-05; `npm run check` xanh.

### F03/F01/F02 – Ví, giao dịch, hạng mục

**T10 – `wallets` (logic, data)**: F03 §3, §4 (BR-F03-01..13), §7, §8, §12.1, 12.2, 12.4. File `modules/wallets/{types.ts,logic/validateWallet.ts,logic/walletService.ts,data/walletRepo.ts,index.ts}`. Xong khi: TC-F03 của các mục 12.1, 12.2, 12.4 xanh; `index.ts` export đúng `WalletsApi` (`00` §5.5.1).

**T11 – `wallets` (giao diện)**: SCR-30, SCR-32 (F03 §6), `WalletPicker`. Route `app/wallets/index.tsx`, `app/wallets/edit/[id].tsx`. Xong khi: AC-F03 liên quan ví (thêm, sửa, lưu trữ, ví mặc định) chạy được trên máy.

**T20 – `transactions` (core, validate)**: F01 §3, §4, §12.1–12.4. `validateTransactionDraft`, `getFormDefaults`. Xong khi: TC-F01-01..~40 xanh.

**T21 – `transactions` (dịch vụ, data)**: F01 §7, §8, §12.5; SQL: tạo, sửa, xóa mềm, khôi phục, danh sách có con trỏ phân trang, bộ lọc. `index.ts` export `TransactionChangeEvent`, `TransactionFilter` (kiểu), `TransactionService`. `onChanged` gọi sau mỗi lần ghi thành công. Xong khi: TC-F01 §12.5 xanh và TC-SQL-01, 02, 06 xanh.

**T22 – SCR-10, SCR-11** (F01 §6.1–6.2): chip hạng mục/ví, ngày, thẻ, bàn phím số, id sinh khi mở biểu mẫu (chống lưu hai lần, REQ-NFR-03). Cần PRP-11 hoặc dùng chip "Hôm nay/Hôm qua" + ô nhập `dd/MM/yyyy`.

**T23 – SCR-12, SCR-13**: danh sách nhóm theo ngày (`groupByDate`), lọc, xóa với Hoàn tác 5 giây (DEC-31), danh sách ảo hóa. Xong khi: AC-F01-11, AC-F01-12 chạy được; cuộn 5.000 giao dịch không giật (đo ở T80).

**T24 – Hạng mục và thẻ (logic, data)**: F02 §4, §7, §8, §12.3–12.5 (`categoryService`, `tagService`, `changeCategory`). Xong khi: TC-F02 xanh.

**T25 – SCR-20..25, SCR-31**: quản lý hạng mục, thẻ, `CategoryPicker` (export qua `transactions/index.ts`), lịch sử một ví (dùng `TransactionService.list` với `filter.walletId`, BR-F03-23).

**T26 – Chuyển tiền (logic, data)**: F03 §12.3, 12.5–12.7; ghi hai dòng cùng `transfer_pair_id` trong một giao dịch SQL; `checkSourceBalance`; `balanceService`. TC-SQL-08.

**T27 – SCR-33, SCR-34**: biểu mẫu chuyển (sửa/xóa theo cặp).

### F05 – Báo cáo

**T30 – `TransactionsApi` và `reports` (logic)**: mở rộng `transactions` với `sumByKind`, `sumByCategory`, `sumByDay`, `sumExpenseForCategory` (F05 §8 và `01` §7); `reports/logic/{buildBars,buildSlices,reportService}`. Xong khi: TC-F05-01..52 xanh; số liệu SQL khớp tháng 11 chi 3.900.000, thu 17.000.000.

**T31 – SCR-50**: biểu đồ tròn (tối đa 8 lát + "Còn lại" không chạm được, DEC-52), cột tuần/ngày (DEC-53), so sánh kỳ trước (DEC-51); chạm lát → SCR-12 đã lọc. Cần PRP-05.

### F04 – Ngân sách

**T40 – `budgets` (logic, data)**: F04 §12; `onTransactionChanged` đăng ký ở chỗ ghép; `BudgetNotifier` là cổng (chưa có bản `infra`, dùng bản "không làm gì" cho đến T72). Xong khi: TC-F04-01..61 xanh.

**T41 – SCR-40, SCR-41**: thanh tiến độ, nhãn trạng thái, tạo/sửa chỉ hạn mức (DEC-48).

### F06 – Định kỳ

**T50 – `recurring`**: F06 §12.1–12.7; `processDue` ghi giao dịch **trước** rồi dời con trỏ (DEC-50); dùng `TransactionsApi.createRecurringBatch` với `ON CONFLICT DO NOTHING` (không `INSERT OR IGNORE`). `ReminderScheduler` là cổng (bản "không làm gì" cho đến T72). Xong khi: TC-F06-01..97 xanh; TC-SQL-03, 04 xanh.

**T51 – SCR-60..62**: danh sách, biểu mẫu, bảng "Đã trả"; "Cần xử lý" (`listDue`), "Sắp đến" (`listUpcoming`).

### F07 – Mục tiêu

**T60 – `goals`**: F07 §12; `core/goal.ts` (`periodsLeft`, `requiredPerPeriod`, `goalPercent`, `goalStatus`), `goalService` (đạt/mất đạt tính lại sau mỗi thay đổi, DEC-59; không xóa khoản nạp làm `saved` âm, DEC-60). Xong khi: TC-F07-01..84 xanh.

**T61 – SCR-70..73**: danh sách, biểu mẫu, chi tiết, nạp/rút.

### Hoàn thiện nền

**T70 – SCR-01, SCR-04**: `10` §9; onboarding ghi ví + `default_wallet_id` + `onboarded` trong **một** giao dịch SQL.
**T71 – SCR-02**: `10` §9 (REQ-HOME-01..12), mỗi khối tải độc lập; AC-NAV-04.
**T72 – Thông báo**: `11` toàn bộ; hai bản cài đặt `infra`; xin quyền theo REQ-NTF-31; deep link `10` §4. Chờ PRP-03.
**T73 – Chạy bù khi mở app**: `11` §5; khóa chạy chồng; nối `refreshReminders()`.
**T74 – Dữ liệu mẫu và công cụ dev**: `21`; chờ PRP-13.

**T80 – Rà soát và hoàn thiện**: chạy `20` §6 và AC từng tính năng, kịch bản TC-NTF, đo NFR (`20` §8), sửa lỗi theo mẫu `20` §7.

## 4. Mẫu câu lệnh cho Claude Code

Gửi nguyên văn, thay phần trong `< >`:

```
Làm nhiệm vụ <Txx – tên> trong docs/specs/30-implementation-plan.md.

Đọc theo thứ tự: docs/specs/00-overview.md (§5 kiến trúc và 8 luật), docs/specs/02-decisions.md (các DEC được nhắc), <file tính năng và mục liên quan>, rồi docs/specs/20-test-plan.md §2 (bố cục test).

Quy tắc:
- Chỉ làm nhiệm vụ này. Không thêm thư viện, không đổi cấu trúc thư mục, không sửa spec.
- Viết test cùng lúc với mã. Tên test bắt đầu bằng mã TC.
- Spec mâu thuẫn hoặc thiếu: dừng và hỏi, không tự quyết.
- Xong khi `npm run check` xanh.

Báo cáo cuối: file đã tạo/sửa, kết quả `npm run check`, AC đã rà, điều chưa chắc, câu hỏi.
```

Khi giao nhiệm vụ sửa lỗi: dùng mẫu báo lỗi ở `20` §7 làm đầu vào, kèm mã REQ/BR bị vi phạm.

## 5. Kiểm soát chất lượng giữa các nhiệm vụ

| Mốc | Kiểm tra | Người |
|---|---|---|
| Sau T03 | Mở app trên máy thật: 5 tab, SCR-05 giả lập | Quang |
| Sau T25 | Thêm/sửa/xóa/hoàn tác giao dịch, số dư đúng | Nhóm |
| Sau T31 | Số liệu SCR-50 khớp bảng F05 (tháng 11 chi 3.900.000, thu 17.000.000) | Nhóm |
| Sau T51 | Mở app hai lần không sinh trùng giao dịch định kỳ | Nhóm |
| Sau T74 | Chạy TC-FLOW-01..06 với dữ liệu mẫu | Nhóm |
| Trước nộp | Rà DoD (`20` §9) cho cả 7 tính năng, demo thử `21` §5 hai lần | Cả nhóm |

Một nhiệm vụ trả về mà `npm run check` xanh nhưng **giao diện chưa mở thử trên máy** thì chưa được coi là xong với nhiệm vụ giao diện (T11, T22, T23, T25, T27, T31, T41, T51, T61, T70, T71).

## 6. Thư viện và đề xuất chờ duyệt

Claude Code **chỉ** dùng những gì đã có trong dự án. Mỗi mục dưới đây cần Quang trả lời "đồng ý" trước khi nhiệm vụ liên quan bắt đầu (xem `02-decisions.md`):

| Mã | Nội dung | Chặn nhiệm vụ |
|---|---|---|
| PRP-01 | `expo-sqlite` làm thư viện SQLite | T02 |
| PRP-02 | Thư viện sinh UUID (ví dụ `expo-crypto`) | T02 |
| PRP-03 | `expo-notifications` cho thông báo cục bộ | T72 |
| PRP-04 | Thư viện biểu tượng | T03 |
| PRP-05 | Thư viện giao diện và biểu đồ | T03, T31 |
| PRP-10 | Chỗ ghép `src/config/composition.ts` | T03 |
| PRP-11 | Bộ chọn ngày (nếu không, dùng chip và ô nhập) | T22 |
| PRP-12 | Thư viện SQLite chạy trên Node chỉ để test | test SQL tự động |
| PRP-13 | Màn "Công cụ dev" nạp dữ liệu mẫu và đồng hồ giả | T74 |
| PRP-08 | Cập nhật `CLAUDE.md` và ERD cho khớp bộ spec | T00 (tránh đọc nhầm stack cũ) |

PRP-08 đã được duyệt (26/11/2026); các PRP còn lại chưa duyệt.

## 7. Rủi ro khi triển khai

| Rủi ro | Hậu quả | Cách giảm |
|---|---|---|
| Claude Code đọc `CLAUDE.md` cũ (Flutter, NestJS, PostgreSQL) | Sinh sai stack | Duyệt PRP-08 trước T00; nếu chưa, ghi trong câu lệnh "bỏ qua `CLAUDE.md`, stack theo `00-overview.md`" |
| Hai nhánh cùng sửa `composition.ts`/`_layout.tsx` | Xung đột gộp | Chỉ một người sửa hai file này (§2) |
| `INSERT OR IGNORE` nuốt lỗi `CHECK` | Mất giao dịch định kỳ im lặng | Test TC-SQL-04; luật cứng trong T50 |
| Tính ngày bằng `new Date()` | Sai múi giờ ở gần nửa đêm | Luật 6 ở §1; script kiểm tra cấm `new Date(` trong `core` và `logic` (đề xuất thêm vào `check-boundaries`) |
| Thông báo mất sau khi khởi động lại máy | Mất nhắc hóa đơn | OQ-11, lập lại lịch khi mở app (`11` §6) |
| Test chỉ dùng repo giả nên SQL sai không bị bắt | Sai tổng, sai ràng buộc | TC-SQL (`20` §3); nếu chưa có PRP-12 thì chạy script Python kiểm thủ công |
| Số liệu mẫu và spec lệch nhau | Demo sai số | Sửa cùng lúc (`21` §7) |
