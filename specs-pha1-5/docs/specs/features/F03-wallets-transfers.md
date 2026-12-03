# F03 — Nhiều ví, số dư và chuyển tiền giữa ví

> Đường dẫn: `docs/specs/features/F03-wallets-transfers.md` · Pha 2 · Module: `wallets` (quản lý ví) và `transactions` (chuyển ví, số dư), theo `00-overview.md` mục 5.5.
> Đọc trước: `00-overview.md`, `01-data-model.md` (bảng `wallets`, `transactions`, mục 7 truy vấn chuẩn), `02-decisions.md` (DEC-06, 08, 09, 12, 26, 37, 38, 39, 40, 42, 43, 44, 45), `F01-manual-transaction.md`.

## 1. Mục tiêu và nỗi đau giải quyết

**Mục tiêu.** Người dùng quản lý nhiều nơi giữ tiền (tiền mặt, ngân hàng, ví điện tử), xem số dư từng ví và tổng, và chuyển tiền giữa các ví mà không bị tính nhầm là thu hay chi.

**Nỗi đau (định tính, từ khảo sát đối thủ của nhóm):** tiền nằm ở nhiều nơi nhưng app chỉ có một "ví"; chuyển tiền giữa các nơi bị ghi thành một khoản chi và một khoản thu làm báo cáo sai. Số liệu khảo sát người dùng chưa được cung cấp (PRP-09), nên tệp này không trích số liệu nào.

| Mã | Yêu cầu |
|---|---|
| REQ-F03-01 | Thêm ví: tên, loại (tiền mặt, ngân hàng, ví điện tử), số dư ban đầu, màu |
| REQ-F03-02 | Sửa ví, kể cả số dư ban đầu (DEC-39) |
| REQ-F03-03 | Lưu trữ và khôi phục ví; luôn còn ít nhất một ví đang dùng (DEC-40) |
| REQ-F03-04 | Chọn ví mặc định cho giao dịch mới |
| REQ-F03-05 | Xem số dư từng ví và tổng số dư (chỉ ví đang dùng) |
| REQ-F03-06 | Chuyển tiền giữa hai ví; tổng số dư không đổi; không vào báo cáo thu/chi |
| REQ-F03-07 | Sửa, xóa (có hoàn tác) một lần chuyển ví |
| REQ-F03-08 | Cảnh báo (không chặn) khi chuyển làm số dư ví nguồn âm (DEC-37) |
| REQ-F03-09 | Xem lịch sử giao dịch của một ví, gồm cả chuyển vào và chuyển ra |

## 2. Trong phạm vi / ngoài phạm vi

| Trong phạm vi | Ngoài phạm vi (non-goals) |
|---|---|
| Ba loại ví cố định: `cash`, `bank`, `e_wallet` | Ví tín dụng, khoản vay, ví ngoại tệ; liên kết ngân hàng thật |
| Số dư tính từ số dư ban đầu và giao dịch (DEC-09) | Chức năng "điều chỉnh số dư theo số thật" (PRP-06 chưa duyệt) |
| Lưu trữ ví (không xóa, DEC-26) | Xóa ví vĩnh viễn; gộp hai ví |
| Chuyển ví một chiều giữa hai ví đang dùng, có ghi chú | Chuyển phí (phí chuyển khoản ghi thành một khoản chi riêng ở F01); chuyển định kỳ |
| Màn hình tổng quan ví ghép từ `wallets` và `transactions` ở `app/` | Biểu đồ số dư theo thời gian (F05 nếu có) |
| Ví đầu tiên tạo ở màn hình khởi tạo lần đầu (N01, mô tả ở `10-navigation-and-ui.md`) dùng lại `WalletService.create` | |

## 3. Dữ liệu liên quan

Bảng `wallets`, `transactions` (xem DDL ở `01-data-model.md` mục 3); `settings` khóa `default_wallet_id`.

- Một lần chuyển ví là **hai** dòng `transactions` cùng `transfer_pair_id`: `transfer_out` ở ví nguồn và `transfer_in` ở ví đích, cùng `amount`, `occurred_on`, `note`, `category_id = NULL` (DEC-06, DEC-12). Chỉ mục duy nhất `ux_tx_transfer_pair (transfer_pair_id, kind)` ngăn một cặp có hai dòng cùng loại.
- Cơ sở dữ liệu không ngăn hai dòng của một cặp cùng `wallet_id`; luật "ví nguồn khác ví đích" nằm ở `logic` (BR-F03-15).
- Số dư không lưu thành cột (DEC-09).

### 3.1 Trường của biểu mẫu ví (SCR-32)

| Trường | Kiểu | Bắt buộc | Miền giá trị | Mặc định | Quy tắc kiểm tra | Thông báo lỗi |
|---|---|---|---|---|---|---|
| `name` | chuỗi | Có | 1 đến 40 ký tự sau chuẩn hóa | rỗng (ví đầu tiên: "Tiền mặt") | Chuẩn hóa (NFC, cắt đầu cuối, gộp khoảng trắng); không trùng `name_key` với ví **chưa lưu trữ** khác | `WALLET_NAME_REQUIRED`: "Vui lòng nhập tên ví." · `WALLET_NAME_TOO_LONG`: "Tên ví tối đa 40 ký tự." · `WALLET_NAME_TAKEN`: "Đã có ví tên này." |
| `type` | `'cash' \| 'bank' \| 'e_wallet'` | Có | ba giá trị | `cash` | Phải thuộc danh sách | `WALLET_TYPE_INVALID`: "Loại ví không hợp lệ." |
| `initialBalance` | số nguyên đồng | Không | 0 đến 99.999.999.999 | 0 | Ô trống coi là 0; chỉ nhận chữ số khi gõ | `WALLET_BALANCE_INVALID`: "Số dư ban đầu không hợp lệ." · `WALLET_BALANCE_TOO_LARGE`: "Số dư ban đầu tối đa là 99.999.999.999đ." |
| `color` | `#RRGGBB` | Có | một trong `COLOR_PALETTE` (F02 mục 3.3) | `#2E7D32` | Phải thuộc danh sách; lưu chữ hoa | `WALLET_COLOR_INVALID`: "Màu không hợp lệ." |
| `id` | `Id` | Có (do `ui` tạo) | | tạo khi mở biểu mẫu thêm | Chống lưu hai lần (như BR-F01-09) | |
| `setAsDefault` | boolean | Không | | tắt | Chỉ là công tắc ở `ui`; khi bật gọi `setDefault` sau khi lưu | |

Nhãn loại ví hiển thị: `cash` = "Tiền mặt", `bank` = "Ngân hàng", `e_wallet` = "Ví điện tử".

### 3.2 Trường của biểu mẫu chuyển ví (SCR-33, SCR-34)

| Trường | Kiểu | Bắt buộc | Miền giá trị | Mặc định | Quy tắc kiểm tra | Thông báo lỗi |
|---|---|---|---|---|---|---|
| `fromWalletId` | `Id` | Có | ví chưa lưu trữ | ví mặc định (DEC-33); nếu mở từ SCR-31 thì ví đang xem | Tồn tại; chưa lưu trữ (trừ khi giữ nguyên khi sửa) | `WALLET_REQUIRED`: "Vui lòng chọn ví nguồn." · `WALLET_NOT_FOUND`: "Ví không còn tồn tại." · `WALLET_ARCHIVED`: "Ví này đã được lưu trữ. Vui lòng chọn ví khác." |
| `toWalletId` | `Id` | Có | ví chưa lưu trữ, khác ví nguồn | ví đang dùng đầu tiên theo `sort_order` mà khác ví nguồn | Như trên; khác `fromWalletId` | `WALLET_REQUIRED`: "Vui lòng chọn ví đích." · `WALLET_NOT_FOUND` · `WALLET_ARCHIVED` · `TRANSFER_SAME_WALLET`: "Ví nguồn và ví đích phải khác nhau." |
| `amount` | số nguyên đồng | Có | 1 đến 99.999.999.999 | rỗng | Dùng chung luật F01 (BR-F01-02) | `AMOUNT_REQUIRED`, `AMOUNT_NOT_POSITIVE`, `AMOUNT_TOO_LARGE` (thông báo như F01 mục 3.1) |
| `occurredOn` | `IsoDate` | Có | 2000-01-01 đến hôm nay | hôm nay | Dùng chung luật F01 (BR-F01-03) | `DATE_INVALID`, `DATE_TOO_OLD`, `DATE_IN_FUTURE` (như F01) |
| `note` | chuỗi hoặc rỗng | Không | tối đa 200 ký tự sau khi cắt | rỗng | Dùng chung luật F01 (BR-F01-06) | `NOTE_TOO_LONG`: "Ghi chú tối đa 200 ký tự." |
| `id` | `Id` | Có (do `ui` tạo) | | tạo khi mở biểu mẫu thêm | Là `transfer_pair_id`; chống lưu hai lần | |

### 3.3 Hằng số (đặt ở `src/core/`)

```ts
export const MAX_ACTIVE_WALLETS = 20;        // dự kiến, chỉ chặn khi thêm mới (DEC-45)
export const WALLET_NAME_MAX = 40;
export const WALLET_TYPES = ['cash', 'bank', 'e_wallet'] as const;
export const DEFAULT_WALLET_COLOR = '#2E7D32';
```

### 3.4 Kiểu TypeScript

`src/modules/wallets/types.ts`:

```ts
export interface CreateWalletInput {
  id: Id; name: string; type: WalletType;
  initialBalance: number | null;       // chưa kiểm tra; null = ô trống = 0
  color: string;
}
export type UpdateWalletInput = Omit<CreateWalletInput, 'id'>;

export interface WalletsApi {          // phần module khác được dùng, xuất ở index.ts
  getWallet(id: Id): Promise<Wallet | null>;          // kể cả đã lưu trữ
  listActiveWallets(): Promise<Wallet[]>;             // chưa lưu trữ, theo BR-F03-10
  listAllWallets(): Promise<Wallet[]>;                // cả đã lưu trữ, theo BR-F03-10
}
```

`src/modules/transactions/types.ts` (phần F03):

```ts
export interface CreateTransferInput {
  id: Id;                              // = transfer_pair_id
  fromWalletId: Id | null; toWalletId: Id | null;
  amount: number | null; occurredOn: string; note: string | null;
}
export type UpdateTransferInput = Omit<CreateTransferInput, 'id'>;

export interface TransferDetail {
  transferPairId: Id; outId: Id; inId: Id;
  fromWalletId: Id; toWalletId: Id;
  amount: Vnd; occurredOn: IsoDate; note: string | null;
  createdAt: IsoTimestamp; updatedAt: IsoTimestamp;
}

export interface FlowTotals {          // tổng dòng tiền của một ví, chỉ giao dịch chưa xóa mềm
  walletId: Id; income: number; expense: number; transferIn: number; transferOut: number;
}
export interface WalletBalance { walletId: Id; balance: Vnd; archived: boolean }
export interface BalanceSummary { items: WalletBalance[]; total: Vnd }   // total chỉ cộng ví chưa lưu trữ

export interface SourceBalanceCheck { balanceBefore: Vnd; balanceAfter: Vnd; negative: boolean }
```

## 4. Quy tắc nghiệp vụ

| Mã | Điều kiện | Hành vi | Ngoại lệ | Ví dụ số |
|---|---|---|---|---|
| BR-F03-01 | Thêm hoặc sửa tên ví | Chuẩn hóa tên (NFC, cắt, gộp khoảng trắng); 1–40 ký tự; không trùng `name_key` với ví **chưa lưu trữ** khác (trừ chính nó) | Ví đã lưu trữ không tính vào kiểm tra trùng. Đổi chỉ hoa/thường của chính nó là hợp lệ | Có ví `Tiền mặt`: thêm `TIỀN  MẶT` → `WALLET_NAME_TAKEN`; sửa `Tiền mặt` thành `tiền mặt` → hợp lệ |
| BR-F03-02 | Chọn loại ví | Chỉ `cash`, `bank`, `e_wallet`; có thể đổi sau khi tạo | Không | `type = 'crypto'` → `WALLET_TYPE_INVALID` |
| BR-F03-03 | Nhập số dư ban đầu | Ô trống hoặc 0 hợp lệ; số nguyên 0…99.999.999.999. Sửa được sau khi tạo (DEC-39); số dư hiện tại đổi theo đúng chênh lệch | Không cho số âm ở ô này (xem OQ-10). Số dư hiện tại vẫn âm được do giao dịch (DEC-09) | Ví `Tiền mặt` ban đầu 1.000.000đ, số dư hiện tại 1.950.000đ; sửa ban đầu thành 1.500.000đ → số dư hiện tại 2.450.000đ |
| BR-F03-04 | Chọn màu | Chỉ nhận màu trong `COLOR_PALETTE` | Không | `#f57c00` → lưu `#F57C00`; `#123456` → `WALLET_COLOR_INVALID` |
| BR-F03-05 | Thêm ví | Từ chối khi đã có 20 ví chưa lưu trữ (dự kiến). Ví mới: `archived_at = NULL`, `sort_order = (lớn nhất của mọi ví, kể cả đã lưu trữ) + 1` | Giới hạn không chặn khôi phục (DEC-45) | Có 20 ví chưa lưu trữ → `WALLET_LIMIT`: "Tối đa 20 ví đang dùng. Hãy lưu trữ bớt ví không dùng." Hai ví có `sort_order` 1 và 2 → ví mới có `sort_order = 3` |
| BR-F03-06 | Lưu trữ ví | Đặt `archived_at = Clock.now()`. Ví biến khỏi danh sách chọn ví, khỏi tổng số dư; giao dịch cũ giữ nguyên và vẫn tính vào báo cáo (DEC-26). Nếu là ví mặc định thì ghi `default_wallet_id = ''` (DEC-43). Hộp xác nhận ở `ui` nêu số dư hiện tại của ví và việc số dư đó không còn nằm trong tổng | Không lưu trữ được ví chưa lưu trữ **cuối cùng**: `WALLET_LAST_ACTIVE`: "Cần giữ ít nhất một ví đang dùng." Lưu trữ ví đã lưu trữ: thành công, không đổi gì. Không kiểm tra giao dịch định kỳ (F06) hay ngân sách đang dùng ví đó (cùng tinh thần DEC-35) | Ví `MB Bank` đang là mặc định, số dư 12.000.000đ: hộp "Ví này còn số dư 12.000.000đ. Sau khi lưu trữ, số dư không còn tính vào tổng." Sau khi lưu trữ, tổng giảm 12.000.000đ |
| BR-F03-07 | Khôi phục ví | Đặt `archived_at = NULL`. Nếu đã có ví chưa lưu trữ trùng `name_key` thì từ chối | Không | Lưu trữ `MB Bank`, tạo ví mới `mb bank`, khôi phục `MB Bank` → `WALLET_RESTORE_CONFLICT`: "Đã có ví khác trùng tên. Hãy đổi tên ví đó trước." |
| BR-F03-08 | Sửa ví đã lưu trữ | Không cho sửa | Không | `WALLET_ARCHIVED_READONLY`: "Hãy khôi phục ví trước khi sửa." |
| BR-F03-09 | Đặt ví mặc định | `setDefault(id)` ghi `default_wallet_id = id`. Chỉ ví chưa lưu trữ. Khi đọc, nếu giá trị rỗng, hoặc ví không còn tồn tại hoặc đã lưu trữ thì dùng quy tắc DEC-33 (ví chưa lưu trữ có `sort_order` nhỏ nhất) | Ví đã lưu trữ → `WALLET_ARCHIVED`: "Ví này đã được lưu trữ."; không có → `WALLET_NOT_FOUND` | Có `w_cash` (`sort_order` 1), `w_mb` (2): chưa đặt → mặc định `w_cash`; đặt `w_mb` → mặc định `w_mb` |
| BR-F03-10 | Thứ tự hiển thị ví | `sort_order` tăng dần, hòa thì `created_at`, rồi `id`. Không có thao tác đổi thứ tự thủ công đợt này | Không | Thêm `Ví MoMo` sau `Tiền mặt`, `MB Bank` → hiện thứ ba |
| BR-F03-11 | Công thức số dư | `số dư = initial_balance + thu + chuyển vào − chi − chuyển ra`, chỉ cộng dòng `deleted_at IS NULL` (REQ-GLB-12). Tính bằng `computeBalance` ở `core`; các tổng dòng tiền do `transactions/data` trả, `initial_balance` do `wallets` trả; không join chéo bảng của module khác | Ví không có giao dịch nào → số dư = `initial_balance` | Ví `Tiền mặt`: ban đầu 1.000.000đ, chi 50.000đ, chuyển vào 1.000.000đ → 1.000.000 + 1.000.000 − 50.000 = 1.950.000đ |
| BR-F03-12 | Tổng số dư | Tổng số dư của các ví **chưa lưu trữ** (DEC-26). Ví đã lưu trữ vẫn xem được số dư riêng ở mục "Đã lưu trữ" nhưng không cộng vào tổng | Không | `Tiền mặt` 1.950.000đ + `MB Bank` 12.000.000đ = 13.950.000đ; ví đã lưu trữ 200.000đ không cộng |
| BR-F03-13 | Hiển thị số dư âm | Số dư âm hiện màu đỏ với dấu trừ (`-100.000đ`) kèm dòng nhỏ "Số dư theo sổ ghi chép, có thể khác số dư thật" (DEC-09). Không chặn gì | Không | Ví ban đầu 0đ, chi 100.000đ → `-100.000đ` màu đỏ |
| BR-F03-14 | Một lần chuyển ví hợp lệ | Phải có ví nguồn, ví đích, số tiền, ngày hợp lệ; ghi chú không bắt buộc | Không có hạng mục, không có thẻ (DEC-12, DEC-36) | Chuyển 1.000.000đ từ `MB Bank` sang `Tiền mặt` ngày 12/11/2026 → hợp lệ |
| BR-F03-15 | Ví nguồn khác ví đích | `fromWalletId ≠ toWalletId` | Không | Cùng một ví → `TRANSFER_SAME_WALLET` ở trường `toWalletId` |
| BR-F03-16 | Ví phải đang dùng | Cả hai ví phải tồn tại và chưa lưu trữ khi **thêm**. Khi **sửa**, được giữ nguyên ví đã lưu trữ nếu không đổi ví đó; muốn đổi thì chọn ví chưa lưu trữ (như BR-F01-05) | Không | Cặp từ `Ví cũ` (đã lưu trữ) sang `Tiền mặt`: sửa chỉ số tiền → hợp lệ; đổi ví đích sang ví đã lưu trữ khác → `WALLET_ARCHIVED` |
| BR-F03-17 | Ghi chuyển ví | `createTransfer` ghi **cả hai dòng trong một giao dịch SQLite**. Hai dòng: cùng `amount`, `occurred_on`, `note`, `transfer_pair_id = input.id`, `category_id = NULL`, `source = 'manual'`, `created_at = updated_at = Clock.now()`, `deleted_at = NULL`; `transfer_out` ở ví nguồn, `transfer_in` ở ví đích; `id` hai dòng do `IdGenerator` tạo. Không bao giờ có chỉ một dòng | Trùng `transfer_pair_id` (bấm lưu hai lần): trả thành công với lần chuyển đã có, không ghi thêm, không phát sự kiện (DEC-21) | Chuyển 1.000.000đ `w_mb` → `w_cash`: dòng `o1` (`transfer_out`, `w_mb`) và `i1` (`transfer_in`, `w_cash`), cùng cặp `p1` |
| BR-F03-18 | Sửa chuyển ví | `updateTransfer` đổi được ví nguồn, ví đích, số tiền, ngày, ghi chú; cập nhật **cả hai dòng** trong một giao dịch SQLite, đặt `updated_at = Clock.now()`. Không đổi `transfer_pair_id`, `id` các dòng, `created_at`. Nếu một trong hai dòng không còn (đã xóa mềm) → `TRANSFER_NOT_FOUND` và không đổi gì | Không | Sửa lần chuyển 1.000.000đ thành 1.500.000đ ngày 13/11/2026: cả hai dòng có `amount = 1500000`, `occurred_on = '2026-11-13'` |
| BR-F03-19 | Xóa và hoàn tác chuyển ví | Dùng `TransactionService.remove(id)` và `restore(ids)` của F01 với id của một trong hai dòng; cả hai dòng cùng đổi `deleted_at` (BR-F01-11, DEC-08). Hoàn tác thành công kể cả khi ví đã lưu trữ sau đó | Không | Xóa lần chuyển 1.000.000đ: số dư `MB Bank` +1.000.000đ, `Tiền mặt` −1.000.000đ; hoàn tác: về như cũ |
| BR-F03-20 | Chuyển ví không phải thu/chi | Không tính vào tổng thu, tổng chi, báo cáo, ngân sách (truy vấn chuẩn ở `01-data-model.md` mục 7 đã loại theo `kind`). Tổng số dư các ví đang dùng **không đổi** khi tạo, sửa, xóa một lần chuyển giữa hai ví đang dùng | Nếu một đầu là ví đã lưu trữ thì tổng đổi (vì ví đó không nằm trong tổng) | Tổng trước và sau khi chuyển 1.000.000đ giữa `MB Bank` và `Tiền mặt` đều là 13.950.000đ |
| BR-F03-21 | Cảnh báo số dư nguồn âm | Trước khi lưu, `checkSourceBalance` tính `balanceAfter = số dư ví nguồn − amount`. Nếu `< 0` thì `ui` hiện dải vàng "Số dư ví {tên} sẽ âm ({số tiền}). Bạn vẫn có thể lưu." Không chặn lưu (DEC-37). Khi sửa, số dư nguồn tính **không kể** chính lần chuyển đang sửa (DEC-44) | Không | `Tiền mặt` 1.950.000đ, chuyển 2.000.000đ → `balanceAfter = -50.000`, cảnh báo. Chuyển đúng 1.950.000đ → 0, không cảnh báo |
| BR-F03-22 | Giá trị mặc định khi mở biểu mẫu chuyển | Ví nguồn = ví mặc định (hoặc ví đang xem nếu mở từ SCR-31); ví đích = ví đang dùng đầu tiên theo `sort_order` mà khác ví nguồn; ngày = hôm nay. Nút ⇄ đổi chỗ hai ví | Chỉ có một ví đang dùng: màn hình chuyển hiện trạng thái trống (mục 6.4) | Ví nguồn `Tiền mặt` (mặc định) → ví đích `MB Bank` |
| BR-F03-23 | Lịch sử của một ví | SCR-31 dùng `TransactionService.list` của F01 với `filter.walletId`. Mỗi lần chuyển hiện **một dòng** (DEC-38); dấu hiển thị theo ví đang xem: chuyển ra là `-`, chuyển vào là `+` (DEC-42) | Không | Xem `Tiền mặt`: chuyển 1.000.000đ từ `MB Bank` hiện "MB Bank → Tiền mặt  +1.000.000đ"; xem `MB Bank` cùng lần chuyển hiện "-1.000.000đ" |
| BR-F03-24 | Sự kiện thay đổi | Mỗi lần thêm, sửa chuyển ví thành công phát `onChanged` một lần, snapshot của dòng `transfer_out` (như BR-F01-12). F04 bỏ qua vì `kind` không phải `expense` | Lần thêm trùng khóa không phát | Thêm: `action = 'create'`, `before = null`, `after = { kind: 'transfer_out', categoryId: null, walletId: 'w_mb', occurredOn: '2026-11-12', amount: 1000000 }` |

## 5. Luồng

### 5.1 Luồng chính: chuyển tiền giữa hai ví (≤ 4 bước)

| Bước | Người dùng | Hệ thống |
|---|---|---|
| 1 | Ở SCR-30 bấm **Chuyển tiền** | Mở SCR-33, tạo `id`; điền sẵn ví nguồn, ví đích, ngày theo BR-F03-22; con trỏ ở ô số tiền |
| 2 | Gõ số tiền `1000000` | Hiện `1.000.000`; nếu số dư nguồn không đủ, hiện dải vàng cảnh báo (BR-F03-21) |
| 3 | (Tùy chọn) đổi ví, ngày, gõ ghi chú | Kiểm tra từng ô khi rời ô |
| 4 | Bấm **Lưu** | Kiểm tra (BR-F03-14 đến 16); ghi hai dòng; đóng; hiện "Đã chuyển 1.000.000đ"; SCR-30 cập nhật hai số dư, tổng không đổi |

Đường nhanh: mở, gõ số tiền, **Lưu** = 2 thao tác sau khi mở màn hình (nhập tiền, bấm lưu), khi mặc định đã đúng.

### 5.2 Luồng phụ

| Mã | Tình huống | Các bước chính |
|---|---|---|
| 5.2.a | Thêm ví | SCR-30 **+ Thêm ví** → SCR-32 → nhập tên, loại, số dư ban đầu, màu → **Lưu** |
| 5.2.b | Sửa ví | SCR-30 chạm ví → SCR-31 → **Sửa** → SCR-32 điền sẵn → **Lưu** |
| 5.2.c | Đặt ví mặc định | SCR-32 bật công tắc "Đặt làm ví mặc định" → **Lưu** |
| 5.2.d | Lưu trữ ví | SCR-32 **Lưu trữ ví** → hộp xác nhận nêu số dư → **Lưu trữ** |
| 5.2.e | Khôi phục ví | SCR-30 mở mục "Đã lưu trữ" → chạm ví → SCR-32 chế độ chỉ xem → **Khôi phục** |
| 5.2.f | Chuyển từ ví đang xem | SCR-31 **Chuyển từ ví này** → SCR-33 với ví nguồn là ví đang xem |
| 5.2.g | Sửa một lần chuyển | SCR-12 hoặc SCR-31 chạm dòng chuyển ví → SCR-34 điền sẵn → **Lưu** |
| 5.2.h | Xóa một lần chuyển | SCR-34 **Xóa** (hoặc vuốt dòng ở SCR-12) → xóa ngay, thanh "Đã xóa giao dịch" + **Hoàn tác** 5 giây (REQ-GLB-10) |
| 5.2.i | Chỉ có một ví, bấm **Chuyển tiền** | SCR-33 trạng thái trống: "Bạn cần ít nhất hai ví để chuyển tiền." + **Thêm ví** |

## 6. Màn hình

Chung: đủ 5 trạng thái (REQ-GLB-08). Lỗi kiểm tra hiện dưới ô, bằng tiếng Việt. Tên tuyến (route) là tạm, chốt ở `10-navigation-and-ui.md` (Pha 4).

### 6.1 SCR-30 Danh sách ví và tổng số dư

Ghép ở `app/wallets/index.tsx` (cần dữ liệu của cả `wallets` và `transactions`, `00-overview.md` mục 5.5).

| Thành phần | Nội dung |
|---|---|
| Đầu trang | "Tổng số dư" và số tiền lớn (`13.950.000đ`), màu đỏ nếu âm |
| Dòng ví | Chấm màu, tên, nhãn loại, số dư (BR-F03-13); chạm → SCR-31 |
| Nút | **+ Thêm ví**, **Chuyển tiền** |
| Mục "Đã lưu trữ (n)" | Thu gọn mặc định; mở ra hiện ví đã lưu trữ kèm số dư; chạm → SCR-32 (chỉ xem + **Khôi phục**) |

| Trạng thái | Hiển thị |
|---|---|
| Trống | Không xảy ra sau khởi tạo (luôn ≥ 1 ví). Nếu xảy ra: "Chưa có ví nào." + **Thêm ví** |
| Đang tải | Khung xám cho tổng và 3 dòng ví |
| Có dữ liệu | Như bảng trên |
| Lỗi | "Không tải được danh sách ví." + **Thử lại** |
| Thành công | Thanh "Đã thêm ví" / "Đã lưu trữ ví" / "Đã khôi phục ví" / "Đã chuyển 1.000.000đ" |

### 6.2 SCR-31 Chi tiết ví

Ghép ở `app/wallets/[id].tsx`.

| Thành phần | Nội dung |
|---|---|
| Đầu trang | Tên ví, nhãn loại, **số dư hiện tại**, dòng nhỏ "Số dư ban đầu: {số tiền}" |
| Nút | **Sửa**, **Chuyển từ ví này** (ẩn với ví đã lưu trữ) |
| Danh sách | Giao dịch của ví theo F01 (`list` với `walletId`), nhóm theo ngày (SCR-12), phân trang 30 dòng |

| Trạng thái | Hiển thị |
|---|---|
| Trống | Ví chưa có giao dịch: "Ví này chưa có giao dịch." + **Thêm giao dịch** |
| Đang tải | Khung xám |
| Có dữ liệu | Như trên |
| Lỗi | "Không tải được ví." + **Thử lại**; ví không còn: "Ví không còn tồn tại." và quay lại |
| Thành công | Không có thao tác ghi riêng (chỉ xem) |

### 6.3 SCR-32 Thêm / sửa ví

Route: `app/wallets/edit/[id].tsx` (`new` khi thêm). UI thuộc `wallets/ui` (không cần dữ liệu `transactions`).

| Thành phần | Nội dung |
|---|---|
| Tên | Ô một dòng, nhãn "Tên ví", bộ đếm `n/40` |
| Loại | Ba lựa chọn: Tiền mặt / Ngân hàng / Ví điện tử |
| Số dư ban đầu | Ô số tiền, nhãn "Số dư ban đầu", mặc định `0`. Khi sửa có dòng nhỏ "Đổi số này sẽ đổi số dư hiện tại tương ứng." |
| Màu | Hàng 15 chấm màu |
| Công tắc | "Đặt làm ví mặc định" (ẩn nếu ví đã là mặc định hoặc đã lưu trữ) |
| Nút | **Lưu**; khi sửa: **Lưu trữ ví** (ẩn nếu là ví đang dùng duy nhất); xem ví đã lưu trữ: **Khôi phục** (các ô bị khóa) |

| Trạng thái | Hiển thị |
|---|---|
| Trống | Biểu mẫu thêm với mặc định |
| Đang tải | Khi sửa: khung xám tới khi có dữ liệu |
| Có dữ liệu | Biểu mẫu điền sẵn |
| Lỗi | Lỗi ô (bảng 3.1); `WALLET_LIMIT`, `WALLET_LAST_ACTIVE`, `WALLET_RESTORE_CONFLICT` hiện ở đầu biểu mẫu; lỗi ghi: "Không lưu được ví. Vui lòng thử lại." |
| Thành công | Đóng màn hình, thanh thông báo như SCR-30 |

### 6.4 SCR-33 Chuyển ví và SCR-34 Sửa chuyển ví

Cùng một thành phần `TransferForm` trong `transactions/ui`; route `app/transfer/new.tsx` và `app/transfer/[pairId].tsx`.

| Thành phần | Nội dung |
|---|---|
| Ví nguồn | Nhãn "Từ ví", chọn trong ví đang dùng, mỗi lựa chọn kèm số dư |
| Nút ⇄ | Đổi chỗ ví nguồn và ví đích |
| Ví đích | Nhãn "Đến ví" |
| Số tiền | Dùng lại ô số tiền của F01 |
| Ngày | Chip "Hôm nay", "Hôm qua", chọn ngày (PRP-11) |
| Ghi chú | Ô một dòng, tối đa 200 ký tự |
| Dải cảnh báo | Vàng, chỉ hiện khi `negative = true` (BR-F03-21) |
| Nút | **Lưu**; ở SCR-34 thêm **Xóa** (màu đỏ) |

| Trạng thái | Hiển thị |
|---|---|
| Trống | Chỉ có một ví đang dùng: "Bạn cần ít nhất hai ví để chuyển tiền." + **Thêm ví** (không có biểu mẫu) |
| Đang tải | Khung xám (chủ yếu ở SCR-34) |
| Có dữ liệu | Biểu mẫu điền sẵn |
| Lỗi | Lỗi ô; "Không lưu được. Vui lòng thử lại."; SCR-34 khi lần chuyển không còn: "Lần chuyển ví không còn tồn tại." và đóng |
| Thành công | Đóng, thanh "Đã chuyển {số tiền}" hoặc "Đã lưu thay đổi"; xóa: "Đã xóa giao dịch" + **Hoàn tác** |

## 7. Hợp đồng `logic`

### 7.1 Module `wallets`

Tệp gợi ý: `src/modules/wallets/logic/{walletService.ts, validateWallet.ts}`, xuất qua `src/modules/wallets/index.ts` (`WalletsApi`, `createWalletService`, các kiểu).

```ts
export interface WalletServiceDeps {
  repo: WalletRepo;
  settings: SettingsStore;
  clock: Clock;
}
export function createWalletService(deps: WalletServiceDeps): WalletService;

export interface WalletService extends WalletsApi {
  create(input: CreateWalletInput): Promise<Result<Wallet>>;
  update(id: Id, input: UpdateWalletInput): Promise<Result<Wallet>>;
  archive(id: Id): Promise<Result<Wallet>>;
  restore(id: Id): Promise<Result<Wallet>>;
  setDefault(id: Id): Promise<Result<void>>;
  getDefaultWalletId(): Promise<Id | null>;     // theo BR-F03-09; null nếu không còn ví đang dùng
}
```

| Hàm | Lỗi có thể xảy ra (`error.code`) |
|---|---|
| `create` | `VALIDATION_FAILED` với `fields`: `name` (`WALLET_NAME_REQUIRED`, `WALLET_NAME_TOO_LONG`, `WALLET_NAME_TAKEN`), `type` (`WALLET_TYPE_INVALID`), `initialBalance` (`WALLET_BALANCE_INVALID`, `WALLET_BALANCE_TOO_LARGE`), `color` (`WALLET_COLOR_INVALID`); hoặc `WALLET_LIMIT` |
| `update` | `VALIDATION_FAILED` (như trên), `WALLET_NOT_FOUND` ("Ví không còn tồn tại."), `WALLET_ARCHIVED_READONLY` |
| `archive` | `WALLET_NOT_FOUND`, `WALLET_LAST_ACTIVE` |
| `restore` | `WALLET_NOT_FOUND`, `WALLET_RESTORE_CONFLICT` |
| `setDefault` | `WALLET_NOT_FOUND`, `WALLET_ARCHIVED` |

`create` nhận `id` từ `ui`; gặp khóa chính trùng thì trả thành công với bản ghi đã có.

Hàm thuần:

```ts
export interface WalletFieldErrors { name?: FieldError; type?: FieldError; initialBalance?: FieldError; color?: FieldError }
export interface ValidWalletValue { name: string; nameKey: string; type: WalletType; initialBalance: Vnd; color: string }
export function validateWalletDraft(d: Omit<CreateWalletInput, 'id'>):
  { errors: WalletFieldErrors; value: ValidWalletValue | null };   // value = null khi có lỗi
// src/core/money.ts
export function validateInitialBalance(n: number | null): 'WALLET_BALANCE_INVALID' | 'WALLET_BALANCE_TOO_LARGE' | null;  // null (ô trống) hợp lệ
export function computeBalance(initialBalance: number, f: Omit<FlowTotals, 'walletId'>): number;
export function computeTotal(items: readonly { balance: number }[]): number;
```

### 7.2 Module `transactions` (phần F03)

Tệp gợi ý: `src/modules/transactions/logic/{transferService.ts, validateTransfer.ts, balanceService.ts}`.

```ts
export interface TransferServiceDeps {
  repo: TransactionRepo;
  wallets: Pick<WalletsApi, 'getWallet'>;     // từ '@/modules/wallets'
  clock: Clock;
  newId: IdGenerator;                         // id hai dòng giao dịch
  onChanged?: OnTransactionChanged;
}
export function createTransferService(deps: TransferServiceDeps): TransferService;

export interface TransferService {
  create(input: CreateTransferInput): Promise<Result<TransferDetail>>;
  get(transferPairId: Id): Promise<Result<TransferDetail>>;
  update(transferPairId: Id, input: UpdateTransferInput): Promise<Result<TransferDetail>>;
  checkSourceBalance(p: { fromWalletId: Id; amount: number; excludePairId?: Id }): Promise<Result<SourceBalanceCheck>>;
}

export interface BalanceServiceDeps {
  repo: TransactionRepo;
  wallets: Pick<WalletsApi, 'listAllWallets'>;
}
export function createBalanceService(deps: BalanceServiceDeps): BalanceService;
export interface BalanceService {
  getWalletBalances(opts?: { includeArchived?: boolean }): Promise<BalanceSummary>;   // items theo thứ tự ví (BR-F03-10)
}
```

Xóa và hoàn tác chuyển ví dùng `TransactionService.remove` và `restore` (F01).

| Hàm | Lỗi có thể xảy ra (`error.code`) |
|---|---|
| `TransferService.create` | `VALIDATION_FAILED` với `fields` (khóa `fromWalletId`, `toWalletId`, `amount`, `occurredOn`, `note`) cho **mọi** trường lỗi cùng lúc |
| `get` | `TRANSFER_NOT_FOUND` ("Lần chuyển ví không còn tồn tại.") khi không có đủ hai dòng chưa xóa mềm |
| `update` | `VALIDATION_FAILED` (như `create`), `TRANSFER_NOT_FOUND` |
| `checkSourceBalance` | `WALLET_NOT_FOUND`. `amount` không hợp lệ không được truyền vào (ui chỉ gọi khi ô số tiền hợp lệ) |
| `BalanceService.getWalletBalances` | Không trả lỗi nghiệp vụ; lỗi cơ sở dữ liệu ném `INTERNAL_ERROR` |

Hàm thuần:

```ts
export interface TransferValidationContext {
  today: IsoDate;
  from: { archived: boolean } | null;    // null = không tìm thấy (khi fromWalletId có giá trị)
  to:   { archived: boolean } | null;
  existing?: { fromWalletId: Id; toWalletId: Id };    // chỉ khi sửa
}
export type TransferFieldErrors = Partial<Record<'fromWalletId'|'toWalletId'|'amount'|'occurredOn'|'note', FieldError>>;
export function validateTransferDraft(d: Omit<CreateTransferInput, 'id'>, ctx: TransferValidationContext): TransferFieldErrors;
```

Thông báo theo trường: `WALLET_REQUIRED` ở `fromWalletId` là "Vui lòng chọn ví nguồn.", ở `toWalletId` là "Vui lòng chọn ví đích."; các mã khác dùng thông báo ở mục 3.2.

## 8. Hợp đồng `data`

### 8.1 `wallets/data/walletRepo.ts`

```ts
export interface WalletRepo {
  list(includeArchived: boolean): Promise<Wallet[]>;                // ORDER BY sort_order, created_at, id
  findById(id: Id): Promise<Wallet | null>;
  findActiveByNameKey(nameKey: string): Promise<Wallet | null>;
  countActive(): Promise<number>;
  maxSortOrder(): Promise<number>;                                  // 0 nếu chưa có; kể cả ví đã lưu trữ
  insert(row: Wallet): Promise<'created' | 'duplicate'>;            // duplicate khi trùng khóa chính
  update(id: Id, patch: { name: string; nameKey: string; type: WalletType; initialBalance: Vnd; color: string }, updatedAt: IsoTimestamp): Promise<boolean>;
  setArchived(id: Id, archivedAt: IsoTimestamp | null, updatedAt: IsoTimestamp): Promise<boolean>;
}
```

| Phương thức | SQL |
|---|---|
| `list` | `SELECT * FROM wallets WHERE (:include_archived = 1 OR archived_at IS NULL) ORDER BY sort_order, created_at, id` |
| `findActiveByNameKey` | `SELECT * FROM wallets WHERE name_key = :name_key AND archived_at IS NULL` |
| `countActive` | `SELECT COUNT(*) FROM wallets WHERE archived_at IS NULL` |
| `maxSortOrder` | `SELECT COALESCE(MAX(sort_order), 0) FROM wallets` |
| `setArchived` | `UPDATE wallets SET archived_at = :at, updated_at = :now WHERE id = :id`. Khôi phục trùng tên bị chỉ mục `ux_wallets_name_key` chặn (lỗi `UNIQUE`); `data` đổi thành lỗi miền `WALLET_RESTORE_CONFLICT` (xem `01-data-model.md` mục 6) |

### 8.2 `transactions/data/transactionRepo.ts` (phần thêm của F03)

```ts
export interface TransactionRepo {
  // ... phần F01 (xem F01 mục 8)
  createTransferPair(out: Transaction, inn: Transaction): Promise<'created' | 'duplicate'>;
  updateTransferPair(pairId: Id, patch: TransferPatch, updatedAt: IsoTimestamp): Promise<boolean>;
  getFlowTotalsByWallet(excludePairId?: Id): Promise<FlowTotals[]>;
}
export interface TransferPatch { fromWalletId: Id; toWalletId: Id; amount: Vnd; occurredOn: IsoDate; note: string | null }
```

| Phương thức | Mô tả |
|---|---|
| `createTransferPair` | MỘT giao dịch SQLite: `INSERT` dòng `transfer_out`, rồi `INSERT` dòng `transfer_in`. Nếu vi phạm `ux_tx_transfer_pair` hoặc khóa chính thì quay lui cả hai và trả `'duplicate'`. Lỗi khác ném lên |
| `updateTransferPair` | MỘT giao dịch SQLite: `UPDATE transactions SET wallet_id = :from, amount, occurred_on, note, updated_at WHERE transfer_pair_id = :pair AND kind = 'transfer_out' AND deleted_at IS NULL`; rồi `UPDATE` tương tự cho `kind = 'transfer_in'` với `wallet_id = :to`. Nếu một trong hai câu không đổi dòng nào thì quay lui và trả `false` |
| `getFlowTotalsByWallet` | Câu SQL dưới đây; ví không có dòng nào sẽ không xuất hiện (logic coi là 0) |

```sql
-- getFlowTotalsByWallet (:exclude = NULL nghĩa là không loại cặp nào)
SELECT wallet_id,
       COALESCE(SUM(CASE WHEN kind = 'income'       THEN amount END), 0) AS income,
       COALESCE(SUM(CASE WHEN kind = 'expense'      THEN amount END), 0) AS expense,
       COALESCE(SUM(CASE WHEN kind = 'transfer_in'  THEN amount END), 0) AS transfer_in,
       COALESCE(SUM(CASE WHEN kind = 'transfer_out' THEN amount END), 0) AS transfer_out
FROM transactions
WHERE deleted_at IS NULL
  AND (:exclude IS NULL OR transfer_pair_id IS NULL OR transfer_pair_id <> :exclude)
GROUP BY wallet_id;
```

Chú ý: không viết `transfer_pair_id IS NOT :exclude`, vì khi `:exclude` là NULL điều kiện đó loại mọi dòng thu/chi.

Bảng kiểm tra truy vấn (đã chạy trong SQLite với DDL thật; ví `w_cash` ban đầu 1.000.000đ, `w_mb` ban đầu 5.000.000đ; thu 8.000.000đ vào `w_mb`; chi 50.000đ từ `w_cash`; một cặp chuyển `p1` từ `w_mb` sang `w_cash`):

| Trường hợp | Kết quả |
|---|---|
| Cặp `p1` = 1.000.000đ; `getFlowTotalsByWallet()`; số dư = ban đầu + thu + chuyển vào − chi − chuyển ra | `w_cash`: dòng tiền ròng +950.000 → số dư 1.950.000; `w_mb`: ròng +7.000.000 → số dư 12.000.000 |
| Sửa cặp `p1` thành 1.500.000đ (cả hai dòng, ngày 13/11) | `w_cash`: (thu 0, chi 50.000, chuyển vào 1.500.000, chuyển ra 0); `w_mb`: (thu 8.000.000, chi 0, chuyển vào 0, chuyển ra 1.500.000) |
| `getFlowTotalsByWallet('p1')` sau khi sửa | `w_cash`: (0, 50.000, 0, 0); `w_mb`: (8.000.000, 0, 0, 0): thu/chi còn nguyên, cặp `p1` bị loại |
| Chèn dòng `transfer_out` thứ hai cho cặp `p1` | Lỗi `UNIQUE constraint failed: transactions.transfer_pair_id, transactions.kind` |
| Xóa mềm cặp `p1` (đặt `deleted_at` cả hai dòng) | `w_cash` ròng −50.000 → 950.000; `w_mb` ròng +8.000.000 → 13.000.000 |
| Chèn ví thứ ba trùng `name_key` với ví đang dùng | Lỗi `UNIQUE constraint failed: wallets.name_key` |

### 8.3 Ví dụ số tổng hợp (dùng lại ở TC)

Ví `Tiền mặt` 1.000.000đ và `MB Bank` 5.000.000đ; thu lương 8.000.000đ vào `MB Bank`; chi 50.000đ từ `Tiền mặt`; chuyển 1.000.000đ `MB Bank` → `Tiền mặt`.

| Thời điểm | Tiền mặt | MB Bank | Tổng |
|---|---|---|---|
| Sau cả bốn việc | 1.950.000 | 12.000.000 | 13.950.000 |
| Sửa chuyển ví thành 1.500.000đ | 2.450.000 | 11.500.000 | 13.950.000 |
| Xóa chuyển ví (từ trạng thái đầu) | 950.000 | 13.000.000 | 13.950.000 |

## 9. Trường hợp biên và xử lý lỗi

| Tình huống | Hành vi |
|---|---|
| Bấm **Lưu** chuyển ví hai lần | Một lần chuyển (khóa `transfer_pair_id`); lần hai trả thành công với bản đã có |
| Ví nguồn hoặc ví đích bị lưu trữ giữa lúc đang mở biểu mẫu | Lúc lưu: `WALLET_ARCHIVED` ở trường tương ứng |
| Chuyển số tiền lớn hơn số dư nguồn | Cảnh báo vàng, vẫn lưu được (DEC-37) |
| Chuyển với số dư nguồn đã âm sẵn | Cảnh báo như trên (`balanceAfter` còn âm hơn) |
| Hai ví cùng tên khác hoa/thường | Coi là trùng (`name_key`) khi cả hai đang dùng |
| Lưu trữ ví khi ví đó là đầu của một lần chuyển | Cho phép; lần chuyển cũ giữ nguyên; tổng số dư đổi vì ví đó rời khỏi tổng |
| Sửa lần chuyển mà một dòng đã bị xóa mềm | `TRANSFER_NOT_FOUND` |
| Hoàn tác xóa lần chuyển khi một ví đã lưu trữ | Thành công; hai dòng trở lại |
| Ví đã lưu trữ có giao dịch trong báo cáo | Vẫn tính (DEC-26); báo cáo hiển thị tên ví |
| Sửa số dư ban đầu của ví | Số dư hiện tại đổi ngay, không tạo giao dịch điều chỉnh |
| Khôi phục ví khi đã đủ 20 ví đang dùng | Cho phép (DEC-45); thêm mới tiếp theo bị chặn |
| Lưu trữ ví mặc định | `default_wallet_id` ghi thành chuỗi rỗng (DEC-43); lần sau mặc định theo DEC-33 |
| `default_wallet_id` trỏ tới ví không còn hoặc đã lưu trữ (dữ liệu cũ) | Bỏ qua, dùng DEC-33 |
| Số dư vượt 99.999.999.999đ nhờ thu nhập | Không chặn; số vẫn an toàn trong `number` (tối đa khoảng 2·10¹² với 20 ví) |
| Tên ví có dấu dạng NFD | Chuẩn hóa NFC trước khi so và lưu (như F02) |

## 10. Phụ thuộc module và kiểm tra vòng

| Mã nguồn | Phụ thuộc | Cách dùng | Luật |
|---|---|---|---|
| `wallets/logic` | `@/core`; `wallets/data`, `wallets/types` | chuẩn hóa tên, `Result`, `Clock` | 4 |
| `wallets/data` | `@/core`, `@/infra` | SQLite | 5 |
| `wallets/ui` | `@/core`, `@/shared`; `wallets/logic`, `wallets/types` | SCR-32 | 3 |
| `transactions/logic` | `@/modules/wallets` (qua `index.ts`): `WalletsApi` | `getWallet`, `listAllWallets` | 4, 6 |
| `transactions/ui` | `@/modules/wallets` (`WalletPicker`) | chọn ví ở SCR-33 | 3, 6 |
| `app/wallets/*` | `@/modules/wallets`, `@/modules/transactions` | ghép SCR-30, SCR-31 | `app/` là lớp ghép |

Chiều phụ thuộc: `transactions → wallets`. `wallets` không import `transactions`, nên không có vòng (luật 7). Vì `wallets` không biết giao dịch, màn hình cần số dư (SCR-30, SCR-31) và hộp xác nhận lưu trữ nêu số dư được ghép ở `app/`.

## 11. Tiêu chí chấp nhận

| Mã | Tiêu chí (Given / When / Then) |
|---|---|
| AC-F03-01 | **Given** SCR-32 thêm ví, **when** nhập `Ví MoMo`, loại Ví điện tử, số dư ban đầu 200.000, **Lưu**, **then** ví xuất hiện ở SCR-30 với số dư `200.000đ` và có thể chọn khi ghi giao dịch |
| AC-F03-02 | **Given** đã có ví `Tiền mặt`, **when** thêm ví `TIỀN  MẶT`, **then** hiện "Đã có ví tên này." |
| AC-F03-03 | **Given** tên trống, **when** bấm **Lưu**, **then** hiện "Vui lòng nhập tên ví." |
| AC-F03-04 | **Given** ví `Tiền mặt` ban đầu 1.000.000đ, số dư hiện tại 1.950.000đ, **when** sửa số dư ban đầu thành 1.500.000đ, **then** số dư hiện tại là 2.450.000đ |
| AC-F03-05 | **Given** chỉ còn một ví đang dùng, **when** mở SCR-32 của ví đó, **then** không có nút **Lưu trữ ví**; gọi `archive` trực tiếp trả "Cần giữ ít nhất một ví đang dùng." |
| AC-F03-06 | **Given** ví `MB Bank` số dư 12.000.000đ, **when** bấm **Lưu trữ ví**, **then** hộp xác nhận nêu "12.000.000đ"; sau khi xác nhận, ví chuyển xuống mục "Đã lưu trữ" và tổng số dư giảm 12.000.000đ |
| AC-F03-07 | **Given** ví đã lưu trữ, **when** thêm giao dịch ở F01, **then** ví không có trong danh sách chọn; giao dịch cũ của ví vẫn hiện trong danh sách |
| AC-F03-08 | **Given** ví `MB Bank` lưu trữ rồi tạo ví `mb bank` mới, **when** khôi phục `MB Bank`, **then** hiện "Đã có ví khác trùng tên. Hãy đổi tên ví đó trước." |
| AC-F03-09 | **Given** `MB Bank` là ví mặc định, **when** lưu trữ nó, **then** SCR-10 lần sau chọn sẵn ví đang dùng có `sort_order` nhỏ nhất |
| AC-F03-10 | **Given** dữ liệu ở mục 8.3, **when** mở SCR-30, **then** `Tiền mặt` = 1.950.000đ, `MB Bank` = 12.000.000đ, tổng = 13.950.000đ |
| AC-F03-11 | **Given** hai ví đang dùng, **when** chuyển 1.000.000đ từ `MB Bank` sang `Tiền mặt`, **then** số dư `MB Bank` giảm 1.000.000đ, `Tiền mặt` tăng 1.000.000đ, tổng không đổi |
| AC-F03-12 | **Given** SCR-33, **when** chọn cùng một ví hai bên, **then** hiện "Ví nguồn và ví đích phải khác nhau." và không lưu |
| AC-F03-13 | **Given** một lần chuyển, **when** xem báo cáo thu/chi (F05) và ngân sách (F04), **then** lần chuyển không có trong tổng thu, tổng chi, hay tiến độ ngân sách |
| AC-F03-14 | **Given** `Tiền mặt` có số dư 1.950.000đ, **when** gõ số tiền chuyển 2.000.000đ, **then** hiện dải vàng "Số dư ví Tiền mặt sẽ âm (-50.000đ). Bạn vẫn có thể lưu." và vẫn lưu được |
| AC-F03-15 | **Given** SCR-34 mở lần chuyển 1.000.000đ, **when** sửa thành 1.500.000đ, **Lưu**, **then** cả hai ví phản ánh số mới; tổng không đổi |
| AC-F03-16 | **Given** SCR-34, **when** bấm **Xóa**, **then** xóa ngay (không hộp xác nhận), hiện "Đã xóa giao dịch" + **Hoàn tác**; bấm **Hoàn tác** trong 5 giây thì số dư về như cũ |
| AC-F03-17 | **Given** SCR-31 của `Tiền mặt`, **when** xem lần chuyển 1.000.000đ từ `MB Bank`, **then** hiện một dòng "MB Bank → Tiền mặt  +1.000.000đ"; xem ở SCR-31 của `MB Bank` hiện `-1.000.000đ` |
| AC-F03-18 | **Given** chỉ có một ví đang dùng, **when** bấm **Chuyển tiền**, **then** hiện "Bạn cần ít nhất hai ví để chuyển tiền." với nút **Thêm ví** |
| AC-F03-19 | **Given** bấm **Lưu** chuyển ví hai lần liên tiếp, **when** xem danh sách, **then** chỉ có một lần chuyển |
| AC-F03-20 | **Given** ví ban đầu 0đ và một khoản chi 100.000đ, **when** xem SCR-30, **then** số dư hiện `-100.000đ` màu đỏ kèm "Số dư theo sổ ghi chép, có thể khác số dư thật" |
| AC-F03-21 | **Given** chế độ máy bay, **when** thêm, sửa, lưu trữ ví và chuyển tiền, **then** mọi thao tác thành công |

## 12. Test case cho `core` và `logic`

Các số dư và kết quả truy vấn ở mục 8 đã được kiểm bằng SQLite với DDL thật. Các TC `logic` dưới đây là kỳ vọng thiết kế dùng repo giả; chưa chạy vì chưa có mã.

### 12.1 `core/money.ts`: `computeBalance`, `computeTotal`, `validateInitialBalance`

| TC | Hàm | Input | Kết quả |
|---|---|---|---|
| TC-F03-01 | `computeBalance` | ban đầu 1.000.000; thu 0, chi 50.000, chuyển vào 1.000.000, chuyển ra 0 | 1.950.000 |
| TC-F03-02 | `computeBalance` | ban đầu 5.000.000; thu 8.000.000, chi 0, chuyển vào 0, chuyển ra 1.000.000 | 12.000.000 |
| TC-F03-03 | `computeBalance` | ban đầu 0; chi 100.000, còn lại 0 | -100.000 |
| TC-F03-04 | `computeBalance` | ban đầu 0; mọi tổng 0 | 0 |
| TC-F03-05 | `computeBalance` | ban đầu 99.999.999.999; thu 99.999.999.999 | 199.999.999.998 |
| TC-F03-06 | `computeTotal` | `[1.950.000, 12.000.000]` | 13.950.000 |
| TC-F03-07 | `computeTotal` | `[]` | 0 |
| TC-F03-08 | `computeTotal` | `[1.000.000, -100.000]` | 900.000 |
| TC-F03-09 | `validateInitialBalance` | `null` | `null` (hợp lệ) |
| TC-F03-10 | `validateInitialBalance` | `0` | `null` |
| TC-F03-11 | `validateInitialBalance` | `99999999999` | `null` |
| TC-F03-12 | `validateInitialBalance` | `100000000000` | `'WALLET_BALANCE_TOO_LARGE'` |
| TC-F03-13 | `validateInitialBalance` | `-1` | `'WALLET_BALANCE_INVALID'` |
| TC-F03-14 | `validateInitialBalance` | `1.5` | `'WALLET_BALANCE_INVALID'` |

### 12.2 `wallets/logic/validateWallet.ts`: `validateWalletDraft`

| TC | Input | Kết quả |
|---|---|---|
| TC-F03-15 | `name = ''` | `errors.name.code = 'WALLET_NAME_REQUIRED'`, `value = null` |
| TC-F03-16 | `name = '   '` | `WALLET_NAME_REQUIRED` |
| TC-F03-17 | `name` = 40 chữ `a` | không có lỗi `name` |
| TC-F03-18 | `name` = 41 chữ `a` | `WALLET_NAME_TOO_LONG` |
| TC-F03-19 | `type = 'crypto'` | `errors.type.code = 'WALLET_TYPE_INVALID'` |
| TC-F03-20 | `color = '#123456'` | `errors.color.code = 'WALLET_COLOR_INVALID'` |
| TC-F03-21 | `{ name: '  Tiền   mặt ', type: 'cash', initialBalance: null, color: '#2e7d32' }` | `errors = {}`; `value = { name: 'Tiền mặt', nameKey: 'tiền mặt', type: 'cash', initialBalance: 0, color: '#2E7D32' }` |
| TC-F03-22 | `{ name: '', type: 'x', initialBalance: -5, color: 'red' }` | cả bốn khóa `name`, `type`, `initialBalance`, `color` cùng có lỗi |

### 12.3 `transactions/logic/validateTransfer.ts`: `validateTransferDraft` (`today = 2026-11-26`)

Ngữ cảnh mặc định: `from = { archived: false }`, `to = { archived: false }`.

| TC | Input | Kết quả |
|---|---|---|
| TC-F03-23 | `{ from: 'w_mb', to: 'w_cash', amount: 1000000, occurredOn: '2026-11-12', note: null }` | `{}` |
| TC-F03-24 | `fromWalletId = null` | `fromWalletId → WALLET_REQUIRED`, message "Vui lòng chọn ví nguồn." |
| TC-F03-25 | `toWalletId = null` | `toWalletId → WALLET_REQUIRED`, message "Vui lòng chọn ví đích." |
| TC-F03-26 | `fromWalletId = toWalletId = 'w_mb'` | `toWalletId → TRANSFER_SAME_WALLET`, message "Ví nguồn và ví đích phải khác nhau." |
| TC-F03-27 | ngữ cảnh `from = null` (id có giá trị) | `fromWalletId → WALLET_NOT_FOUND` |
| TC-F03-28 | ngữ cảnh `to = { archived: true }` | `toWalletId → WALLET_ARCHIVED` |
| TC-F03-29 | `from = { archived: true }` và `existing.fromWalletId` bằng id đó | không có lỗi `fromWalletId` |
| TC-F03-30 | `from = { archived: true }` và `existing.fromWalletId` là ví khác | `fromWalletId → WALLET_ARCHIVED` |
| TC-F03-31 | `amount = null` | `amount → AMOUNT_REQUIRED` |
| TC-F03-32 | `amount = 0` | `amount → AMOUNT_NOT_POSITIVE` |
| TC-F03-33 | `amount = 100000000000` | `amount → AMOUNT_TOO_LARGE` |
| TC-F03-34 | `occurredOn = '2026-11-27'` | `occurredOn → DATE_IN_FUTURE` |
| TC-F03-35 | `note` = 201 chữ `a` | `note → NOTE_TOO_LONG` |
| TC-F03-36 | `fromWalletId = null, toWalletId = null, amount = 0, occurredOn = '2026-02-30'` | bốn khóa cùng có lỗi: `fromWalletId`, `toWalletId` (`WALLET_REQUIRED`), `amount` (`AMOUNT_NOT_POSITIVE`), `occurredOn` (`DATE_INVALID`) |

### 12.4 `wallets/logic/walletService.ts` (repo giả; đồng hồ cố định `2026-11-26T03:00:00.000Z`)

Dữ liệu cơ sở: `w_cash` (`Tiền mặt`, `cash`, ban đầu 1.000.000, `sort_order` 1), `w_mb` (`MB Bank`, `bank`, ban đầu 5.000.000, `sort_order` 2), cả hai đang dùng; `default_wallet_id = 'w_mb'`.

| TC | Hành động | Kết quả kỳ vọng |
|---|---|---|
| TC-F03-37 | `create` `{ id: 'w_vi', name: ' Ví  MoMo ', type: 'e_wallet', initialBalance: 200000, color: '#C2185B' }` | `ok`; dòng: `name = 'Ví MoMo'`, `name_key = 'ví momo'`, `sort_order = 3`, `archived_at = null`, `created_at = updated_at = '2026-11-26T03:00:00.000Z'` |
| TC-F03-38 | `create` với `name = 'TIỀN MẶT'` | `VALIDATION_FAILED`, `fields.name.code = 'WALLET_NAME_TAKEN'`, message "Đã có ví tên này."; `insert` không gọi |
| TC-F03-39 | `create` khi `countActive = 20` | `error.code = 'WALLET_LIMIT'`, message "Tối đa 20 ví đang dùng. Hãy lưu trữ bớt ví không dùng." |
| TC-F03-40 | `create` khi repo `insert` trả `'duplicate'` | `ok` với bản đã có |
| TC-F03-41 | `create` với `name = ''` và `type = 'x'` | `fields` có cả `name` và `type` |
| TC-F03-42 | `create` ví mới khi ví `sort_order` lớn nhất (đã lưu trữ) là 7 | `sort_order = 8` |
| TC-F03-43 | `update('w_cash', { name: 'tiền mặt', ... })` | `ok` (trùng chỉ với chính nó) |
| TC-F03-44 | `update('w_cash', { name: 'MB Bank', ... })` | `fields.name.code = 'WALLET_NAME_TAKEN'` |
| TC-F03-45 | `update('w_cash', { ..., initialBalance: 1500000 })` | `ok`; repo `update` nhận `initialBalance = 1500000`, `updatedAt = '2026-11-26T03:00:00.000Z'` |
| TC-F03-46 | `update` ví đã lưu trữ | `WALLET_ARCHIVED_READONLY`, message "Hãy khôi phục ví trước khi sửa." |
| TC-F03-47 | `update('khong_co', ...)` | `WALLET_NOT_FOUND` |
| TC-F03-48 | `archive('w_cash')` (hai ví đang dùng) | `ok`, `archived_at = '2026-11-26T03:00:00.000Z'`; `settings.set` không gọi |
| TC-F03-49 | `archive('w_mb')` (ví mặc định) | `ok`; `settings.set('default_wallet_id', '')` gọi một lần |
| TC-F03-50 | `archive('w_cash')` khi chỉ còn một ví đang dùng | `WALLET_LAST_ACTIVE`, message "Cần giữ ít nhất một ví đang dùng." |
| TC-F03-51 | `archive` ví đã lưu trữ | `ok`, `archived_at` giữ giá trị cũ |
| TC-F03-52 | `restore` khi đã có ví đang dùng trùng `name_key` | `WALLET_RESTORE_CONFLICT` |
| TC-F03-53 | `restore` bình thường | `ok`, `archived_at = null` |
| TC-F03-54 | `restore` khi đã có 20 ví đang dùng | `ok` (giới hạn chỉ chặn khi thêm) |
| TC-F03-55 | `setDefault('w_cash')` | `ok`; `settings.set('default_wallet_id', 'w_cash')` |
| TC-F03-56 | `setDefault` ví đã lưu trữ | `WALLET_ARCHIVED` |
| TC-F03-57 | `setDefault('khong_co')` | `WALLET_NOT_FOUND` |
| TC-F03-58 | `getDefaultWalletId()` khi setting là `'w_mb'` | `'w_mb'` |
| TC-F03-59 | `getDefaultWalletId()` khi setting là `''` | `'w_cash'` (`sort_order` nhỏ nhất đang dùng) |
| TC-F03-60 | `getDefaultWalletId()` khi setting trỏ ví đã lưu trữ | `'w_cash'` |
| TC-F03-61 | `listActiveWallets()` / `listAllWallets()` khi có thêm `w_old` đã lưu trữ | lần đầu `['w_cash','w_mb']`; lần sau gồm cả `w_old` theo `sort_order` |

### 12.5 `transactions/logic/transferService.ts` (repo giả; `today = 2026-11-26`)

Dữ liệu cơ sở: ví `w_cash`, `w_mb` đang dùng, `w_old` đã lưu trữ; `newId.next()` lần lượt trả `'o1'`, `'i1'`; đồng hồ `2026-11-26T03:00:00.000Z`.

| TC | Hành động | Kết quả kỳ vọng |
|---|---|---|
| TC-F03-62 | `create` `{ id: 'p1', fromWalletId: 'w_mb', toWalletId: 'w_cash', amount: 1000000, occurredOn: '2026-11-12', note: '  rút tiền ' }` | `ok`. `createTransferPair` gọi 1 lần: dòng ra `id = 'o1'`, `kind = 'transfer_out'`, `walletId = 'w_mb'`; dòng vào `id = 'i1'`, `kind = 'transfer_in'`, `walletId = 'w_cash'`; cả hai: `categoryId = null`, `amount = 1000000`, `occurredOn = '2026-11-12'`, `note = 'rút tiền'`, `transferPairId = 'p1'`, `source = 'manual'`, `recurringRuleId = null`, `createdAt = updatedAt = '2026-11-26T03:00:00.000Z'`, `deletedAt = null` |
| TC-F03-63 | như TC-F03-62, kiểm `onChanged` | gọi 1 lần: `action = 'create'`, `before = null`, `after = { kind: 'transfer_out', categoryId: null, walletId: 'w_mb', occurredOn: '2026-11-12', amount: 1000000 }` |
| TC-F03-64 | `create` với hai ví cùng `'w_mb'` | `fields.toWalletId.code = 'TRANSFER_SAME_WALLET'`; repo không gọi |
| TC-F03-65 | `create` với `fromWalletId = null` và `toWalletId = null` | `fields.fromWalletId` và `fields.toWalletId` cùng `WALLET_REQUIRED` |
| TC-F03-66 | `create` với `toWalletId = 'w_old'` | `fields.toWalletId.code = 'WALLET_ARCHIVED'` |
| TC-F03-67 | `create` khi `wallets.getWallet('w_mb')` trả `null` | `fields.fromWalletId.code = 'WALLET_NOT_FOUND'` |
| TC-F03-68 | `create` với `amount = 0` và `occurredOn = '2026-11-27'` | `fields` có cả `amount → AMOUNT_NOT_POSITIVE` và `occurredOn → DATE_IN_FUTURE` |
| TC-F03-69 | `create` khi repo trả `'duplicate'` | `ok` với bản đã có (qua `findPair`); `onChanged` không gọi |
| TC-F03-70 | `create` khi `onChanged` ném lỗi | vẫn `ok`; lỗi chỉ ghi nhật ký |
| TC-F03-71 | `get('p1')` khi cặp có đủ hai dòng chưa xóa | `ok`; `TransferDetail`: `outId = 'o1'`, `inId = 'i1'`, `fromWalletId = 'w_mb'`, `toWalletId = 'w_cash'`, `amount = 1000000` |
| TC-F03-72 | `get('khong_co')` | `TRANSFER_NOT_FOUND`, message "Lần chuyển ví không còn tồn tại." |
| TC-F03-73 | `get('p1')` khi cặp đã xóa mềm | `TRANSFER_NOT_FOUND` |
| TC-F03-74 | `update('p1', { fromWalletId: 'w_mb', toWalletId: 'w_cash', amount: 1500000, occurredOn: '2026-11-13', note: null })` | `ok`; `updateTransferPair` gọi 1 lần với đúng patch và `updatedAt = '2026-11-26T03:00:00.000Z'`; `onChanged`: `action = 'update'`, `before.amount = 1000000`, `before.occurredOn = '2026-11-12'`, `after.amount = 1500000`, `after.occurredOn = '2026-11-13'` |
| TC-F03-75 | `update('khong_co', ...)` | `TRANSFER_NOT_FOUND` |
| TC-F03-76 | `update` cặp `p2` (từ `w_old` đã lưu trữ sang `w_cash`) chỉ đổi số tiền, giữ nguyên hai ví | `ok` |
| TC-F03-77 | `update` cặp `p1` đổi ví đích sang `w_old` | `fields.toWalletId.code = 'WALLET_ARCHIVED'` |
| TC-F03-78 | `update` với hai ví cùng nhau | `TRANSFER_SAME_WALLET` |
| TC-F03-79 | `update` khi `updateTransferPair` trả `false` | `TRANSFER_NOT_FOUND`; `onChanged` không gọi |

### 12.6 `checkSourceBalance` (cùng fixture ở mục 8.3: `w_mb` ban đầu 5.000.000, thu 8.000.000, cặp `p1` chuyển ra 1.000.000)

| TC | Input | Kết quả |
|---|---|---|
| TC-F03-80 | `{ fromWalletId: 'w_mb', amount: 12000000 }` | `{ balanceBefore: 12000000, balanceAfter: 0, negative: false }` |
| TC-F03-81 | `{ fromWalletId: 'w_mb', amount: 12000001 }` | `{ balanceBefore: 12000000, balanceAfter: -1, negative: true }` |
| TC-F03-82 | `{ fromWalletId: 'w_mb', amount: 13000000, excludePairId: 'p1' }` | `{ balanceBefore: 13000000, balanceAfter: 0, negative: false }`; repo `getFlowTotalsByWallet` nhận `'p1'` |
| TC-F03-83 | `{ fromWalletId: 'w_mb', amount: 13000000 }` (không loại cặp) | `{ balanceBefore: 12000000, balanceAfter: -1000000, negative: true }` |
| TC-F03-84 | `{ fromWalletId: 'w_cash', amount: 2000000 }` (`w_cash` = 1.950.000) | `{ balanceBefore: 1950000, balanceAfter: -50000, negative: true }` |
| TC-F03-85 | `{ fromWalletId: 'khong_co', amount: 1 }` | `WALLET_NOT_FOUND` |

### 12.7 `transactions/logic/balanceService.ts` (repo giả, ví `w_cash` 1.000.000, `w_mb` 5.000.000, `w_old` đã lưu trữ ban đầu 200.000 không có giao dịch)

| TC | Tình huống | Kết quả |
|---|---|---|
| TC-F03-86 | `getWalletBalances()` với dòng tiền: `w_cash` (0, chi 50.000, chuyển vào 1.000.000, 0), `w_mb` (thu 8.000.000, 0, 0, chuyển ra 1.000.000) | `items = [w_cash 1.950.000, w_mb 12.000.000]` (đúng thứ tự ví); `total = 13.950.000` |
| TC-F03-87 | `getWalletBalances({ includeArchived: true })` | thêm `w_old` 200.000 với `archived = true`; `total` vẫn 13.950.000 |
| TC-F03-88 | ví không có dòng nào trong `getFlowTotalsByWallet` | số dư bằng `initialBalance` |
| TC-F03-89 | cặp `p1` sửa thành 1.500.000 | `w_cash` 2.450.000, `w_mb` 11.500.000, `total` 13.950.000 |
| TC-F03-90 | cặp `p1` bị xóa mềm | `w_cash` 950.000, `w_mb` 13.000.000, `total` 13.950.000 |
| TC-F03-91 | ví ban đầu 0, chi 100.000 | `balance = -100.000`; `total` có tính số âm |
| TC-F03-92 | `getWalletBalances()` không có ví nào đang dùng (dữ liệu lỗi) | `items = []`, `total = 0` |

## 13. Phi chức năng riêng

| Mã | Yêu cầu | Số đo (dự kiến) |
|---|---|---|
| REQ-F03-NFR-01 | Mở SCR-30 (tổng và danh sách ví) | ≤ 200 ms với 20 ví và 50.000 giao dịch |
| REQ-F03-NFR-02 | Lưu một lần chuyển ví | ≤ 300 ms |
| REQ-F03-NFR-03 | Tính nhất quán chuyển ví | Không bao giờ có lần chuyển chỉ có một dòng (cả hai dòng ghi trong một giao dịch SQLite); không cặp nào có hai dòng cùng `kind` (có chỉ mục duy nhất) |
| REQ-F03-NFR-04 | Bất biến tổng số dư | Tạo, sửa, xóa, hoàn tác chuyển giữa hai ví đang dùng không đổi tổng số dư; có test (TC-F03-89, TC-F03-90) |

## 14. Câu hỏi mở và quyết định mặc định

| Mã | Câu hỏi | Mặc định đang dùng |
|---|---|---|
| OQ-10 | Có cho số dư ban đầu âm (ví tín dụng đang nợ) không? | Không (0 đến 99.999.999.999); số dư hiện tại vẫn âm được nhờ giao dịch (DEC-09). Cần nhóm quyết nếu muốn ví nợ |
| PRP-06 | Có thêm chức năng "điều chỉnh số dư theo số thật" không? | Chưa; dùng sửa số dư ban đầu (DEC-39) |
| DEC-26, 37, 38, 39, 40, 42, 43, 44, 45 | Ví chỉ lưu trữ; cảnh báo số dư âm; một dòng cho mỗi lần chuyển; sửa số dư ban đầu; luôn có một ví; dấu theo ví đang xem; ví mặc định rỗng; số dư nguồn khi sửa; giới hạn chỉ chặn khi thêm | Xem `02-decisions.md` |
