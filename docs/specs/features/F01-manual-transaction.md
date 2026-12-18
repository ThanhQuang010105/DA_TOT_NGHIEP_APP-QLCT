# F01 — Ghi thu/chi thủ công

> Đường dẫn: `docs/specs/features/F01-manual-transaction.md` · Pha 2 · Module: `transactions` (dùng `wallets` ở mức đọc).
> Đọc trước: `00-overview.md` (kiến trúc, quy ước), `01-data-model.md` (bảng `transactions`), `02-decisions.md` (DEC-04, 05, 07, 08, 21, 27, 31–34, 37, 38).
> Các phần dùng chung với F02 (hạng mục, thẻ) và F03 (ví, chuyển ví) chỉ tham chiếu, không lặp lại.

## 1. Mục tiêu và nỗi đau giải quyết

**Mục tiêu.** Người dùng ghi một khoản chi hoặc thu thật nhanh (bấm +, nhập số tiền, chọn hạng mục, chọn ví, lưu), sửa được khi nhập sai, xóa được (kèm hoàn tác), và xem lại danh sách giao dịch có lọc.

**Nỗi đau (định tính, từ khảo sát đối thủ của nhóm):** nhập tay tốn công; thao tác nhiều bước; dữ liệu bị mất hoặc trùng. Số liệu khảo sát người dùng chưa được cung cấp (PRP-09), nên tệp này không trích số liệu nào.

| Mã | Yêu cầu |
|---|---|
| REQ-F01-01 | Ghi một giao dịch chi hoặc thu với số tiền, hạng mục, ví, ngày, ghi chú, thẻ |
| REQ-F01-02 | Trường hợp thường gặp đạt 2 chạm; trường hợp phải đổi hạng mục và ví đạt 4 chạm (không tính gõ số tiền) (REQ-NFR-01) |
| REQ-F01-03 | Sửa mọi trường của giao dịch chi/thu, trừ loại (chi/thu) |
| REQ-F01-04 | Xóa mềm giao dịch, hoàn tác trong 5 giây |
| REQ-F01-05 | Danh sách giao dịch mới nhất trước, nhóm theo ngày, phân trang, có bộ lọc |
| REQ-F01-06 | Bấm lưu hai lần liên tiếp chỉ tạo một giao dịch (REQ-NFR-03) |
| REQ-F01-07 | Mỗi thay đổi giao dịch phát sự kiện `onChanged` để F04 (ngân sách) cập nhật |

## 2. Trong phạm vi / ngoài phạm vi

| Trong phạm vi | Ngoài phạm vi (non-goals) |
|---|---|
| Tạo, sửa, xóa mềm, hoàn tác xóa giao dịch `expense` và `income` | Chuyển ví (F03). Danh sách vẫn hiển thị chuyển ví và xóa/hoàn tác được chúng (BR-F01-11) |
| Danh sách giao dịch, bộ lọc theo loại, ngày, ví, hạng mục, thẻ | Tìm kiếm theo chữ trong ghi chú |
| Chọn hạng mục và thẻ ngay trong biểu mẫu | Quản lý hạng mục, thẻ (F02) |
| Ghi giao dịch ngày trong quá khứ hoặc hôm nay | Ghi giao dịch ngày tương lai (dùng F06), nhập hàng loạt, nhập từ tệp |
| Ghi chú tự do tối đa 200 ký tự | Đính kèm ảnh hóa đơn (tính năng nâng cao) |
| | Xóa vĩnh viễn giao dịch, thùng rác, lịch sử các lần sửa (DEC-07) |
| | Đổi loại chi ↔ thu khi sửa (DEC-32) |
| | Vuốt để xóa, chọn nhiều để xóa |

## 3. Dữ liệu liên quan

Bảng `transactions` (xem DDL ở `01-data-model.md` mục 3). Cột F01 dùng: `id`, `kind` (`expense` hoặc `income`), `wallet_id`, `category_id`, `amount`, `occurred_on`, `note`, `source` (luôn `manual` khi tạo ở F01), `created_at`, `updated_at`, `deleted_at`. Bảng `transaction_tags` và `tags` (F02) khi gắn thẻ. Các cột `transfer_pair_id`, `recurring_rule_id`, `recurring_due_on` luôn rỗng với giao dịch tạo ở F01.

### 3.1 Trường của biểu mẫu thêm/sửa

| Trường | Kiểu | Bắt buộc | Miền giá trị | Mặc định | Quy tắc kiểm tra | Thông báo lỗi |
|---|---|---|---|---|---|---|
| `kind` | `'expense' \| 'income'` | Có | hai giá trị | `expense` (DEC-33) | Không đổi khi sửa (DEC-32) | |
| `amount` | số nguyên đồng | Có | 1 đến 99.999.999.999 | rỗng | Chỉ nhận chữ số khi gõ; hiển thị có dấu chấm nghìn | `AMOUNT_REQUIRED`: "Vui lòng nhập số tiền." · `AMOUNT_NOT_POSITIVE`: "Số tiền phải lớn hơn 0." · `AMOUNT_TOO_LARGE`: "Số tiền tối đa là 99.999.999.999đ." |
| `categoryId` | `Id` | Có | hạng mục cùng loại với `kind`, chưa lưu trữ | theo DEC-33 | Tồn tại; cùng loại; chưa lưu trữ (trừ khi giữ nguyên khi sửa) | `CATEGORY_REQUIRED`: "Vui lòng chọn hạng mục." · `CATEGORY_NOT_FOUND`: "Hạng mục không còn tồn tại." · `CATEGORY_KIND_MISMATCH`: "Hạng mục không phù hợp với loại giao dịch." · `CATEGORY_ARCHIVED`: "Hạng mục này đã được lưu trữ. Vui lòng chọn hạng mục khác." |
| `walletId` | `Id` | Có | ví chưa lưu trữ | theo DEC-33 | Tồn tại; chưa lưu trữ (trừ khi giữ nguyên khi sửa) | `WALLET_REQUIRED`: "Vui lòng chọn ví." · `WALLET_NOT_FOUND`: "Ví không còn tồn tại." · `WALLET_ARCHIVED`: "Ví này đã được lưu trữ. Vui lòng chọn ví khác." |
| `occurredOn` | `IsoDate` | Có | từ 2000-01-01 đến hôm nay | hôm nay | Ngày thật; không sau hôm nay (DEC-27) | `DATE_INVALID`: "Ngày không hợp lệ." · `DATE_TOO_OLD`: "Ngày không được trước 01/01/2000." · `DATE_IN_FUTURE`: "Ngày không được sau hôm nay." |
| `note` | chuỗi hoặc rỗng | Không | tối đa 200 ký tự sau khi cắt khoảng trắng đầu/cuối | rỗng | Chuỗi rỗng hoặc toàn khoảng trắng lưu thành `NULL` | `NOTE_TOO_LONG`: "Ghi chú tối đa 200 ký tự." |
| `tagNames` | mảng chuỗi | Không | 0 đến 5 thẻ khác nhau (so theo `name_key`) | rỗng | Luật tên thẻ ở F02 (BR-F02-08) | `TAG_TOO_MANY`: "Mỗi giao dịch tối đa 5 thẻ." và mã `TAG_NAME_*` của F02 |
| `id` | `Id` | Có (do `ui` tạo) | | tạo khi mở biểu mẫu | Xem BR-F01-09 | |

### 3.2 Kiểu TypeScript (`src/modules/transactions/types.ts`, phần F01)

```ts
import type { Id, IsoDate, IsoTimestamp, Vnd, Result, Clock, IdGenerator } from '@/core/types';
import type { WalletsApi } from '@/modules/wallets';

export interface CreateTransactionInput {
  id: Id;                              // ui tạo khi mở biểu mẫu (DEC-21)
  kind: 'expense' | 'income';
  amount: number | null;               // chưa kiểm tra; null nếu ô trống
  categoryId: Id | null;
  walletId: Id | null;
  occurredOn: string;                  // chưa kiểm tra; ui gửi YYYY-MM-DD
  note: string | null;
  tagNames: string[];                  // tên thẻ do người dùng gõ hoặc chọn; logic chuẩn hóa
}
export type UpdateTransactionInput = Omit<CreateTransactionInput, 'id' | 'kind'>;

export interface FormDefaults {
  kind: 'expense' | 'income';
  walletId: Id | null;                 // null nếu không có ví nào chưa lưu trữ (lỗi cấu hình)
  categoryId: Id | null;
  occurredOn: IsoDate;
}

export type ListKind = 'expense' | 'income' | 'transfer';
export interface TransactionFilter {   // F05 dùng lại cho "bấm vào mảng màu"
  from?: IsoDate; to?: IsoDate;        // hai đầu đều tính
  kinds?: ListKind[];                  // bỏ trống = tất cả
  categoryId?: Id; walletId?: Id; tagId?: Id;
}
export interface TransactionCursor { occurredOn: IsoDate; createdAt: IsoTimestamp; id: Id }

export interface TransactionListItem {
  transaction: Transaction;            // với chuyển ví: dòng transfer_out
  transferToWalletId: Id | null;       // chỉ có giá trị khi là chuyển ví
  tagNames: string[];
}
export interface TransactionPage { items: TransactionListItem[]; nextCursor: TransactionCursor | null }
export interface TransactionDetail { transaction: Transaction; tagNames: string[] }

export interface TransactionSnapshot {
  kind: Transaction['kind']; categoryId: Id | null; walletId: Id;
  occurredOn: IsoDate; amount: Vnd;
}
export interface TransactionChangeEvent {       // phát cho F04 (BR-F01-12)
  action: 'create' | 'update' | 'remove' | 'restore';
  before: TransactionSnapshot | null;           // null khi create
  after: TransactionSnapshot | null;            // null khi remove
}
export type OnTransactionChanged = (e: TransactionChangeEvent) => void | Promise<void>;
```

## 4. Quy tắc nghiệp vụ

| Mã | Điều kiện | Hành vi | Ngoại lệ | Ví dụ số |
|---|---|---|---|---|
| BR-F01-01 | Tạo hoặc sửa giao dịch bằng F01 | Chỉ nhận `kind` là `expense` hoặc `income`. `transfer_out`/`transfer_in` do F03 tạo và sửa | Mở một dòng chuyển ví từ danh sách thì chuyển sang màn hình sửa chuyển ví của F03 | Gọi `update` với id của dòng `transfer_out` trả lỗi `USE_TRANSFER_UPDATE`: "Chuyển ví cần sửa ở màn hình chuyển tiền." |
| BR-F01-02 | Nhập số tiền | Giữ lại chỉ chữ số; bỏ số 0 ở đầu; chuỗi không có chữ số là ô trống. Sau đó phải thuộc 1…99.999.999.999 | Không | `"50.000"` → 50000; `"007"` → 7; `"0"` → 0 (lỗi `AMOUNT_NOT_POSITIVE`); `"abc"` → ô trống (lỗi `AMOUNT_REQUIRED`); `"100000000000"` (12 chữ số) → lỗi `AMOUNT_TOO_LARGE`. Khi gõ, ô nhập không nhận thêm chữ số thứ 12 |
| BR-F01-03 | Chọn ngày | Mặc định hôm nay (`Clock.today()`). Không được sau hôm nay (DEC-27), không trước 2000-01-01, phải là ngày có thật | Không | Hôm nay `2026-11-26`: `2026-11-26` hợp lệ; `2026-11-27` → `DATE_IN_FUTURE`; `2026-02-30` → `DATE_INVALID`; `1999-12-31` → `DATE_TOO_OLD` |
| BR-F01-04 | Chọn hạng mục | Hạng mục phải tồn tại, cùng loại với giao dịch, chưa lưu trữ | Khi **sửa** một giao dịch mà hạng mục hiện tại đã bị lưu trữ sau đó: được giữ nguyên hạng mục đó; muốn đổi sang hạng mục khác thì chỉ chọn được hạng mục chưa lưu trữ | Chi với hạng mục loại thu (`cat_salary`) → `CATEGORY_KIND_MISMATCH`. Hạng mục `Ăn uống` đã lưu trữ: thêm mới → `CATEGORY_ARCHIVED`; sửa giao dịch cũ giữ nguyên → hợp lệ |
| BR-F01-05 | Chọn ví | Ví phải tồn tại và chưa lưu trữ | Khi **sửa** giao dịch của ví đã lưu trữ: được giữ nguyên ví; muốn đổi thì chọn ví chưa lưu trữ | Ví `MB Bank` đã lưu trữ: thêm mới → `WALLET_ARCHIVED`; sửa giao dịch cũ của ví đó giữ nguyên ví → hợp lệ |
| BR-F01-06 | Ghi chú | Cắt khoảng trắng đầu/cuối; rỗng thì lưu `NULL`; tối đa 200 ký tự sau khi cắt | Không | `"  ăn phở  "` → `"ăn phở"`; `"   "` → `NULL`; 201 chữ `a` → `NOTE_TOO_LONG`; khoảng trắng + 200 chữ `a` + khoảng trắng → hợp lệ |
| BR-F01-07 | Gắn thẻ | Tên thẻ chuẩn hóa theo F02; trùng theo `name_key` thì tính một; tối đa 5. Thẻ chưa có sẽ được tạo cùng lúc với giao dịch (một giao dịch SQLite). Giữ cách viết của lần xuất hiện đầu tiên | Không | `["Đi chơi","đi chơi","#Du lịch"]` → hai thẻ `Đi chơi`, `Du lịch`; 6 thẻ khác nhau → `TAG_TOO_MANY` |
| BR-F01-08 | Mở biểu mẫu thêm (`getFormDefaults(kind)`) | **Ngày:** hôm nay. **Ví:** ví của giao dịch chi/thu (không xóa) tạo gần nhất; nếu không có hoặc ví đó đã lưu trữ thì `default_wallet_id` nếu còn dùng được; nếu không thì ví chưa lưu trữ có `sort_order` nhỏ nhất, hòa thì `created_at` nhỏ nhất. **Hạng mục:** hạng mục của giao dịch **cùng loại** tạo gần nhất; nếu không có hoặc đã lưu trữ thì hạng mục chưa lưu trữ cùng loại có `sort_order` nhỏ nhất (DEC-33) | Không có ví nào chưa lưu trữ: `walletId = null`, ui hiện "Chưa có ví. Hãy tạo ví trước." và nút tới màn hình tạo ví | Giao dịch chi gần nhất: ví `MB Bank`, hạng mục `Di chuyển`. Mở biểu mẫu Chi → ví `MB Bank`, hạng mục `Di chuyển`. Mở biểu mẫu Thu (chưa có thu nào) → ví `MB Bank`, hạng mục `Lương` |
| BR-F01-09 | Chống lưu hai lần | `ui` tạo `id` một lần khi mở màn hình thêm (`IdGenerator.next()`); vô hiệu nút Lưu sau lần bấm đầu cho đến khi có kết quả. Nếu `INSERT` gặp khóa chính đã tồn tại thì `create` trả thành công kèm bản ghi đã có, không tạo dòng mới, không phát `onChanged` lần hai | Nếu lưu lỗi (ví dụ lỗi kiểm tra) thì nút bật lại và `id` giữ nguyên | Bấm Lưu hai lần liên tiếp (2 lần gọi `create` cùng `id`) → đúng 1 dòng trong bảng |
| BR-F01-10 | Sửa giao dịch | Cập nhật tại chỗ (DEC-07): `wallet_id`, `category_id`, `amount`, `occurred_on`, `note`, thẻ; đặt `updated_at = Clock.now()`. Không đổi `kind`, `source`, `created_at`, `recurring_*`. Mọi kiểm tra như khi tạo (có ngoại lệ ở BR-F01-04 và 05) | Giao dịch đã xóa mềm hoặc không tồn tại → `TRANSACTION_NOT_FOUND`: "Không tìm thấy giao dịch." | Sửa 50.000 → 55.000: số dư ví giảm thêm 5.000đ, tổng chi kỳ tăng 5.000đ |
| BR-F01-11 | Xóa và hoàn tác | `remove(id)` đặt `deleted_at = Clock.now()` (và `updated_at`) trên dòng đó; nếu là dòng chuyển ví thì trên **cả hai dòng** của cặp, trong một giao dịch SQLite (DEC-08). Trả về danh sách id đã xóa. `restore(ids)` đặt `deleted_at = NULL` cho các id đó; không lỗi nếu id không còn ở trạng thái đã xóa | Xóa giao dịch đã xóa → `TRANSACTION_NOT_FOUND` | Xóa chuyển ví 1.000.000đ: cả `transfer_out` và `transfer_in` đều có `deleted_at`; hoàn tác: cả hai về `NULL` |
| BR-F01-12 | Sau khi thêm, sửa, xóa, hoàn tác thành công | Gọi `onChanged` (nếu có) đúng một lần với `before`/`after` như bảng bên dưới. Lỗi trong `onChanged` không làm thất bại thao tác đã lưu (chỉ ghi nhật ký) | Lần `create` trùng khóa (BR-F01-09) không phát sự kiện | `create`: `before = null`, `after` = trạng thái mới. `update`: cả hai. `remove`: `before` = trạng thái trước khi xóa, `after = null`. `restore`: `before = null`, `after` = trạng thái khôi phục. Với chuyển ví, phát một sự kiện cho dòng `transfer_out` (F04 bỏ qua vì `kind` không phải `expense`) |
| BR-F01-13 | Danh sách giao dịch | Sắp xếp `occurred_on DESC, created_at DESC, id DESC`. Phân trang bằng con trỏ, mặc định 30 dòng một trang (dự kiến), tối đa 100. Mỗi cặp chuyển ví hiện một dòng (DEC-38). Bỏ qua giao dịch đã xóa | Khi lọc theo ví W: chuyển ví hiện nếu W là ví nguồn hoặc ví đích | Với 65 giao dịch: trang 1 có 30 dòng và `nextCursor`; trang 2 có 30; trang 3 có 5 và `nextCursor = null` |
| BR-F01-14 | Bộ lọc | Các điều kiện kết hợp bằng VÀ. `kinds` bỏ trống là tất cả. Lọc theo hạng mục hoặc thẻ không bao giờ trả chuyển ví (chuyển ví không có hạng mục, không có thẻ) | Không | Lọc `categoryId = cat_food` + `from = 2026-11-01` + `to = 2026-11-30` → chỉ giao dịch chi `Ăn uống` tháng 11 |
| BR-F01-15 | Hiển thị số tiền và ngày trong danh sách | Chi: `-50.000đ`; thu: `+8.000.000đ`; chuyển ví: số tiền không dấu. Nhóm theo ngày: nhãn "Hôm nay", "Hôm qua", còn lại `dd/MM/yyyy`, kèm ngày đầy đủ ở nhãn hôm nay/hôm qua | Không | Hôm nay `2026-11-26`: ngày `2026-11-26` → "Hôm nay, 26/11/2026"; `2026-11-25` → "Hôm qua, 25/11/2026"; `2026-11-24` → "24/11/2026" |
| BR-F01-16 | Giao dịch thuộc ví hoặc hạng mục đã lưu trữ | Vẫn hiển thị, sửa, xóa được; vẫn tính vào số dư và báo cáo | Không | Lưu trữ ví `MB Bank` không làm giao dịch của nó biến mất khỏi danh sách |

## 5. Luồng

### 5.1 Luồng chính: thêm một khoản chi (đường nhanh, 2 chạm)

| Bước | Người dùng | Hệ thống |
|---|---|---|
| 1 | Bấm nút **+** ở màn hình chính (chạm 1) | Mở SCR-10; tạo `id`; gọi `getFormDefaults('expense')`; hiện biểu mẫu với ví, hạng mục, ngày điền sẵn; con trỏ ở ô số tiền, bàn phím số mở sẵn |
| 2 | Gõ `50000` (không tính chạm) | Hiện `50.000đ` |
| 3 | Bấm **Lưu** (chạm 2) | Kiểm tra (BR-F01-02 đến 07); nếu hợp lệ: ghi một giao dịch SQLite; phát `onChanged`; đóng SCR-10; hiện thanh "Đã lưu giao dịch" ở màn hình trước |

### 5.2 Luồng phụ

| Mã | Tình huống | Các bước chính |
|---|---|---|
| 5.2.a | Đổi hạng mục và ví (4 chạm) | Sau bước 2: chạm 2 vào chip hạng mục khác; chạm 3 vào chip ví khác; chạm 4 **Lưu** |
| 5.2.b | Hạng mục không nằm trong hàng chip | Chạm "Xem tất cả" mở bảng chọn đầy đủ của F02 (SCR-24); chọn một hạng mục; bảng đóng. Thêm 2 chạm so với 5.2.a |
| 5.2.c | Ghi khoản thu | Chạm tab **Thu** ở đầu biểu mẫu; hạng mục đổi sang tập hạng mục thu với mặc định theo DEC-33 |
| 5.2.d | Ghi cho hôm qua | Chạm chip **Hôm qua**; hoặc **Chọn ngày** mở bộ chọn ngày (không cho chọn ngày sau hôm nay) |
| 5.2.e | Có lỗi kiểm tra | Giữ nguyên biểu mẫu; mỗi ô lỗi hiện thông báo đỏ ngay dưới ô; cuộn tới ô lỗi đầu tiên; nút Lưu bật lại |
| 5.2.f | Thoát khi đã nhập dở | Bấm quay lại khi đã gõ số tiền hoặc ghi chú: hiện hộp "Bỏ giao dịch đang nhập?" với **Bỏ** và **Tiếp tục nhập** |
| 5.2.g | Sửa | Từ SCR-12 chạm một dòng chi/thu → SCR-11 (biểu mẫu điền sẵn). Đổi trường; **Lưu** → cập nhật (BR-F01-10); đóng; "Đã lưu thay đổi" |
| 5.2.h | Xóa | Trong SCR-11 bấm **Xóa** (không hỏi) → `remove`; đóng; thanh "Đã xóa giao dịch · **Hoàn tác**" 5 giây; bấm **Hoàn tác** → `restore` |
| 5.2.i | Lọc danh sách | SCR-12: bấm biểu tượng bộ lọc → SCR-13; chọn điều kiện; **Áp dụng** → tải lại từ trang đầu |
| 5.2.j | Chưa có ví nào | Bấm **+**: SCR-10 hiện trạng thái "Chưa có ví" (xem 6.1), không cho lưu |

## 6. Màn hình

Chung cho mọi màn hình: đủ 5 trạng thái (REQ-GLB-08). Chữ tiếng Việt như bảng. Tiền theo `formatVnd`, ngày `dd/MM/yyyy` (DEC-23).

### 6.1 SCR-10 Thêm giao dịch (cũng dùng cho SCR-11 Sửa giao dịch)

Route: `app/transactions/new.tsx` (thêm), `app/transactions/[id].tsx` (sửa). Component biểu mẫu `TransactionForm` ở `transactions/ui`, nhận dữ liệu ví và hạng mục qua `props`/hook.

| Thành phần | Nội dung và hành vi |
|---|---|
| Thanh tiêu đề | "Thêm giao dịch" (SCR-10) hoặc "Sửa giao dịch" (SCR-11); nút quay lại; ở SCR-11 có nút **Xóa** |
| Chọn loại | Hai tab "Chi" / "Thu". Ở SCR-11 hai tab bị khóa, chỉ hiện loại hiện tại (DEC-32) |
| Số tiền | Ô lớn, bàn phím số, chỉ nhận chữ số, tối đa 11 chữ số, hậu tố "đ", nhãn "Số tiền" |
| Hạng mục | Nhãn "Hạng mục"; hàng chip cuộn ngang gồm các hạng mục chưa lưu trữ cùng loại (theo `sort_order`); chip đang chọn nổi bật; cuối hàng có chip "Xem tất cả" |
| Ví | Nhãn "Ví"; hàng chip cuộn ngang gồm các ví chưa lưu trữ (theo `sort_order`); ghi dưới tên ví nếu số dư hiện tại âm: "Số dư đang âm" (màu vàng, không chặn) |
| Ngày | Nhãn "Ngày"; chip "Hôm nay", "Hôm qua", "Chọn ngày"; hiển thị ngày đang chọn `dd/MM/yyyy` |
| Ghi chú | Nhãn "Ghi chú (không bắt buộc)"; ô một dòng, tối đa 200 ký tự, hiện bộ đếm `n/200` khi vượt 150 |
| Thẻ | Nhãn "Thẻ (không bắt buộc)"; thành phần nhập thẻ của F02 (SCR-25) |
| Nút | **Lưu** (cố định dưới màn hình, rộng toàn chiều) |

| Trạng thái | Hiển thị |
|---|---|
| Trống | Biểu mẫu với giá trị mặc định (BR-F01-08); ô số tiền rỗng, nút **Lưu** vẫn bấm được (bấm khi rỗng sẽ báo lỗi) |
| Đang tải | Trong lúc gọi `getFormDefaults` (≤ 200 ms dự kiến): khung xám giữ chỗ cho chip và ô; không cho bấm Lưu |
| Có dữ liệu | Biểu mẫu điền sẵn (SCR-11: dữ liệu của giao dịch từ `get`) |
| Lỗi | Lỗi kiểm tra: dòng đỏ dưới từng ô (bảng 3.1). Lỗi tải: "Không tải được dữ liệu." và nút **Thử lại**. Chưa có ví: "Chưa có ví. Hãy tạo ví trước." và nút **Tạo ví** (tới SCR-32), nút **Lưu** bị vô hiệu. Lỗi ghi: "Không lưu được giao dịch. Vui lòng thử lại." |
| Thành công | Đóng màn hình; thanh thông báo "Đã lưu giao dịch" (SCR-10) hoặc "Đã lưu thay đổi" (SCR-11) |

Hành động: Lưu, Xóa (chỉ SCR-11), quay lại (kèm hộp xác nhận ở 5.2.f).

### 6.2 SCR-12 Danh sách giao dịch

Route: `app/(tabs)/transactions.tsx` (tab 2; DEC-61). Nhận tham số tùy chọn là một `TransactionFilter` đã mã hóa (để F05 và màn hình chi tiết ví mở sẵn một bộ lọc). Danh sách là `FlatList` của React Native (không thêm thư viện, PRP-05) với `keyExtractor = id`, ô có chiều cao cố định để cuộn mượt (REQ-NFR-05).

| Thành phần | Nội dung và hành vi |
|---|---|
| Thanh tiêu đề | "Giao dịch"; biểu tượng bộ lọc (có chấm báo khi đang lọc) |
| Hàng chip bộ lọc đang áp dụng | Mỗi điều kiện một chip có dấu ×; bấm × bỏ điều kiện đó |
| Tiêu đề nhóm ngày | Theo BR-F01-15 |
| Một dòng giao dịch chi/thu | Biểu tượng và màu hạng mục; tên hạng mục; ghi chú (một dòng, cắt bớt) và các thẻ; tên ví; số tiền có dấu và màu (chi: đỏ, thu: xanh lá). Bấm → SCR-11 |
| Một dòng chuyển ví | Biểu tượng chuyển; "Chuyển ví"; "Ví A → Ví B"; ghi chú; số tiền không dấu. Bấm → SCR-34 (F03) |
| Nút nổi **+** | Mở SCR-10 |
| Chân danh sách | "Đang tải thêm…" khi gọi trang kế |

| Trạng thái | Hiển thị |
|---|---|
| Trống (chưa có giao dịch nào, không lọc) | Hình minh họa nhỏ; "Chưa có giao dịch nào"; "Bấm + để ghi khoản đầu tiên" |
| Trống do lọc | "Không có giao dịch phù hợp"; nút **Xóa bộ lọc** |
| Đang tải | 6 dòng khung xám giữ chỗ |
| Có dữ liệu | Danh sách như trên, tải trang kế khi cuộn gần cuối |
| Lỗi | "Không tải được giao dịch."; nút **Thử lại**. Lỗi tải trang kế: dòng chân danh sách "Không tải thêm được. Chạm để thử lại" |
| Thành công | Sau khi xóa từ SCR-11 quay về: thanh "Đã xóa giao dịch · Hoàn tác" |

### 6.3 SCR-13 Bộ lọc danh sách (bảng trượt từ dưới)

| Trường | Giá trị | Mặc định |
|---|---|---|
| Loại | Tất cả / Chi / Thu / Chuyển ví (chọn nhiều) | Tất cả |
| Thời gian | Tất cả / Tháng này / Tháng trước / Tùy chọn (hai bộ chọn ngày "Từ ngày", "Đến ngày"; "Đến ngày" không nhỏ hơn "Từ ngày"; lỗi: "Ngày kết thúc phải sau ngày bắt đầu.") | Tất cả |
| Ví | Tất cả hoặc một ví (kể cả ví đã lưu trữ, ghi chú "(đã lưu trữ)") | Tất cả |
| Hạng mục | Tất cả hoặc một hạng mục (mở SCR-24) | Tất cả |
| Thẻ | Tất cả hoặc một thẻ (mở SCR-25) | Tất cả |
| Nút | **Áp dụng**, **Xóa bộ lọc** | |

Khi chọn Loại là "Chuyển ví", các trường Hạng mục và Thẻ bị vô hiệu (BR-F01-14). "Tháng này" là từ ngày 1 của tháng của `Clock.today()` đến hôm nay; "Tháng trước" là cả tháng liền trước (`startOfMonth`, `endOfMonth` ở `core`).

Trạng thái: trống (không có điều kiện, ghi "Chưa áp dụng bộ lọc"), đang tải (khi tải danh sách ví, hạng mục, thẻ), có dữ liệu, lỗi ("Không tải được lựa chọn lọc." + **Thử lại**), thành công (đóng bảng, danh sách tải lại).

## 7. Hợp đồng `logic`

Tệp gợi ý: `src/modules/transactions/logic/{createTransactionService.ts, validateDraft.ts, formDefaults.ts, groupByDate.ts}`.

```ts
export interface TransactionServiceDeps {
  repo: TransactionRepo;                 // data, interface ở types.ts
  categories: CategoryRepo;              // cùng module (F02)
  wallets: Pick<WalletsApi, 'getWallet' | 'listActiveWallets'>;   // từ '@/modules/wallets'
  settings: SettingsStore;               // đọc default_wallet_id
  clock: Clock;
  newId: IdGenerator;                    // dùng cho id thẻ mới
  onChanged?: OnTransactionChanged;
}
export function createTransactionService(deps: TransactionServiceDeps): TransactionService;

export interface TransactionService {
  getFormDefaults(kind: 'expense' | 'income'): Promise<FormDefaults>;
  create(input: CreateTransactionInput): Promise<Result<Transaction>>;
  get(id: Id): Promise<Result<TransactionDetail>>;
  update(id: Id, input: UpdateTransactionInput): Promise<Result<Transaction>>;
  remove(id: Id): Promise<Result<{ removedIds: Id[] }>>;
  restore(ids: Id[]): Promise<Result<void>>;
  list(filter: TransactionFilter, cursor: TransactionCursor | null, pageSize?: number): Promise<Result<TransactionPage>>;
  changeCategory(id: Id, categoryId: Id): Promise<Result<Transaction>>;   // đặc tả ở F02 (BR-F02-14)
}
```

| Hàm | Kết quả khi thành công | Lỗi có thể xảy ra (`error.code`) |
|---|---|---|
| `getFormDefaults` | `FormDefaults` theo BR-F01-08. Không trả lỗi (thiếu ví thì `walletId = null`) | Lỗi cơ sở dữ liệu: ném `INTERNAL_ERROR` |
| `create` | `Transaction` vừa tạo (hoặc bản đã có nếu trùng khóa) | `VALIDATION_FAILED` với `error.fields` là bản đồ tên trường → `{code, message}` cho **mọi** trường lỗi cùng lúc (khóa: `amount`, `categoryId`, `walletId`, `occurredOn`, `note`, `tagNames`) |
| `get` | `TransactionDetail` | `TRANSACTION_NOT_FOUND` |
| `update` | `Transaction` sau sửa | `VALIDATION_FAILED` (như `create`), `TRANSACTION_NOT_FOUND`, `USE_TRANSFER_UPDATE` |
| `remove` | `removedIds` (1 id; 2 id nếu là chuyển ví) | `TRANSACTION_NOT_FOUND` |
| `restore` | `void` | (không lỗi nghiệp vụ) |
| `list` | `TransactionPage`. `pageSize` mặc định 30, nhỏ hơn 1 thì dùng 1, lớn hơn 100 thì dùng 100. Logic xin repo `pageSize + 1` dòng; nếu nhận đủ `pageSize + 1` thì bỏ dòng thừa và `nextCursor` là con trỏ của dòng cuối cùng được giữ | `INVALID_FILTER` ("Khoảng ngày không hợp lệ.") khi `from > to` hoặc một ngày sai định dạng |

Hàm thuần (đặt ở `logic/`, kiểm thử bằng bảng ở mục 12):

```ts
export type FieldErrors = Partial<Record<'amount'|'categoryId'|'walletId'|'occurredOn'|'note'|'tagNames', { code: string; message: string }>>;
export interface ValidationContext {
  today: IsoDate;
  category: { kind: 'expense' | 'income'; archived: boolean } | null;   // null = không tìm thấy
  wallet: { archived: boolean } | null;
  existing?: { categoryId: Id | null; walletId: Id };                   // chỉ khi sửa
}
export function validateTransactionDraft(d: Omit<CreateTransactionInput, 'id'>, ctx: ValidationContext): FieldErrors;

export interface DateGroup { label: { kind: 'today' | 'yesterday' | 'date'; date: IsoDate }; items: TransactionListItem[] }
export function groupByDate(items: TransactionListItem[], today: IsoDate): DateGroup[];   // giữ nguyên thứ tự
```

Hàm dùng chung đặt ở `core` (`src/core/money.ts`, `date.ts`, `text.ts`): `parseAmountText(text): number | null`, `validateAmount(n): {code} | null`, `formatVnd(n): string`, `formatSignedVnd(kind, n): string`, `validateIsoDateForEntry(date, today): code | null`, `normalizeNameKey`, `normalizeTagName`, `validateTagName` (F02).

Mã `VALIDATION_FAILED` có `message` chung "Vui lòng kiểm tra lại thông tin."; từng ô dùng `fields[field].message`.

## 8. Hợp đồng `data`

Tệp gợi ý: `src/modules/transactions/data/transactionRepo.ts` (cài đặt `TransactionRepo`, nhận kết nối từ `infra`). Interface đầy đủ (gồm phần của F02, F03) nằm ở `types.ts`.

```ts
export interface TagInput { id: Id; name: string; nameKey: string }   // id chỉ dùng nếu thẻ chưa tồn tại

export interface TransactionRepo {
  // F01
  create(row: Transaction, tags: TagInput[]): Promise<'created' | 'duplicate'>;
  findById(id: Id): Promise<Transaction | null>;                 // kể cả đã xóa mềm
  findPair(transferPairId: Id): Promise<Transaction[]>;          // 0 hoặc 2 dòng, kể cả đã xóa
  update(id: Id, patch: TransactionPatch, tags: TagInput[], updatedAt: IsoTimestamp): Promise<boolean>;
  setDeleted(ids: Id[], deletedAt: IsoTimestamp | null, updatedAt: IsoTimestamp): Promise<number>;  // số dòng đổi
  list(filter: TransactionFilter, cursor: TransactionCursor | null, limit: number): Promise<TransactionListRow[]>;
  getTagNames(transactionIds: Id[]): Promise<Map<Id, string[]>>;
  getLastUsed(): Promise<LastUsed>;
  // F03: createTransferPair, updateTransferPair, getFlowTotalsByWallet (xem F03)
}
export interface TransactionPatch { walletId: Id; categoryId: Id; amount: Vnd; occurredOn: IsoDate; note: string | null }
export interface TransactionListRow { transaction: Transaction; transferToWalletId: Id | null }
export interface LastUsed {
  expenseCategoryId: Id | null; incomeCategoryId: Id | null;   // hạng mục của giao dịch cùng loại gần nhất
  walletId: Id | null;                                          // ví của giao dịch chi/thu gần nhất
}
```

| Phương thức | Mô tả truy vấn |
|---|---|
| `create` | Trong MỘT giao dịch SQLite: (1) với mỗi thẻ, `INSERT OR IGNORE INTO tags(id,name,name_key,created_at)` rồi `SELECT id FROM tags WHERE name_key = ?` để lấy id thật; (2) `INSERT INTO transactions`; (3) `INSERT INTO transaction_tags` cho từng thẻ. Gặp khóa chính trùng ở bước 2 thì quay lui và trả `'duplicate'` |
| `update` | Trong MỘT giao dịch SQLite: `UPDATE transactions SET wallet_id,category_id,amount,occurred_on,note,updated_at WHERE id = ? AND deleted_at IS NULL`; `DELETE FROM transaction_tags WHERE transaction_id = ?`; thêm lại các thẻ như `create`. Trả `false` nếu không có dòng nào được cập nhật |
| `setDeleted` | `UPDATE transactions SET deleted_at = ?, updated_at = ? WHERE id IN (...)` (khi xóa chỉ cập nhật dòng đang `deleted_at IS NULL`; khi hoàn tác chỉ cập nhật dòng đang có `deleted_at`). Một giao dịch SQLite cho toàn bộ danh sách id |
| `getLastUsed` | `SELECT category_id FROM transactions WHERE kind = 'expense' AND deleted_at IS NULL ORDER BY created_at DESC, id DESC LIMIT 1`; truy vấn tương tự cho `'income'`; `SELECT wallet_id FROM transactions WHERE kind IN ('expense','income') AND deleted_at IS NULL ORDER BY created_at DESC, id DESC LIMIT 1` |
| `list` | Truy vấn dưới đây |

Truy vấn `list` (đã chạy thử trong SQLite với dữ liệu có chuyển ví, thẻ, giao dịch đã xóa và con trỏ; kết quả đúng). Danh sách `kinds` do lớp `data` dựng thành `IN (?, ?, ?)` động, với `'transfer'` đổi thành `'transfer_out'`; không dùng hàm JSON của SQLite:

```sql
SELECT t.*, tin.wallet_id AS transfer_to_wallet_id
FROM transactions t
LEFT JOIN transactions tin
       ON tin.transfer_pair_id = t.transfer_pair_id
      AND tin.kind = 'transfer_in' AND tin.deleted_at IS NULL
WHERE t.deleted_at IS NULL
  AND t.kind <> 'transfer_in'                                   -- mỗi cặp chuyển ví hiện một dòng (DEC-38)
  AND (:from IS NULL OR t.occurred_on >= :from)
  AND (:to   IS NULL OR t.occurred_on <= :to)
  AND (:category_id IS NULL OR t.category_id = :category_id)
  AND (:no_kind_filter = 1 OR t.kind IN (/* kinds động */))
  AND (:wallet_id IS NULL OR t.wallet_id = :wallet_id OR tin.wallet_id = :wallet_id)
  AND (:tag_id IS NULL OR EXISTS (
        SELECT 1 FROM transaction_tags tt WHERE tt.transaction_id = t.id AND tt.tag_id = :tag_id))
  AND (:cur_date IS NULL OR (t.occurred_on, t.created_at, t.id) < (:cur_date, :cur_created, :cur_id))
ORDER BY t.occurred_on DESC, t.created_at DESC, t.id DESC
LIMIT :limit;
```

Bảng kiểm tra kết quả truy vấn (dữ liệu mẫu: chi `a` 26/11 Tiền mặt; thu `b` 25/11 MB Bank; chuyển `c` 1.000.000đ 25/11 từ MB Bank sang Tiền mặt; chi `d` 24/11 MB Bank có thẻ `đi chơi`; chi `e` 24/11 đã xóa mềm):

| Bộ lọc | Kết quả theo thứ tự |
|---|---|
| không có | `a`, `c` (đích Tiền mặt), `b`, `d` |
| ví Tiền mặt | `a`, `c` |
| ví MB Bank | `c`, `b`, `d` |
| `kinds = ['transfer']` | `c` |
| `kinds = ['expense']` | `a`, `d` |
| thẻ `đi chơi` | `d` |
| hạng mục `cat_food` | `a` |
| 25/11 đến 25/11 | `c`, `b` |
| `limit = 2` trang 1, rồi trang 2 theo con trỏ | `a`, `c` rồi `b`, `d` |

## 9. Trường hợp biên và xử lý lỗi

| Tình huống | Hành vi |
|---|---|
| Bấm Lưu hai lần liên tiếp | Một dòng (BR-F01-09) |
| Ứng dụng bị ngắt giữa lúc ghi | Giao dịch SQLite chưa commit bị hủy: không có giao dịch hay thẻ dở dang |
| Người dùng để đồng hồ máy sai (ngày hôm nay lệch) | Dùng ngày của máy; không có cách kiểm tra khác ở chế độ ngoại tuyến. Ghi nhận trong OQ-06 |
| Hạng mục bị lưu trữ giữa lúc đang mở biểu mẫu | Lúc lưu: `CATEGORY_ARCHIVED`; người dùng chọn lại |
| Ví bị lưu trữ giữa lúc đang mở biểu mẫu | Lúc lưu: `WALLET_ARCHIVED` |
| Số tiền 99.999.999.999 | Hợp lệ. Số dư ví vẫn nằm trong số nguyên an toàn |
| Ghi chú dán vào có xuống dòng | Thay mọi ký tự xuống dòng bằng một dấu cách khi nhập; ô một dòng |
| Số tiền dán vào có chữ | Giữ lại chữ số theo BR-F01-02 |
| Nhập 12 chữ số | Chữ số thứ 12 bị bỏ qua khi gõ; nếu `create` vẫn nhận số lớn (gọi trực tiếp) thì `AMOUNT_TOO_LARGE` |
| Sửa giao dịch đã bị xóa ở nơi khác | `TRANSACTION_NOT_FOUND`, ui hiện "Giao dịch này đã bị xóa." và đóng màn hình |
| Hoàn tác sau khi thanh thông báo biến mất | Không hỗ trợ (DEC-31) |
| Hoàn tác khi ví/hạng mục liên quan đã bị lưu trữ trong 5 giây | Cho phép; giao dịch cũ vẫn hợp lệ (BR-F01-16) |
| Xóa giao dịch sinh từ F06 (định kỳ) | Cho phép; chỉ mục duy nhất giữ kỳ đó, F06 không tự sinh lại (`01-data-model.md` mục 3.1) |
| Danh sách rất dài | Phân trang theo con trỏ; không dùng `OFFSET` |
| Lọc có `from` lớn hơn `to` | ui chặn ở SCR-13; nếu vẫn gọi `list` thì `INVALID_FILTER` |
| Số dư ví âm sau khi ghi chi | Cho phép (DEC-09, DEC-37); chip ví hiện "Số dư đang âm" lần mở sau |
| Giao dịch có thẻ, thẻ bị xóa ở F02 | Liên kết thẻ bị xóa theo, giao dịch giữ nguyên |
| `onChanged` ném lỗi | Bỏ qua, ghi nhật ký; thao tác vẫn thành công (BR-F01-12) |

## 10. Phụ thuộc module và kiểm tra vòng

| Phụ thuộc | Cách dùng | Luật kiến trúc |
|---|---|---|
| `@/modules/wallets` (index) | `getWallet`, `listActiveWallets`, kiểu `Wallet`, `WalletsApi`; `ui` dùng để vẽ hàng chip ví | Luật 3 và 4: import qua index. Hợp lệ |
| `@/core` | tiền, ngày, chữ, `Result`, `Clock`, `IdGenerator` | Luật 3, 4, 5 |
| `@/infra` | chỉ `data` (kết nối SQLite) | Luật 5 |
| `@/shared` | chỉ `ui` (component, theme) | Luật 3 |

Không `import` `budgets`, `recurring`, `reports`, `goals`. `onChanged` là hàm do chỗ ghép (PRP-10) truyền vào. Vì `wallets` không import `transactions`, không có vòng. Danh sách ví kèm số dư là màn hình ghép ở `app/` (F03), không nằm ở `ui` của module nào.

## 11. Tiêu chí chấp nhận

| Mã | Tiêu chí (Given / When / Then) |
|---|---|
| AC-F01-01 | **Given** có ít nhất một ví và từng ghi một khoản chi, **when** bấm **+**, gõ `50000`, bấm **Lưu**, **then** đúng 2 chạm (không tính gõ), một giao dịch `expense` 50.000đ được lưu với ví, hạng mục của lần ghi chi trước và ngày hôm nay |
| AC-F01-02 | **Given** như trên, **when** bấm **+**, gõ số tiền, chạm một chip hạng mục khác, chạm một chip ví khác, bấm **Lưu**, **then** đúng 4 chạm và giao dịch có hạng mục và ví đã chọn |
| AC-F01-03 | **Given** số tiền để trống, **when** bấm **Lưu**, **then** không lưu, hiện "Vui lòng nhập số tiền." dưới ô số tiền |
| AC-F01-04 | **Given** số tiền `0`, **when** bấm **Lưu**, **then** hiện "Số tiền phải lớn hơn 0." |
| AC-F01-05 | **Given** hôm nay là 26/11/2026, **when** chọn ngày 27/11/2026 rồi **Lưu**, **then** không lưu và hiện "Ngày không được sau hôm nay." |
| AC-F01-06 | **Given** nhiều ô lỗi cùng lúc (số tiền trống và ngày sai), **when** bấm **Lưu**, **then** cả hai lỗi hiện cùng một lần |
| AC-F01-07 | **Given** bấm **Lưu** hai lần liên tiếp rất nhanh, **when** xem danh sách, **then** chỉ có một giao dịch mới |
| AC-F01-08 | **Given** ví Tiền mặt số dư 1.000.000đ, **when** ghi chi 50.000đ vào ví đó, **then** số dư ví là 950.000đ |
| AC-F01-09 | **Given** một giao dịch chi 50.000đ, **when** sửa số tiền thành 55.000đ và lưu, **then** danh sách hiện 55.000đ, số dư ví giảm thêm 5.000đ, `updated_at` đổi, `created_at` giữ nguyên |
| AC-F01-10 | **Given** màn hình sửa, **when** nhìn hai tab Chi/Thu, **then** chúng bị khóa (không đổi loại được) |
| AC-F01-11 | **Given** một giao dịch, **when** bấm **Xóa**, **then** giao dịch biến khỏi danh sách ngay, hiện "Đã xóa giao dịch · Hoàn tác", và số dư ví được cộng lại |
| AC-F01-12 | **Given** vừa xóa, **when** bấm **Hoàn tác** trong 5 giây, **then** giao dịch trở lại danh sách ở đúng vị trí và số dư như cũ |
| AC-F01-13 | **Given** có 65 giao dịch, **when** mở danh sách và cuộn xuống cuối từng trang, **then** tải 30, 30, 5 giao dịch; không dòng nào lặp hoặc thiếu; thứ tự mới nhất trước |
| AC-F01-14 | **Given** bộ lọc Loại = Chi và Thời gian = Tháng này, **when** áp dụng, **then** chỉ hiện các giao dịch chi từ ngày 1 tháng này đến hôm nay |
| AC-F01-15 | **Given** một chuyển ví giữa hai ví, **when** mở danh sách, **then** hiện đúng một dòng "Ví A → Ví B" |
| AC-F01-16 | **Given** ví đã lưu trữ có giao dịch cũ, **when** mở một giao dịch cũ đó và sửa ghi chú, **then** lưu thành công mà không phải đổi ví |
| AC-F01-17 | **Given** có mạng tắt (chế độ máy bay), **when** thêm, sửa, xóa giao dịch, **then** mọi thao tác thành công |
| AC-F01-18 | **Given** thêm một giao dịch chi kèm thẻ mới `đi chơi`, **when** lưu, **then** có đúng một giao dịch, một thẻ `đi chơi` và một liên kết thẻ; nếu lưu lỗi giữa chừng thì không có thẻ mồ côi |

## 12. Test case cho `core` và `logic`

Chạy bằng `node:test` qua `tsx`; hàm `core`/`logic` thuần hoặc dùng repo giả (REQ-GLB-13). Các giá trị dưới đây đã được kiểm bằng một bản cài đặt tham chiếu viết nhanh bằng JavaScript.

### 12.1 `core/money.ts`

| TC | Hàm | Input | Kết quả kỳ vọng |
|---|---|---|---|
| TC-F01-01 | `parseAmountText` | `"50.000"` | `50000` |
| TC-F01-02 | `parseAmountText` | `"50,000"` | `50000` |
| TC-F01-03 | `parseAmountText` | `""` | `null` |
| TC-F01-04 | `parseAmountText` | `"abc"` | `null` |
| TC-F01-05 | `parseAmountText` | `"007"` | `7` |
| TC-F01-06 | `parseAmountText` | `"0"` | `0` |
| TC-F01-07 | `parseAmountText` | `"100000000000"` | `100000000000` |
| TC-F01-08 | `validateAmount` | `null` | `{ code: 'AMOUNT_REQUIRED' }` |
| TC-F01-09 | `validateAmount` | `0` | `{ code: 'AMOUNT_NOT_POSITIVE' }` |
| TC-F01-10 | `validateAmount` | `1` | `null` |
| TC-F01-11 | `validateAmount` | `99999999999` | `null` |
| TC-F01-12 | `validateAmount` | `100000000000` | `{ code: 'AMOUNT_TOO_LARGE' }` |
| TC-F01-13 | `formatVnd` | `1234567` | `"1.234.567đ"` |
| TC-F01-14 | `formatVnd` | `0` | `"0đ"` |
| TC-F01-15 | `formatVnd` | `999` | `"999đ"` |
| TC-F01-16 | `formatVnd` | `1000` | `"1.000đ"` |
| TC-F01-17 | `formatVnd` | `-150000` | `"-150.000đ"` |
| TC-F01-18 | `formatVnd` | `99999999999` | `"99.999.999.999đ"` |
| TC-F01-19 | `formatSignedVnd` | `('expense', 50000)` | `"-50.000đ"` |
| TC-F01-20 | `formatSignedVnd` | `('income', 8000000)` | `"+8.000.000đ"` |

### 12.2 `core/date.ts` (hàm kiểm tra ngày khi nhập)

| TC | Hàm | Input (`today = 2026-11-26`) | Kết quả |
|---|---|---|---|
| TC-F01-21 | `validateIsoDateForEntry` | `2026-11-26` | `null` |
| TC-F01-22 | | `2026-11-27` | `'DATE_IN_FUTURE'` |
| TC-F01-23 | | `2026-02-30` | `'DATE_INVALID'` |
| TC-F01-24 | | `26/11/2026` | `'DATE_INVALID'` |
| TC-F01-25 | | `1999-12-31` | `'DATE_TOO_OLD'` |
| TC-F01-26 | | `2000-01-01` | `null` |
| TC-F01-27 | | `2028-02-29` (với `today = 2028-12-01`) | `null` |
| TC-F01-28 | | `2027-02-29` (với `today = 2028-12-01`) | `'DATE_INVALID'` |

### 12.3 `logic/validateDraft.ts`

Cơ sở: `today = 2026-11-26`, bản nháp `{ kind: 'expense', amount: 50000, categoryId: 'cat_food', walletId: 'w1', occurredOn: '2026-11-26', note: null, tagNames: [] }`, ngữ cảnh `category = { kind: 'expense', archived: false }`, `wallet = { archived: false }`. "Đổi" là phần khác với cơ sở.

| TC | Đổi | Kết quả `FieldErrors` (khóa → mã) |
|---|---|---|
| TC-F01-29 | không đổi | `{}` |
| TC-F01-30 | `amount = null` | `amount → AMOUNT_REQUIRED` |
| TC-F01-31 | `amount = 0` | `amount → AMOUNT_NOT_POSITIVE` |
| TC-F01-32 | `amount = 100000000000` | `amount → AMOUNT_TOO_LARGE` |
| TC-F01-33 | `categoryId = null` | `categoryId → CATEGORY_REQUIRED` |
| TC-F01-34 | ngữ cảnh `category.kind = 'income'` | `categoryId → CATEGORY_KIND_MISMATCH` |
| TC-F01-35 | ngữ cảnh `category.archived = true` | `categoryId → CATEGORY_ARCHIVED` |
| TC-F01-36 | như TC-F01-35 và `existing.categoryId = 'cat_food'` | `{}` |
| TC-F01-37 | ngữ cảnh `category = null` | `categoryId → CATEGORY_NOT_FOUND` |
| TC-F01-38 | ngữ cảnh `wallet.archived = true` | `walletId → WALLET_ARCHIVED` |
| TC-F01-39 | như TC-F01-38 và `existing.walletId = 'w1'` | `{}` |
| TC-F01-40 | ngữ cảnh `wallet = null` | `walletId → WALLET_NOT_FOUND` |
| TC-F01-41 | `walletId = null` | `walletId → WALLET_REQUIRED` |
| TC-F01-42 | `occurredOn = '2026-11-27'` | `occurredOn → DATE_IN_FUTURE` |
| TC-F01-43 | `occurredOn = '2026-02-30'` | `occurredOn → DATE_INVALID` |
| TC-F01-44 | `note` = 201 chữ `a` | `note → NOTE_TOO_LONG` |
| TC-F01-45 | `note` = khoảng trắng + 200 chữ `a` + khoảng trắng | `{}` |
| TC-F01-46 | `tagNames = ['a','b','c','d','e','f']` | `tagNames → TAG_TOO_MANY` |
| TC-F01-47 | `tagNames = ['a','A','a','b','c','#c']` | `{}` (còn 3 thẻ) |
| TC-F01-48 | `amount = 0, categoryId = null, walletId = null, occurredOn = 'x'` | bốn khóa cùng có lỗi: `amount → AMOUNT_NOT_POSITIVE`, `categoryId → CATEGORY_REQUIRED`, `walletId → WALLET_REQUIRED`, `occurredOn → DATE_INVALID` |

### 12.4 `logic/formDefaults.ts` (`getFormDefaults`, repo giả)

Ví chưa lưu trữ theo `sort_order`: `W1` (0), `W2` (1). Hạng mục chi chưa lưu trữ đầu danh sách: `cat_food`; hạng mục thu đầu danh sách: `cat_salary`.

| TC | Tình huống | `kind` | Kết quả `{ walletId, categoryId }` |
|---|---|---|---|
| TC-F01-49 | Chưa có giao dịch, chưa có `default_wallet_id` | `expense` | `W1`, `cat_food` |
| TC-F01-50 | Chưa có giao dịch, chưa có `default_wallet_id` | `income` | `W1`, `cat_salary` |
| TC-F01-51 | Chưa có giao dịch, `default_wallet_id = W2` | `expense` | `W2`, `cat_food` |
| TC-F01-52 | Chi gần nhất: ví `W2`, hạng mục `cat_transport` | `expense` | `W2`, `cat_transport` |
| TC-F01-53 | Như trên, chưa có thu nào | `income` | `W2`, `cat_salary` (ví theo giao dịch chi/thu gần nhất; hạng mục theo loại thu) |
| TC-F01-54 | Chi gần nhất ở ví `W2`, hạng mục `cat_transport`, nhưng `W2` đã lưu trữ; `default_wallet_id = W1` | `expense` | `W1`, `cat_transport` |
| TC-F01-55 | Hạng mục chi gần nhất đã lưu trữ | `expense` | hạng mục = `cat_food` |
| TC-F01-56 | Không có ví chưa lưu trữ nào | `expense` | `walletId = null` |
| TC-F01-57 | Mọi trường hợp | | `occurredOn` bằng `Clock.today()` |

### 12.5 `logic/createTransactionService.ts` (repo giả, đồng hồ cố định `2026-11-26T03:00:00.000Z`, `today = 2026-11-26`)

| TC | Hành động | Kết quả kỳ vọng |
|---|---|---|
| TC-F01-58 | `create` hợp lệ: chi 50.000, `cat_food`, `w1`, hôm nay, ghi chú `"  ăn phở  "` | `ok`; repo `create` gọi 1 lần với dòng: `kind='expense'`, `amount=50000`, `category_id='cat_food'`, `wallet_id='w1'`, `occurred_on='2026-11-26'`, `note='ăn phở'`, `source='manual'`, `created_at = updated_at = '2026-11-26T03:00:00.000Z'`, `deleted_at=null`, các cột `transfer_*`, `recurring_*` rỗng; `onChanged` gọi 1 lần: `action='create'`, `before=null`, `after={kind:'expense',categoryId:'cat_food',walletId:'w1',occurredOn:'2026-11-26',amount:50000}` |
| TC-F01-59 | `create` với `note = '   '` | dòng có `note = null` |
| TC-F01-60 | `create` với thẻ `['Đi chơi','đi chơi','#Du lịch']` | repo nhận 2 thẻ: `{name:'Đi chơi', nameKey:'đi chơi'}`, `{name:'Du lịch', nameKey:'du lịch'}` |
| TC-F01-61 | `create` khi repo trả `'duplicate'` | `ok` với bản ghi đã có; `onChanged` KHÔNG được gọi |
| TC-F01-62 | `create` kind `income` nhưng hạng mục là `cat_food` | `ok = false`, `error.code = 'VALIDATION_FAILED'`, `error.fields.categoryId.code = 'CATEGORY_KIND_MISMATCH'`; repo `create` không được gọi |
| TC-F01-63 | `create` khi `wallets.getWallet` trả `null` | `fields.walletId.code = 'WALLET_NOT_FOUND'` |
| TC-F01-64 | `create` với `occurredOn = '2026-11-27'` và `amount = null` | `fields` có cả `occurredOn → DATE_IN_FUTURE` và `amount → AMOUNT_REQUIRED` |
| TC-F01-65 | `create`, `onChanged` ném lỗi | vẫn `ok`; lỗi bị bỏ qua |
| TC-F01-66 | `update` giao dịch chi hợp lệ, `amount 50000 → 55000` | `ok`; dòng cập nhật có `updated_at = '2026-11-26T03:00:00.000Z'`; `created_at`, `kind`, `source` không đổi; `onChanged`: `action='update'`, `before.amount=50000`, `after.amount=55000` |
| TC-F01-67 | `update` với id của dòng `transfer_out` | `error.code = 'USE_TRANSFER_UPDATE'`, message "Chuyển ví cần sửa ở màn hình chuyển tiền." |
| TC-F01-68 | `update` với id không có hoặc đã xóa | `error.code = 'TRANSACTION_NOT_FOUND'` |
| TC-F01-69 | `update` giữ nguyên hạng mục đã lưu trữ | `ok` (BR-F01-04) |
| TC-F01-70 | `remove` giao dịch chi `t1` | `ok`, `removedIds = ['t1']`; `setDeleted(['t1'], now, now)`; `onChanged`: `action='remove'`, `before` đầy đủ, `after=null` |
| TC-F01-71 | `remove` dòng `transfer_out` `o1` (cặp `i1`) | `removedIds = ['o1','i1']`; `setDeleted` gọi một lần với cả hai id |
| TC-F01-72 | `remove` id không tồn tại hoặc đã xóa | `TRANSACTION_NOT_FOUND` |
| TC-F01-73 | `restore(['o1','i1'])` | `ok`; `setDeleted(['o1','i1'], null, now)` |
| TC-F01-74 | `restore` id không ở trạng thái đã xóa | `ok` (không lỗi) |
| TC-F01-75 | `list` với `pageSize` 30, repo có 31 dòng | trả 30 dòng, `nextCursor` = `{occurredOn, createdAt, id}` của dòng thứ 30; repo được gọi với `limit = 31` |
| TC-F01-76 | `list` với repo có 5 dòng | trả 5 dòng, `nextCursor = null` |
| TC-F01-77 | `list` với `pageSize = 500` | repo được gọi với `limit = 101` |
| TC-F01-78 | `list` với `pageSize = 0` | repo được gọi với `limit = 2` (dùng 1) |
| TC-F01-79 | `list` với `from = '2026-11-30'`, `to = '2026-11-01'` | `INVALID_FILTER` |

### 12.6 `logic/groupByDate.ts` (`today = 2026-11-26`)

| TC | Input (ngày của các dòng, theo thứ tự) | Kết quả |
|---|---|---|
| TC-F01-80 | `[26, 26, 25, 24]` (tháng 11/2026) | 3 nhóm: `{today, 2026-11-26}` 2 dòng; `{yesterday, 2026-11-25}` 1 dòng; `{date, 2026-11-24}` 1 dòng |
| TC-F01-81 | `[]` | `[]` |
| TC-F01-82 | `[2026-11-24, 2026-11-24]` | 1 nhóm `{date, 2026-11-24}` 2 dòng |

## 13. Phi chức năng riêng

| Mã | Yêu cầu | Số đo (dự kiến) |
|---|---|---|
| REQ-F01-NFR-01 | Lưu giao dịch: từ lúc bấm **Lưu** đến lúc đóng màn hình và hiện thông báo | ≤ 300 ms trên máy Android tầm trung với 10.000 giao dịch có sẵn |
| REQ-F01-NFR-02 | Mở SCR-10 và hiện biểu mẫu điền sẵn | ≤ 200 ms |
| REQ-F01-NFR-03 | Cuộn danh sách 5.000 giao dịch | Không giật rõ rệt; mỗi trang 30 dòng tải trong ≤ 150 ms |
| REQ-F01-NFR-04 | Độ tin cậy | Không bao giờ có giao dịch dở dang hoặc thẻ mồ côi sau khi ứng dụng bị tắt giữa chừng (REQ-GLB-04) |
| REQ-F01-NFR-05 | Chạm | Nút, chip ≥ 48dp (REQ-NFR-08) |

## 14. Câu hỏi mở và quyết định mặc định

| Mã | Câu hỏi | Mặc định đang dùng |
|---|---|---|
| OQ-06 | Nếu người dùng chỉnh nhầm đồng hồ máy thì sao? | Dùng ngày của máy, không cảnh báo. Có thể thêm cảnh báo nếu ngày hôm nay lùi hơn 30 ngày so với giao dịch mới nhất, hiện chưa làm |
| OQ-07 | Có nên cho phép ghi giao dịch tương lai (dự chi)? | Không (DEC-27). Dùng giao dịch định kỳ F06 cho khoản sắp tới |
| PRP-11 | Bộ chọn ngày cần thư viện (ví dụ `@react-native-community/datetimepicker`) hoặc tự dựng | Cần nhóm duyệt; chưa duyệt thì `ui` chỉ dùng chip "Hôm nay", "Hôm qua" và ô nhập ngày `dd/MM/yyyy` có kiểm tra |
| DEC-31…34 | Xóa không hỏi, không đổi loại khi sửa, mặc định ví/hạng mục, chip trong biểu mẫu | Xem `02-decisions.md` |
