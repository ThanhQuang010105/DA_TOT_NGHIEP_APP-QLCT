# 20 – Kế hoạch kiểm thử

> Tài liệu này dành cho Claude Code và cả nhóm. Phần 1–5 mô tả kiểm thử tự động (máy chạy). Phần 6–8 mô tả kiểm thử thủ công (người chạy trên máy Android).
> Nguyên tắc gốc: REQ-GLB-13 – mỗi hàm trong `core` và `logic` có test chạy bằng `node:test` qua `tsx`; `npm run check` xanh trước khi báo xong.

---

## 1. Chiến lược

| Tầng | Cách kiểm | Công cụ | Ai chạy |
|---|---|---|---|
| `core` (hàm thuần) | Test đơn vị theo bảng vector trong file tính năng | `node:test` + `tsx` | Máy, mỗi lần `npm run check` |
| `logic` (dịch vụ) | Test đơn vị với **repo giả** và **đồng hồ giả** | `node:test` + `tsx` | Máy |
| `data` (SQL) | Kiểm bằng SQLite thật trong bộ nhớ (xem §3) | `node:test` + thư viện SQLite chạy trên Node | Máy |
| `ui` | **Không** có test tự động ở bản này; dùng kịch bản thủ công | – | Thành viên |
| `infra` (thông báo) | Kịch bản thủ công trên máy thật (`11` §8.2) | – | Thành viên |
| Toàn hệ thống | Kịch bản chấp nhận dựa trên AC và bộ dữ liệu mẫu (`21`) | – | Thành viên |

Lý do không test `ui` tự động: thư viện giao diện chưa chốt (PRP-05) và chi phí dựng môi trường kiểm thử React Native lớn so với phạm vi đồ án. Nếu nhóm muốn, đây là một đề xuất mới (không có trong 7 tính năng cơ bản).

## 2. Bố cục thư mục kiểm thử (REQ-TST-01)

Test đặt **cạnh mã nguồn**, đuôi `.test.ts`:

```
src/
  core/
    money.ts            money.test.ts      (gồm formatVnd, parseAmountText, formatTenths)
    date.ts             date.test.ts       (gồm hàm hiển thị ngày)
    recurrence.ts       recurrence.test.ts
    goal.ts             goal.test.ts
    budget.ts           budget.test.ts
    text.ts             text.test.ts
    palette.ts          palette.test.ts
  modules/<tên>/
    logic/<x>.ts        <x>.test.ts
    data/               <x>.sql.test.ts      (kiểm SQL, xem §3)
  test-support/
    fakes.ts            repo giả, đồng hồ giả, cổng giả (FakeNotifier, FakeScheduler)
    sqlite.ts           mở SQLite trong bộ nhớ và chạy migration thật
```

Quy tắc:
- **REQ-TST-02** Tên test (`test('...')`) bắt đầu bằng mã TC: `test('TC-F04-23: …', …)`. Nhờ đó tìm ngược từ spec sang mã dễ dàng và script ở `31-traceability.md` kiểm được TC nào chưa có test.
- **REQ-TST-03** Test không dùng đồng hồ thật hoặc số ngẫu nhiên. Đồng hồ giả cố định `2026-11-26T03:00:00.000Z` (UTC) = `2026-11-26 10:00` giờ UTC+7, hôm nay = `2026-11-26`, thứ Năm.
- **REQ-TST-04** Mỗi TC trong spec có **đúng một** test tương ứng. Một test có thể kiểm nhiều giá trị nếu TC là bảng vector, nhưng tên test vẫn một mã.
- **REQ-TST-05** `src/test-support/` không được import từ mã chạy thật; quy tắc kiểm tra ranh giới (`npm run check:boundaries`) loại thư mục này ra khỏi ứng dụng.
- **REQ-TST-06** Không thêm thư viện kiểm thử mới. Chỉ dùng `node:test`, `node:assert/strict` và `tsx` (đã có).

## 3. Kiểm SQL bằng SQLite thật (REQ-TST-10..13)

Các quy tắc SQL quan trọng (trigger cấm xóa cứng, kiểm loại hạng mục, khóa duy nhất định kỳ, `ON CONFLICT DO NOTHING`, cặp chuyển tiền) **không** chứng minh được bằng repo giả. Vì vậy:

- **REQ-TST-10** `src/test-support/sqlite.ts` mở cơ sở dữ liệu trong bộ nhớ, **bật `PRAGMA foreign_keys=ON`**, chạy đúng file migration `0001_init.sql` như app chạy.
- **REQ-TST-11** Thư viện SQLite chạy trên Node để kiểm thử là **đề xuất mới** (PRP-12, xem `30` §6): chỉ là `devDependency`, không vào bản build app. Cho đến khi nhóm đồng ý, test SQL chạy bằng script Python (`sqlite3` có sẵn) như đã làm khi viết spec (`test_ddl.py`, `test_f03.py`…), và được đánh dấu "kiểm thủ công".
- **REQ-TST-12** Mỗi truy vấn chuẩn ở `01-data-model.md` §7 có ít nhất một test SQL với dữ liệu cố định; kết quả mong đợi là số liệu trong file tính năng (ví dụ F05: tháng 11 chi 3.900.000, thu 17.000.000).
- **REQ-TST-13** Các test SQL bắt buộc (không thể bỏ):

| Mã | Kiểm | Mong đợi |
|---|---|---|
| TC-SQL-01 | `DELETE` một giao dịch | Bị trigger chặn (lỗi) |
| TC-SQL-02 | Chèn giao dịch `expense` với hạng mục loại `income` | Bị trigger chặn |
| TC-SQL-03 | Chèn hai dòng định kỳ cùng `(rule_id, due_on)` bằng `ON CONFLICT DO NOTHING` | Chỉ một dòng được ghi, không lỗi |
| TC-SQL-04 | Chèn dòng vi phạm `CHECK` (ví dụ `amount = 0`) bằng `ON CONFLICT DO NOTHING` | **Vẫn báo lỗi** `CHECK` (không bị nuốt, DEC-50) |
| TC-SQL-05 | Xóa ví có giao dịch khi `foreign_keys=ON` | Bị chặn theo ràng buộc |
| TC-SQL-06 | Truy vấn loại trừ cặp chuyển tiền với `excludePairId` rỗng/null | Trả đủ dòng (không dùng `IS NOT :exclude`, DEC-44) |
| TC-SQL-07 | Chạy migration hai lần liên tiếp | Lần hai không lỗi và không đổi dữ liệu |
| TC-SQL-08 | Số dư ví tính từ giao dịch với ví có chuyển đi/đến và giao dịch đã xóa mềm | Khớp bảng ở F03 §8.3 |

## 4. Bộ vector chung cho `core` (TC-GLB)

Vector đã được chạy thử bằng script (`/home/claude/work/fmt.js`, `ref34.js`). Test của Claude Code phải cho **đúng** các giá trị này. Nếu mã chạy cho giá trị khác, mã sai (không sửa vector trừ khi có quyết định mới).

| Mã | Hàm | Đầu vào | Kết quả |
|---|---|---|---|
| TC-GLB-01 | `formatVnd` | `1234567` | `1.234.567đ` |
| TC-GLB-02 | `formatVnd` | `0` | `0đ` |
| TC-GLB-03 | `formatVnd` | `-100000` | `-100.000đ` |
| TC-GLB-04 | `formatVnd` | `999` | `999đ` |
| TC-GLB-05 | `formatVnd` | `99999999999` | `99.999.999.999đ` |
| TC-GLB-06 | `formatSignedVnd` | `'expense', 50000` | `-50.000đ` |
| TC-GLB-07 | `formatSignedVnd` | `'income', 8000000` | `+8.000.000đ` |
| TC-GLB-08 | `formatSignedVnd` | `'transfer_out', 1000000` | `-1.000.000đ` |
| TC-GLB-09 | `parseAmountText` | `'50.000'` và `'50,000'` | `50000` (cả hai) |
| TC-GLB-10 | `parseAmountText` | `'007'` | `7` |
| TC-GLB-11 | `parseAmountText` | `'0'` | `0` |
| TC-GLB-12 | `parseAmountText` | `'abc'` | `null` |
| TC-GLB-13 | `parseAmountText` | `''` | `null` |
| TC-GLB-14 | `parseAmountText` | `'100000000000'` | `100000000000` |
| TC-GLB-15 | `formatDate` | `'2026-11-05'` | `05/11/2026` |
| TC-GLB-16 | `formatDayMonth` | `'2026-11-05'` | `05/11` |
| TC-GLB-17 | `weekdayLabel` | `'2026-11-26'` | `Thứ Năm` |
| TC-GLB-18 | `weekdayLabel` | `'2026-11-29'` | `Chủ nhật` |
| TC-GLB-19 | `weekdayLabel` | `'2026-11-23'` | `Thứ Hai` |
| TC-GLB-20 | `monthLabel` | `'2026-11-26'` | `Tháng 11/2026` |
| TC-GLB-21 | `weekLabel` | `'2026-11-23','2026-11-29'` | `23/11 – 29/11/2026` |
| TC-GLB-22 | `formatTenths` | `615` | `61,5%` |
| TC-GLB-23 | `formatTenths` | `1000` | `100,0%` |
| TC-GLB-24 | `formatTenths` | `77` | `7,7%` |
| TC-GLB-25 | `isIsoDate` | `'2026-2-3'`, `'26/11/2026'`, `'2026-13-01'`, `'2026-00-10'`, `'2026-04-31'` | tất cả `false` |
| TC-GLB-26 | `isIsoDate` | `'2000-01-01'` | `true` |
| TC-GLB-27 | `addDays` | `'2026-11-30', 1` | `2026-12-01` |
| TC-GLB-28 | `addDays` | `'2026-03-01', -1` | `2026-02-28` |
| TC-GLB-29 | `addDays` | `'2028-02-28', 1` | `2028-02-29` |
| TC-GLB-30 | `addDays` | `'2026-12-31', 366` | `2028-01-01` |
| TC-GLB-31 | `addDays` | `'2026-11-26', 0` | `2026-11-26` |
| TC-GLB-32 | `addMonthsClamped` | `'2026-01-31', 1` | `2026-02-28` |
| TC-GLB-33 | `addMonthsClamped` | `'2028-01-31', 1` | `2028-02-29` |
| TC-GLB-34 | `addMonthsClamped` | `'2026-11-30', 3` | `2027-02-28` |
| TC-GLB-35 | `addMonthsClamped` | `'2026-11-26', -12` | `2025-11-26` |
| TC-GLB-36 | `addMonthsClamped` | `'2026-01-15', -1` | `2025-12-15` |
| TC-GLB-37 | `addMonthsClamped` | `'2026-03-31', -1` | `2026-02-28` |
| TC-GLB-38 | `addMonthsClamped` | `'2026-05-31', 12` | `2027-05-31` |
| TC-GLB-39 | `startOfWeek` | `'2026-11-26'` | `2026-11-23` |
| TC-GLB-40 | `startOfWeek` | `'2026-11-29'` (Chủ nhật) | `2026-11-23` |
| TC-GLB-41 | `startOfWeek` | `'2026-03-01'` | `2026-02-23` |
| TC-GLB-42 | `endOfWeek` | `'2026-11-29'` | `2026-11-29` |
| TC-GLB-43 | `endOfWeek` | `'2026-11-23'` | `2026-11-29` |
| TC-GLB-44 | `startOfMonth` | `'2026-02-14'` | `2026-02-01` |
| TC-GLB-45 | `endOfMonth` | `'2026-02-14'` | `2026-02-28` |
| TC-GLB-46 | `endOfMonth` | `'2028-02-14'` | `2028-02-29` |
| TC-GLB-47 | `endOfMonth` | `'2026-12-31'` | `2026-12-31` |
| TC-GLB-48 | `endOfMonth` | `'2026-04-30'` | `2026-04-30` |
| TC-GLB-49 | `daysBetween` | `'2026-11-23','2026-11-26'` | `3` |
| TC-GLB-50 | `daysBetween` | `'2026-11-26','2026-11-23'` | `-3` |
| TC-GLB-51 | `daysBetween` | `'2026-12-30','2027-01-02'` | `3` |
| TC-GLB-52 | `daysBetween` | `'2028-02-28','2028-03-01'` | `2` |
| TC-GLB-53 | `daysBetween` | `'2026-11-26','2026-11-26'` | `0` |

Ghi chú: các tên `formatVnd`, `formatSignedVnd`, `parseAmountText`, `addDays`, `addMonthsClamped`, `daysBetween`, `startOfWeek`, `startOfMonth`, `endOfMonth` đã có trong file tính năng. Tên `isIsoDate`, `endOfWeek`, `formatDate`, `formatDayMonth`, `weekdayLabel`, `monthLabel`, `weekLabel`, `formatTenths` do `10-navigation-and-ui.md` §6 đặt mới. Test chung một file với test của tính năng nếu trùng hàm; giữ cả hai mã TC.

## 5. Chỉ mục AC và TC theo tính năng

Số liệu đếm bằng `tools/trace.py` từ các file `features/*.md` (mã khác nhau, không đếm trùng; REQ chỉ tính `REQ-Fxx-nn`, không tính `REQ-Fxx-NFR-nn`). Cột "File test" là nơi Claude Code đặt test theo spec §12 của từng tính năng.

| Tính năng | AC | TC | BR | REQ | Nhóm test trong spec §12 |
|---|---|---|---|---|---|
| F01 Giao dịch thủ công | 18 | 82 | 16 | 7 | 12.1 `core/money`, 12.2 `core/date`, 12.3 `validateDraft`, 12.4 `formDefaults`, 12.5 `createTransactionService`, 12.6 `groupByDate` |
| F02 Hạng mục và thẻ | 18 | 58 | 16 | 8 | 12.1 `core/text`, 12.2 `core/palette`, 12.3 `categoryService`, 12.4 `tagService`, 12.5 `changeCategory` |
| F03 Ví và chuyển tiền | 21 | 92 | 24 | 9 | 12.1 `computeBalance`, 12.2 `validateWallet`, 12.3 `validateTransfer`, 12.4 `walletService`, 12.5 `transferService`, 12.6 `checkSourceBalance`, 12.7 `balanceService` |
| F04 Ngân sách và cảnh báo | 18 | 61 | 17 | 6 | 12.1 `periodRange`, 12.2 `budget`, 12.3 `validateBudget`/`budgetService`, 12.4 `onTransactionChanged` |
| F05 Báo cáo | 17 | 52 | 14 | 7 | 12.1 `periodRange`/`previousRange`, 12.2 `percentChange`/`percentTenths`, 12.3 `buildBars`, 12.4 `buildSlices`, 12.5 `reportService` |
| F06 Giao dịch định kỳ | 19 | 97 | 20 | 6 | 12.1–12.3 `core/recurrence`, 12.4 `validateRecurring`, 12.5 `processDue`, 12.6 `recurringService`, 12.7 `reminderPlans` |
| F07 Mục tiêu tiết kiệm | 16 | 84 | 15 | 7 | 12.1 `periodsLeft`, 12.2 `requiredPerPeriod`/`goalPercent`, 12.3 `goalStatus`, 12.4 `validateGoal`, 12.5 `validateContributionDraft`, 12.6 `goalService` |
| **Tổng** | **127** | **526** | **122** | **50** | |
| Chung (`TC-GLB`) | – | 53 | – | – | §4 tài liệu này |
| SQL (`TC-SQL`) | – | 8 | – | – | §3 tài liệu này |
| Điều hướng (`TC-NAV`) | 8 (AC-NAV) | 8 | – | – | §6 tài liệu này |
| Thông báo (`TC-NTF`) | – | 13 | – | – | `11` §8.2 |

Chú ý: các hàm lõi xuất hiện ở nhiều tính năng (ví dụ `core/date.ts` ở F01, F04, F05, F06; `core/money.ts` ở F01, F03, F05). Khi hai file đặt test cho cùng một hàm, **gộp vào một file test** (`date.test.ts`), tên test giữ mã TC của từng tính năng.

## 6. Kịch bản thủ công theo màn hình (TC-NAV và luồng chính)

Dùng dữ liệu mẫu ở `21-seed-and-demo.md`. Chạy trên Android thật hoặc máy ảo.

| Mã | Các bước | Kết quả mong đợi |
|---|---|---|
| TC-NAV-01 | Cài mới, mở app | Hiện SCR-01 với tên ví `Tiền mặt`, số dư `0đ` |
| TC-NAV-02 | Bỏ trống tên ví rồi bấm Bắt đầu | Lỗi gắn dưới trường tên ví; vẫn ở SCR-01 |
| TC-NAV-03 | Nhập tên và bấm Bắt đầu | Vào SCR-02; mở lại app vào thẳng SCR-02 |
| TC-NAV-04 | Ở SCR-01 bấm Back | Thoát app, không tạo ví |
| TC-NAV-05 | Ở SCR-02 chạm FAB `+` | Mở SCR-10 |
| TC-NAV-06 | Chuyển lần lượt 5 tab | Đúng thứ tự, nhãn; FAB chỉ ở tab 1 và 2 |
| TC-NAV-07 | Ở SCR-10 nhập số tiền rồi bấm Back | Hỏi "Bỏ thay đổi?"; chọn "Tiếp tục sửa" giữ nguyên dữ liệu đã nhập |
| TC-NAV-08 | Ở SCR-04 bật/tắt công tắc, thoát và vào lại | Giá trị được giữ |

Luồng chính phải chạy xuôi (không lỗi, số liệu khớp) trước khi nộp:

| Mã | Luồng |
|---|---|
| TC-FLOW-01 | Tạo ví → thêm thu → thêm chi → xem SCR-02, SCR-12, SCR-50: số liệu khớp từng đồng |
| TC-FLOW-02 | Tạo ngân sách → thêm chi đến 80% → có cảnh báo; thêm tiếp đến vượt → đổi sang "vượt" |
| TC-FLOW-03 | Chuyển tiền giữa hai ví → tổng số dư không đổi; SCR-50 không tính chuyển tiền vào thu/chi |
| TC-FLOW-04 | Tạo quy tắc `auto` hàng tháng bắt đầu tháng trước → mở app có giao dịch được sinh đúng số lần, không trùng khi mở lại |
| TC-FLOW-05 | Tạo mục tiêu → nạp tiền → đạt 100% → rút ra khiến dưới 100% → trạng thái quay lại "đang thực hiện" |
| TC-FLOW-06 | Xóa giao dịch → Hoàn tác trong 5 giây → số dư và báo cáo trở lại như cũ |

## 7. Mẫu báo lỗi (REQ-TST-20)

Mọi lỗi tìm thấy khi chạy kịch bản thủ công ghi theo mẫu sau (dùng cho cả nhóm, một lỗi một bản ghi):

```
Mã lỗi: BUG-001
Tìm thấy bởi / ngày: <tên>, <YYYY-MM-DD>
Máy: <hãng, kiểu, phiên bản Android>
Bản build: <commit hoặc ngày>
Kịch bản liên quan: <TC-... hoặc AC-...>
Các bước tái hiện:
  1. ...
Kết quả thực tế:
Kết quả mong đợi (theo spec, ghi mã REQ/BR):
Mức độ: <Chặn | Nghiêm trọng | Nhẹ | Giao diện>
Ảnh/video: <đường dẫn>
Trạng thái: <Mới | Đang sửa | Đã sửa | Không phải lỗi>
```

Mức độ:
- **Chặn**: không dùng được tính năng (app thoát, dữ liệu sai số tiền).
- **Nghiêm trọng**: làm sai quy tắc nghiệp vụ nhưng còn dùng được.
- **Nhẹ**: lỗi hiển thị, chữ, lệch căn.
- **Giao diện**: không đúng quy ước `10` §5 nhưng không sai chức năng.

Nguyên tắc sửa lỗi: nếu lỗi do spec sai/thiếu → sửa **spec trước**, sau đó sửa mã. Mọi thay đổi spec ghi vào `02-decisions.md` thành DEC mới.

## 8. Đo yêu cầu phi chức năng (NFR)

Mã và yêu cầu lấy từ `00-overview.md` (bảng `REQ-NFR`), là bảng chuẩn. Số đo hiệu năng làm trên **máy Android thật** của nhóm, với dữ liệu mẫu ở `21-seed-and-demo.md`; ngưỡng là **dự kiến**.

| Mã | Cách kiểm trong kế hoạch này |
|---|---|
| REQ-NFR-01 | Đếm số chạm để tạo một giao dịch chi từ SCR-02 (theo AC của F01); ghi kết quả 5 lần |
| REQ-NFR-02 | Bật chế độ máy bay, chạy TC-FLOW-01..06; tất cả phải chạy được |
| REQ-NFR-03 | Test tự động: bấm lưu hai lần liên tiếp chỉ tạo 1 dòng; mở app hai lần liên tiếp không sinh giao dịch định kỳ thứ hai (TC-F06 và TC-SQL-03). Thủ công: buộc dừng app ngay sau khi lưu, mở lại, giao dịch còn nguyên |
| REQ-NFR-04 | Đối chiếu `package.json` với danh sách thư viện được duyệt; không có SDK quảng cáo/phân tích |
| REQ-NFR-05 | Bấm giờ: lưu xong đến lúc hiện xác nhận (dự kiến ≤ 300 ms); cuộn SCR-12 với 5.000 giao dịch; mở SCR-50 kỳ tháng với 10.000 giao dịch (dự kiến ≤ 500 ms). Sinh dữ liệu bằng script ở `21` §6 |
| REQ-NFR-06 | Rà mã nguồn: không có khóa bí mật, không có lời gọi mạng |
| REQ-NFR-07 | Xem từng màn hình: toàn bộ chữ tiếng Việt; tiền `1.234.567đ`; ngày `dd/MM/yyyy` (vector §4) |
| REQ-NFR-08 | Kiểm tra bằng mắt vùng chạm ≥ 48dp, chữ ≥ 14sp trên SCR-02, SCR-10, SCR-40; đặt cỡ chữ hệ thống lớn nhất và xem số tiền không bị cắt |
| REQ-NFR-09 | Theo cấu hình dự án: chỉ có mục tiêu Android |

## 9. Điều kiện hoàn thành một tính năng (Definition of Done)

Một tính năng Fxx chỉ được coi là xong khi **tất cả** đúng:
1. `npm run check` xanh (kiểu, ranh giới, test).
2. Mọi TC của Fxx có test tự động với tên bắt đầu bằng mã TC (script ở `31` kiểm).
3. Mọi AC của Fxx đã chạy thủ công và ghi kết quả "Đạt" kèm ngày và tên người chạy.
4. Không có lỗi mức Chặn hoặc Nghiêm trọng còn mở.
5. `02-decisions.md` đã cập nhật mọi quyết định phát sinh khi làm.
6. Mã không thêm thư viện hoặc đổi cấu trúc thư mục ngoài PRP đã duyệt.
