# 00-overview.md — Tổng quan đặc tả (7 tính năng cơ bản)

> Đường dẫn: `docs/specs/00-overview.md` · Pha 1.
> Đối tượng đọc: Claude Code (không thể hỏi lại nhóm) và thành viên nhóm khi kiểm thử.
> Mọi chỗ mơ hồ đã được chốt trong `02-decisions.md` (mã `DEC-xx`). Con số chưa chắc ghi là "dự kiến".
> Đã có tài liệu kiến trúc (A) từ Pha 2; mục 5 bám theo tài liệu đó. Vẫn chưa có: sơ đồ dữ liệu dùng chung (B, đã tự thiết kế ở `01-data-model.md`), thời gian còn lại đến buổi demo (D), bảng nỗi đau kèm số liệu khảo sát (C, phần số liệu). Cách xử lý từng thiếu sót nằm ở `02-decisions.md` mục 4.

## 1. Mục tiêu và phạm vi

**Sản phẩm.** Ứng dụng quản lý chi tiêu cá nhân bằng tiếng Việt, tiền tệ VND, chạy trên Android. Tên ứng dụng chưa chốt, trong tài liệu gọi là "ứng dụng" (DEC-02). Người dùng mục tiêu là người trẻ ở Việt Nam.

**Mục tiêu của đợt này.** Dựng được 7 tính năng cơ bản chạy ngoại tuyến, đủ để nhóm tự kiểm thử và demo cho giảng viên.

**Trong phạm vi:**

| Mã | Tính năng | Module chính |
|---|---|---|
| F01 | Ghi thu/chi thủ công (sửa, xóa mềm) | transactions |
| F02 | Danh mục và thẻ (tag) | transactions |
| F03 | Quản lý nhiều ví và chuyển tiền giữa ví | wallets (ví) và transactions (chuyển ví, số dư) |
| F04 | Ngân sách và cảnh báo | budgets |
| F05 | Báo cáo theo kỳ | reports |
| F06 | Giao dịch định kỳ và nhắc hóa đơn | recurring |
| F07 | Mục tiêu tiết kiệm | goals |
| N01 | Khởi tạo lần đầu (nền tảng): tạo ví đầu tiên | wallets |
| N02 | Màn hình chính (nền tảng) | ghép ở `app/` |
| N03 | Danh mục mặc định (nền tảng): đã nằm trong migration 0001 | transactions |
| N04 | Cài đặt tối thiểu (nền tảng): bật/tắt thông báo, giờ nhắc, lối vào quản lý ví/hạng mục/thẻ | ghép ở `app/` |

Các mục N01–N04 là hạng mục **nền tảng**, không phải tính năng mới.

**Ngoài phạm vi (đặc tả ở đợt riêng):** 5 tính năng nâng cao (phát hiện bất thường, giải thích nguyên nhân, nhập bằng chat/giọng nói, quét hóa đơn, đọc thông báo ngân hàng) và chia tiền chuyến đi. Phần chừa chỗ gắn duy nhất ở đợt này là cột `transactions.source` (DEC-18).

**Không làm ở đợt này (từ kế hoạch của nhóm):** dự đoán số dư cuối tháng, trợ lý hỏi đáp tổng quát, liên kết ngân hàng trực tiếp, ví chia sẻ, thẻ tín dụng, vay nợ, đa tiền tệ, thanh toán và tiền gửi gắn tiền thật.

## 2. Người dùng (giả định thiết kế, không phải số liệu khảo sát)

| Mã | Mô tả | Hành vi quan trọng cho thiết kế |
|---|---|---|
| U1 | Sinh viên, nhận trợ cấp hằng tháng, chi tiêu chủ yếu bằng tiền mặt và ví điện tử | Giao dịch nhỏ, nhiều; cần ghi nhanh một tay |
| U2 | Người mới đi làm, nhận lương vào tài khoản ngân hàng | Có khoản cố định hằng tháng (tiền nhà, internet); muốn đặt hạn mức theo hạng mục |

Cả hai dùng một thiết bị Android, một người dùng, không có đăng nhập (DEC-03).

## 3. Thuật ngữ

| Thuật ngữ | Định nghĩa |
|---|---|
| Giao dịch | Một dòng trong bảng `transactions`: một khoản chi, một khoản thu, hoặc một nửa của một lần chuyển ví |
| Chi (`expense`), Thu (`income`) | Hai loại giao dịch làm thay đổi tổng tài sản của người dùng |
| Chuyển ví | Dịch chuyển tiền giữa hai ví của chính người dùng. Gồm hai giao dịch `transfer_out` và `transfer_in` cùng `transfer_pair_id`. Không phải thu, không phải chi |
| Hạng mục (category) | Nhóm phân loại của một khoản thu hoặc chi, ví dụ "Ăn uống". Có loại `expense` hoặc `income` |
| Thẻ (tag) | Nhãn tự do gắn thêm vào giao dịch, ví dụ "đi chơi" |
| Ví (wallet) | Nơi giữ tiền: `cash`, `bank` hoặc `e_wallet` |
| Số dư ví | `initial_balance` cộng các khoản thu và chuyển vào, trừ các khoản chi và chuyển ra, chưa xóa mềm. Đây là số dư theo sổ ghi chép trong app, có thể lệch số dư thật nếu người dùng quên ghi |
| Kỳ | Tuần (thứ Hai đến Chủ nhật), tháng dương lịch, hoặc năm dương lịch |
| Ngân sách | Hạn mức chi thường trực cho một hạng mục chi và một loại kỳ (tuần hoặc tháng) |
| Xóa mềm | Đặt `deleted_at`, dòng vẫn nằm trong bảng nhưng mọi truy vấn của app bỏ qua |
| Lưu trữ | Đặt `archived_at` cho ví hoặc hạng mục: ẩn khỏi danh sách chọn, giữ nguyên dữ liệu cũ |
| Đồng | VND, số nguyên, không có số lẻ. Kiểu `Vnd` trong code |
| Nền tảng | Hạng mục bắt buộc để app chạy, không tính là tính năng mới |

## 4. Mã số và quy ước chung

| Loại | Dạng mã | Ví dụ | Ghi ở |
|---|---|---|---|
| Yêu cầu chung | `REQ-GLB-nn` | REQ-GLB-03 | file này |
| Yêu cầu phi chức năng | `REQ-NFR-nn` | REQ-NFR-01 | file này |
| Yêu cầu tính năng | `REQ-Fxx-nn` | REQ-F01-04 | `features/Fxx-*.md` |
| Quy tắc nghiệp vụ | `BR-Fxx-nn` | BR-F04-02 | `features/Fxx-*.md` |
| Tiêu chí chấp nhận | `AC-Fxx-nn` | AC-F01-03 | `features/Fxx-*.md` |
| Màn hình | `SCR-nn`, đánh số theo dải: 01–09 nền tảng, 10–19 F01, 20–29 F02, 30–39 F03, 40–49 F04, 50–59 F05, 60–69 F06, 70–79 F07 | SCR-12 | tệp tính năng; gom ở `10-navigation-and-ui.md` |
| Test case | `TC-Fxx-nn` (tính năng) hoặc `TC-GLB-nn` (dùng chung) | TC-F05-06 | `features/` và `20-test-plan.md` |
| Quyết định | `DEC-nn` | DEC-07 | `02-decisions.md` |
| Đề xuất cần duyệt | `PRP-nn` | PRP-02 | `02-decisions.md` |
| Câu hỏi mở | `OQ-nn` | OQ-01 | `02-decisions.md` |

Quy ước đặt tên trong code: tên bảng, cột, hàm, kiểu, tệp bằng tiếng Anh (`snake_case` trong SQL, `camelCase` cho hàm/biến, `PascalCase` cho kiểu). Chuỗi hiển thị cho người dùng và thông báo lỗi bằng tiếng Việt.

## 5. Kiến trúc: module, tầng và phụ thuộc

> Phần này bám theo tài liệu kiến trúc của nhóm ("Modular Monolith kết hợp N-Layer"). Chỗ tài liệu đó im lặng, bộ spec đưa ra đề xuất và ghi rõ ở `02-decisions.md` (DEC-01, PRP-10, mục 4 các mã C11–C15). Nếu tài liệu kiến trúc và mục này khác nhau thì **tài liệu kiến trúc thắng**.

### 5.1 Cây thư mục (tóm tắt từ tài liệu kiến trúc)

```
app/                 Màn hình Expo Router. Mỏng, chỉ ghép UI của module
src/
  core/              Hàm thuần: tiền, chia tiền, thống kê, ngày. KHÔNG phụ thuộc gì khác
  shared/            Component, theme, tiện ích dùng chung cho giao diện
  infra/             SQLite + migration, client Supabase, client Edge Function, thông báo
  config/            Cấu hình
  modules/
    transactions/ wallets/ budgets/ goals/ recurring/ reports/ insights/ capture/ trips/
    (mỗi module: ui/ logic/ data/ types.ts index.ts)
scripts/             Script kiểm tra luật phụ thuộc
tests/               Test và helper
```

Đợt này dùng 6 module: `transactions`, `wallets`, `budgets`, `goals`, `recurring`, `reports`. Ba module `insights`, `capture`, `trips` thuộc đợt sau. Dấu `@/` là bí danh của `src/`.

### 5.2 Vai trò tầng trong một module

| Tầng | Vai trò | Được làm | Không được làm |
|---|---|---|---|
| `ui` | Màn hình, component, hook (controller) | Gọi `logic`, hiển thị kết quả | Tính tiền, viết SQL |
| `logic` | Quy tắc nghiệp vụ (service) | Kiểm tra, tính toán, gọi `data` qua interface | Import React, viết SQL |
| `data` | Đọc/ghi dữ liệu (repository) | Viết SQL, dùng `infra` | Chứa quy tắc nghiệp vụ |

`types.ts` chứa kiểu dữ liệu **và các interface** của module (kể cả interface repository, DEC-01). `index.ts` là cửa chung.

### 5.3 Luật phụ thuộc của tài liệu kiến trúc (bắt buộc)

| # | Luật |
|---|---|
| 1 | `core` chỉ import `core` |
| 2 | `infra` chỉ import `core` và `infra` |
| 3 | `ui` import: `logic` và types cùng module, `core`, `shared`, module khác qua `@/modules/<tên>` |
| 4 | `logic` import: `data` và types cùng module, `core`, module khác qua index. Không import `ui` hay `infra` |
| 5 | `data` import: types cùng module, `core`, `infra`. Không import `logic` hay `ui` |
| 6 | Không import sâu vào module khác (`@/modules/wallets/logic/x` là SAI; dùng `@/modules/wallets`) |
| 7 | Không có vòng phụ thuộc giữa các module |
| 8 | Dùng bí danh `@/` cho `src/` |

### 5.4 Sở hữu dữ liệu

| Module | Bảng sở hữu | Ghi chú |
|---|---|---|
| wallets | `wallets` | |
| transactions | `transactions`, `categories`, `tags`, `transaction_tags` | Danh mục và thẻ không có module riêng, thuộc transactions |
| budgets | `budgets`, `budget_alerts` | |
| recurring | `recurring_rules` | |
| goals | `goals`, `goal_contributions` | |
| reports | không có | Chỉ đọc qua `@/modules/transactions` |
| (dùng chung) | `settings` | Hàm đọc/ghi `settings` đặt ở `infra` (xem `01-data-model.md` mục 4.3) |

Quy tắc: câu SQL của module chỉ đụng bảng do module đó sở hữu. Cần dữ liệu của bảng khác thì gọi qua `index.ts` của module sở hữu và ghép ở `logic`.

### 5.5 Chiều phụ thuộc giữa module (đề xuất, DEC-01)

Mũi tên `A → B`: A được `import` từ `@/modules/B`, cả ở `logic` lẫn `ui`.

```
wallets       (không phụ thuộc module nào)
goals         (không phụ thuộc module nào)
transactions  → wallets
budgets       → transactions
recurring     → transactions, wallets
reports       → transactions
```

Không có vòng. `transactions` dùng `wallets` để kiểm tra ví hợp lệ. `wallets` không biết `transactions` tồn tại.

Hệ quả cần nhớ:
- **Số dư ví** nằm ở `transactions` (`getWalletBalances`): nó lấy `initialBalance` từ `wallets` rồi cộng tổng dòng tiền của chính nó.
- **Chuyển ví** (ghi hai dòng giao dịch) nằm ở `transactions`, dù màn hình thuộc tính năng F03 "Quản lý ví".
- **Màn hình cần dữ liệu từ cả `wallets` lẫn `transactions`** (danh sách ví kèm số dư, chi tiết ví kèm giao dịch) nằm ở `app/`, không nằm trong `ui` của `wallets`. Đây đúng vai trò "ghép UI của module" của `app/`.

#### 5.5.1 Giao diện công khai của `wallets` và `transactions` (xuất ở `index.ts`)

Module khác chỉ được gọi các hàm dưới đây (luật 6). Chữ ký đầy đủ ở tệp tính năng ghi trong cột cuối.

| Module | Giao diện | Dùng bởi | Chữ ký ở |
|---|---|---|---|
| `wallets` | `WalletsApi`: `getWallet`, `listActiveWallets`, `listAllWallets`; thành phần `WalletPicker` | `transactions`, `recurring` | F03 mục 3.4 |
| `transactions` | `TransactionsApi`: `getCategory`, `listCategories`, `sumExpenseForCategory`, `sumByKind`, `sumByCategory`, `sumByDay`, `createRecurringBatch` | `budgets`, `reports`, `recurring` | F05 mục 8 |
| `transactions` | Kiểu `TransactionChangeEvent`, `TransactionFilter`; thành phần `CategoryPicker` (SCR-24) | `budgets`, `reports`, `recurring`, `app/` | F01 mục 3.2, F02 mục 6.5 |
| `budgets` | `BudgetService.onTransactionChanged` (người nhận `onChanged`, đăng ký ở chỗ ghép) | chỗ ghép (PRP-10) | F04 mục 7 |

### 5.6 Nối các phần với nhau (tiêm phụ thuộc)

- Mỗi `logic` xuất hàm tạo dịch vụ nhận `deps` qua tham số, ví dụ `createTransactionService({ repo, wallets, clock, newId, onChanged })`. Không có biến toàn cục.
- Mỗi `data` xuất hàm tạo repository nhận kết nối cơ sở dữ liệu, ví dụ `createTransactionRepo(db)`.
- Interface của repo, của `Clock`, `IdGenerator`, `Notifier` nằm ở `types.ts` của module (hoặc `core` nếu dùng chung).
- `infra` cung cấp cài đặt thật: kết nối SQLite, `systemClock`, bộ sinh UUID, thông báo cục bộ.
- Một chỗ duy nhất ("chỗ ghép", PRP-10) tạo mọi repo và dịch vụ theo thứ tự `wallets` → `transactions` → các module còn lại, rồi đưa cho `app/`. Tài liệu kiến trúc chưa nói chỗ này nằm ở đâu và có được import `infra` hay không. Đề xuất `src/config/composition.ts`, chờ nhóm duyệt.
- **Sự kiện thay đổi giao dịch.** Sau khi thêm, sửa, xóa mềm, hoàn tác một giao dịch, dịch vụ `transactions` gọi `onChanged(event)` (hàm tùy chọn trong `deps`). Chỗ ghép đăng ký hàm này gọi `budgets`. Nhờ vậy `transactions` không import `budgets`.
- **Thông báo.** `budgets` và `recurring` khai báo giao diện `Notifier` trong `types.ts`; `infra` cài đặt; chỗ ghép truyền vào.

### 5.7 Quy tắc bắt buộc thêm

| Mã | Quy tắc |
|---|---|
| REQ-GLB-01 | Tuân thủ 8 luật ở mục 5.3. Script ở `scripts/` kiểm tra; `npm run check` phải xanh |
| REQ-GLB-02 | Hàm ở `core` là hàm thuần: không đọc giờ hệ thống, không sinh số ngẫu nhiên, không truy cập I/O |
| REQ-GLB-03 | `logic` nhận repo, `Clock`, `IdGenerator`, dịch vụ của module cấp dưới (ví dụ `WalletsApi`), `Notifier`, `onChanged` qua tham số. Không gọi `new Date()`, `Date.now()`, `Math.random()`, không truy cập SQLite trực tiếp |
| REQ-GLB-04 | Mỗi thao tác nghiệp vụ ghi nhiều dòng (tạo cặp chuyển ví, bù nhiều kỳ định kỳ, thêm giao dịch kèm thẻ) là MỘT phương thức repo, chạy trong MỘT giao dịch SQLite |
| REQ-GLB-05 | Module khác chỉ import qua `@/modules/<tên>` (luật 6) |
| REQ-GLB-06 | Mọi số tiền trong code có kiểu `Vnd` (số nguyên). Cấm phép chia thập phân với tiền. Khi chia, dùng hàm ở `core` với quy tắc làm tròn ghi rõ (DEC-22) |
| REQ-GLB-07 | Ngày nghiệp vụ là `IsoDate`; chỉ tính toán bằng hàm ngày ở `core` (xem `01-data-model.md` mục 9) |
| REQ-GLB-13 | Mỗi hàm trong `core` và `logic` có test chạy bằng `node:test` qua `tsx`. `npm run check` (kiểm tra kiểu, kiểm tra ranh giới, test) phải xanh trước khi báo xong |

### 5.8 Vị trí tệp dùng trong spec

| Nội dung | Vị trí |
|---|---|
| Kiểu cơ sở (`Vnd`, `IsoDate`, `Id`, `Clock`, `IdGenerator`, `Result`, `AppError`) | `src/core/types.ts` |
| Tiền: `vnd`, `formatVnd`, `parseAmountText`, `computeBalance` | `src/core/money.ts` |
| Ngày | `src/core/date.ts` |
| Chuẩn hóa chữ: `normalizeNameKey`, `normalizeTagName` | `src/core/text.ts` |
| Kết nối SQLite, migration, `systemClock`, bộ sinh UUID, `settings` | `src/infra/` |
| Module | `src/modules/<tên>/{ui,logic,data}/`, `types.ts`, `index.ts` |
| Màn hình | `app/` (Expo Router) |

Tên tệp con trong từng tầng ở các tệp tính năng là **gợi ý**, không bắt buộc; ranh giới tầng và hợp đồng hàm là bắt buộc.

## 6. Quy ước lỗi và kết quả của `logic`

(DEC-28) Hàm `logic` không ném lỗi cho tình huống người dùng có thể gây ra (nhập sai, thiếu dữ liệu). Chúng trả về:

```ts
export type FieldError = { code: string; message: string };
export type AppError = {
  code: string;                              // mã máy đọc
  message: string;                           // câu tiếng Việt hiển thị
  field?: string;                            // lỗi gắn với một ô
  fields?: Record<string, FieldError>;       // nhiều ô lỗi cùng lúc (code = 'VALIDATION_FAILED')
};
export type Result<T> = { ok: true; value: T } | { ok: false; error: AppError };
```

- `code` là mã máy đọc (ví dụ `AMOUNT_REQUIRED`), `message` là câu hiển thị, `field` là tên trường lỗi (nếu lỗi gắn với một ô nhập).
- Lỗi lập trình hoặc lỗi cơ sở dữ liệu không lường trước (`INTERNAL_ERROR`) được ném ra và bắt ở biên của `ui`, hiển thị "Đã xảy ra lỗi. Vui lòng thử lại.".
- Bảng ánh xạ lỗi SQLite sang `code`: `01-data-model.md` mục 6.

## 7. Yêu cầu phi chức năng

Rút từ điều nhóm đã học qua khảo sát đối thủ. Các con số là **dự kiến**, chỉnh được nếu thử nghiệm cho thấy không hợp lý (cách đo ở `20-test-plan.md`).

| Mã | Yêu cầu | Số đo | Học từ |
|---|---|---|---|
| REQ-NFR-01 | Ghi giao dịch nhanh: từ màn hình chính, tạo một giao dịch chi chỉ cần 2–4 chạm, không tính thao tác gõ số tiền | Đếm chạm theo `AC` của F01 | Nhập tay tốn công ở các app đối thủ |
| REQ-NFR-02 | Hoạt động ngoại tuyến: toàn bộ 7 tính năng chạy khi không có mạng. Đợt này không có lời gọi mạng nào | Chạy kịch bản kiểm thử ở chế độ máy bay | Offline-first |
| REQ-NFR-03 | Không mất, không trùng dữ liệu: ghi nhiều dòng trong một giao dịch SQLite; id sinh khi mở biểu mẫu để bấm lưu hai lần không tạo hai dòng (DEC-21); bù kỳ định kỳ chống trùng bằng chỉ mục duy nhất | Test: bấm lưu hai lần liên tiếp chỉ tạo 1 dòng; mở app hai lần liên tiếp không sinh giao dịch định kỳ thứ hai | Mất, trùng dữ liệu ở app đối thủ |
| REQ-NFR-04 | Không quảng cáo, không SDK phân tích hay theo dõi | Kiểm tra danh sách thư viện | Quảng cáo làm phiền |
| REQ-NFR-05 | Phản hồi nhanh, không giật: lưu giao dịch xong hiện xác nhận trong ≤ 300 ms; cuộn danh sách 5.000 giao dịch mượt (dùng danh sách ảo hóa, phân trang con trỏ); mở báo cáo kỳ tháng với 10.000 giao dịch trong ≤ 500 ms | Đo thủ công trên máy Android thật, dữ liệu mẫu ở `21-seed-and-demo.md` | Lag ở app đối thủ |
| REQ-NFR-06 | Riêng tư: toàn bộ dữ liệu của 7 tính năng lưu trên máy; không có khóa bí mật nào trong mã app | Rà soát mã nguồn | Mối lo bảo mật dữ liệu tài chính |
| REQ-NFR-07 | Tiếng Việt toàn bộ giao diện; tiền hiển thị `1.234.567đ`; ngày `dd/MM/yyyy` | Rà soát màn hình | Hỗ trợ tiếng Việt |
| REQ-NFR-08 | Chạm tối thiểu 48dp cho nút bấm; chữ thân bài ≥ 14sp; tương phản đạt mức đọc rõ trong ánh sáng ban ngày (dự kiến) | Kiểm tra bằng mắt | Dùng một tay ngoài trời |
| REQ-NFR-09 | Chỉ Android; mức Android tối thiểu theo Expo SDK đang dùng | Theo cấu hình dự án | Ràng buộc nhóm |

## 8. Yêu cầu chung cho mọi tính năng

| Mã | Yêu cầu |
|---|---|
| REQ-GLB-08 | Mọi màn hình có đủ 5 trạng thái: trống, đang tải, có dữ liệu, lỗi, thành công (khi có hành động) |
| REQ-GLB-09 | Mọi ô nhập có kiểm tra hợp lệ ngay khi rời ô và khi bấm lưu; lỗi hiện ngay dưới ô, bằng tiếng Việt |
| REQ-GLB-10 | Xóa giao dịch không hỏi xác nhận; hiện thanh thông báo "Đã xóa giao dịch" kèm nút "Hoàn tác" trong 5 giây (dự kiến). Hoàn tác là đặt `deleted_at = NULL` (DEC-31). Hành động xóa vĩnh viễn dữ liệu khác (xóa thẻ, xóa ngân sách) có hộp xác nhận |
| REQ-GLB-11 | Số tiền nhập chỉ nhận chữ số; hiển thị dấu chấm phân cách hàng nghìn khi đang gõ; từ chối 0 và số lớn hơn 99.999.999.999 |
| REQ-GLB-12 | Mọi truy vấn danh sách, tổng hợp bỏ qua giao dịch đã xóa mềm (`deleted_at IS NULL`) và dùng đúng bộ lọc ở `01-data-model.md` mục 7 |

## 9. Thứ tự dựng (tóm tắt, chi tiết ở `30-implementation-plan.md`)

```
Nền tảng: core (kiểu, ngày, tiền) → infra (SQLite, migration, Clock, IdGenerator) → chỗ ghép + khung giao diện
 → F03a (CRUD ví, module wallets)
 → F01 (ghi giao dịch) → F02 (hạng mục, thẻ; hạng mục mặc định đã nằm trong migration nên F01 không phải chờ F02)
 → F03b (chuyển ví và số dư, module transactions)
 → F05 (báo cáo) → F04 (ngân sách, cảnh báo) → F06 (định kỳ, nhắc) → F07 (mục tiêu)
 → N01 (khởi tạo lần đầu), N04 (cài đặt), N02 (màn hình chính) → thông báo, chạy bù, dữ liệu mẫu
```

Lý do: F01 cần ví đã có (F03a); chuyển ví (F03b) cần lớp ghi giao dịch của F01; F04, F05, F06 đọc hoặc ghi giao dịch nên đi sau F01; F07 độc lập, đặt cuối vì ít rủi ro.

## 10. Cấu trúc bộ tài liệu

| Tệp | Nội dung | Pha |
|---|---|---|
| `00-overview.md` | File này | 1 |
| `01-data-model.md` | DDL SQLite, ràng buộc, kiểu TypeScript, migration, thời gian | 1 |
| `02-decisions.md` | Nhật ký quyết định, đề xuất cần duyệt, phản biện đầu vào | 1 |
| `features/F01-*.md`, `F02-*.md`, `F03-*.md` | Ghi giao dịch, danh mục và thẻ, ví và chuyển ví | 2 (đã có) |
| `features/F04-*.md` đến `F07-*.md` | Ngân sách, báo cáo, định kỳ, mục tiêu | 3 (đã có) |
| `10-navigation-and-ui.md`, `11-notifications-and-background.md`, `20-test-plan.md`, `21-seed-and-demo.md`, `30-implementation-plan.md`, `31-traceability.md` | Xuyên suốt | 4 (đã có) |
| `seed/seed-demo.sql`, `seed/gen-perf.py` | Dữ liệu mẫu và dữ liệu đo hiệu năng | 4 (đã có) |
| `tools/trace.py` | Kiểm tra mã tham chiếu chéo | 4 (đã có) |
| `50-audit-report.md` | Kết quả kiểm toán: phát hiện, đã sửa, còn mở | 5 (đã có) |

Thứ tự đọc cho Claude Code: `00` → `01` → `02` → tệp tính năng đang làm → `10`/`11` nếu có giao diện hoặc thông báo → `20` khi viết test.

## 11. Điều KHÔNG làm (áp dụng cho mọi tệp sau)

1. Không thêm tính năng ngoài danh sách F01–F07 và nền tảng N01–N04.
2. Không tự thêm module, thư viện hay thay đổi cấu trúc thư mục (cũng là luật của tài liệu kiến trúc). Cần thì ghi vào "Đề xuất cần nhóm duyệt" (`02-decisions.md`), không tự làm.
3. Không xóa cứng giao dịch (cơ sở dữ liệu cũng chặn bằng trigger).
4. Không lưu số tiền bằng số thực; không dùng `float` cho tiền.
5. Không tính chuyển ví vào thu hoặc chi.
6. Không gọi mạng; không đặt khóa bí mật, khóa API trong mã app.
7. Không dùng `new Date()`, `Date.now()`, `Math.random()` trong `logic` và `core`.
8. Không để người dùng thấy thông báo lỗi tiếng Anh hay lỗi SQL.
9. Không thêm cột hoặc bảng ngoài `01-data-model.md` mà chưa có migration mới và chưa được duyệt.
