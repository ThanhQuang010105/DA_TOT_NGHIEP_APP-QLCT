# F02 — Danh mục và nhãn (tag)

> Đường dẫn: `docs/specs/features/F02-categories-tags.md` · Pha 2 · Module: `transactions` (danh mục và nhãn thuộc `transactions`, DEC-01).
> Đọc trước: `00-overview.md`, `01-data-model.md` (bảng `categories`, `tags`, `transaction_tags`), `02-decisions.md` (DEC-10, 11, 12, 13, 25, 35, 36, 41), `F01-manual-transaction.md`.

## 1. Mục tiêu và nỗi đau giải quyết

**Thuật ngữ.** Giao diện gọi là **"nhãn"** (trước đây là "thẻ", đổi để người dùng không nhầm với thẻ ngân hàng). Mã nguồn và cơ sở dữ liệu vẫn dùng `tag`.

**Mục tiêu.** Người dùng phân loại mỗi khoản thu/chi vào một hạng mục, gắn thêm nhãn tự do để mô tả mịn hơn, tự thêm hạng mục của riêng mình, và sửa được khi phân loại sai.

**Nỗi đau (định tính, từ khảo sát đối thủ của nhóm):** phân loại sai khó sửa; danh mục cố định không hợp thói quen. Số liệu khảo sát người dùng chưa được cung cấp (PRP-09), nên tệp này không trích số liệu nào.

| Mã | Yêu cầu |
|---|---|
| REQ-F02-01 | Có sẵn 16 hạng mục mặc định (10 chi, 6 thu) ngay lần đầu mở app |
| REQ-F02-02 | Thêm hạng mục riêng; sửa tên, biểu tượng, màu |
| REQ-F02-03 | Lưu trữ và khôi phục hạng mục |
| REQ-F02-04 | Kiểm tra trùng tên khi thêm, sửa và khôi phục |
| REQ-F02-05 | Đổi hạng mục của một giao dịch đã ghi (sửa phân loại sai) bằng ít chạm |
| REQ-F02-06 | Gắn tối đa 5 nhãn vào giao dịch thu/chi; tạo nhãn mới ngay khi gõ |
| REQ-F02-07 | Xem, đổi tên, xóa nhãn; lọc giao dịch theo nhãn (bộ lọc ở F01) |
| REQ-F02-08 | Bảng chọn hạng mục đầy đủ dùng lại ở nhiều chỗ |

## 2. Trong phạm vi / ngoài phạm vi

| Trong phạm vi | Ngoài phạm vi (non-goals) |
|---|---|
| Hạng mục phẳng, hai loại `expense` và `income` (DEC-11) | Hạng mục con, phân cấp |
| Thêm, sửa tên/biểu tượng/màu, lưu trữ, khôi phục | Xóa hạng mục vĩnh viễn; gộp hai hạng mục; sắp xếp lại thủ công |
| Chọn biểu tượng và màu từ danh sách cố định | Tải ảnh làm biểu tượng, chọn màu tùy ý |
| Đổi hạng mục của một giao dịch | Đổi hàng loạt hạng mục của nhiều giao dịch; tự động phân loại bằng quy tắc hay AI (tính năng nâng cao) |
| Nhãn: gắn, tạo khi gõ, gợi ý, đổi tên, xóa | Màu cho nhãn; gộp nhãn; nhãn gắn vào chuyển ví |
| | Kiểm tra hạng mục có đang được ngân sách (F04) hay định kỳ (F06) dùng khi lưu trữ (DEC-35) |

## 3. Dữ liệu liên quan

Bảng `categories`, `tags`, `transaction_tags` (xem DDL ở `01-data-model.md` mục 3). Các quy ước:
- `categories.kind` không đổi sau khi tạo (BR-F02-04). `code` chỉ có ở 16 hạng mục mặc định và không đổi theo tên hiển thị.
- `name` lưu cách viết người dùng nhập đã chuẩn hóa khoảng trắng; `name_key` lưu dạng so sánh (DEC-10).
- `categories.sort_order`: hạng mục mới có `sort_order = (lớn nhất của cùng loại, kể cả đã lưu trữ) + 1`.

### 3.1 Trường của biểu mẫu hạng mục (SCR-21)

| Trường | Kiểu | Bắt buộc | Miền giá trị | Mặc định | Quy tắc kiểm tra | Thông báo lỗi |
|---|---|---|---|---|---|---|
| `name` | chuỗi | Có | 1 đến 30 ký tự sau chuẩn hóa | rỗng | Chuẩn hóa (NFC, cắt đầu cuối, gộp khoảng trắng); không trùng `name_key` với hạng mục chưa lưu trữ khác cùng loại | `CATEGORY_NAME_REQUIRED`: "Vui lòng nhập tên hạng mục." · `CATEGORY_NAME_TOO_LONG`: "Tên hạng mục tối đa 30 ký tự." · `CATEGORY_NAME_TAKEN`: "Đã có hạng mục tên này." |
| `kind` | `'expense' \| 'income'` | Có | hai giá trị | tab đang mở (Chi hoặc Thu) | Chỉ chọn khi thêm; khóa khi sửa | |
| `icon` | khóa biểu tượng | Có | một trong `ICON_KEYS` (27 khóa, mục 3.3) | `ellipsis` | Phải thuộc danh sách | `CATEGORY_ICON_INVALID`: "Biểu tượng không hợp lệ." |
| `color` | `#RRGGBB` | Có | một trong `COLOR_PALETTE` (15 màu, mục 3.3) | màu đầu tiên của bảng màu chưa dùng, nếu hết thì `#616161` | Phải thuộc danh sách (so không phân biệt hoa thường, lưu chữ hoa) | `CATEGORY_COLOR_INVALID`: "Màu không hợp lệ." |
| `id` | `Id` | Có (do `ui` tạo) | | tạo khi mở biểu mẫu thêm | Chống lưu hai lần (như BR-F01-09) | |

### 3.2 Trường của nhãn

| Trường | Kiểu | Bắt buộc | Miền giá trị | Quy tắc | Thông báo lỗi |
|---|---|---|---|---|---|
| `name` (khi gắn hoặc đổi tên) | chuỗi | Có | 1 đến 20 ký tự sau chuẩn hóa | Bỏ dấu `#` ở đầu, cắt đầu cuối, gộp khoảng trắng; cấm `,`, `#` bên trong và ký tự điều khiển (DEC-36) | `TAG_NAME_REQUIRED`: "Tên nhãn không được để trống." · `TAG_NAME_TOO_LONG`: "Tên nhãn tối đa 20 ký tự." · `TAG_NAME_INVALID`: "Tên nhãn không được chứa dấu phẩy hoặc dấu #." · `TAG_NAME_TAKEN`: "Nhãn này đã tồn tại." (chỉ khi đổi tên) |

### 3.3 Hằng số (đặt ở `src/core/palette.ts`)

```ts
export const ICON_KEYS = [
  'utensils','bike','home','receipt','shopping-bag','gamepad','heart-pulse','book','gift','ellipsis',
  'wallet','award','briefcase','users','trending-up',
  'coffee','car','plane','phone','paw-print','shirt','music','baby','graduation-cap','piggy-bank','zap','wifi',
] as const;                                   // 27 khóa; ui ánh xạ khóa → biểu tượng thật (PRP-04)

export const COLOR_PALETTE = [
  '#F57C00','#1976D2','#6D4C41','#0097A7','#C2185B','#7B1FA2','#D32F2F','#303F9F','#E64A19','#616161',
  '#2E7D32','#388E3C','#00796B','#689F38','#0288D1',
] as const;                                   // 15 màu; bao gồm màu của 16 hạng mục mặc định và màu ví (F03)

export const MAX_ACTIVE_CATEGORIES_PER_KIND = 50;   // dự kiến
export const MAX_TAGS_PER_TRANSACTION = 5;          // dự kiến (DEC-13)
export const TAG_SUGGESTION_LIMIT = 8;              // dự kiến
```

### 3.4 Kiểu TypeScript (`src/modules/transactions/types.ts`, phần F02)

```ts
export interface CreateCategoryInput { id: Id; kind: CategoryKind; name: string; icon: string; color: string }
export type UpdateCategoryInput = Pick<CreateCategoryInput, 'name' | 'icon' | 'color'>;
export interface TagWithCount extends Tag { usageCount: number }   // chỉ đếm giao dịch chưa xóa mềm
```

## 4. Quy tắc nghiệp vụ

| Mã | Điều kiện | Hành vi | Ngoại lệ | Ví dụ số |
|---|---|---|---|---|
| BR-F02-01 | Lần đầu mở cơ sở dữ liệu | 16 hạng mục mặc định đã có từ migration 0001 (`is_default = 1`, có `code`). Được đổi tên, biểu tượng, màu như hạng mục thường. Không đổi loại | Không | Đổi tên `Ăn uống` thành `Ăn ngoài` giữ nguyên `code = 'food'` và id `cat_food` |
| BR-F02-02 | Thêm hoặc sửa tên hạng mục | Chuẩn hóa tên (NFC, cắt đầu cuối, gộp khoảng trắng). Phải 1–30 ký tự. Không trùng `name_key` với hạng mục **chưa lưu trữ** cùng loại (trừ chính nó khi sửa) | Cùng tên nhưng khác loại là hợp lệ. Đổi chỉ hoa/thường của chính nó là hợp lệ | Đã có chi `Ăn uống`: thêm chi `ĂN  UỐNG` → `CATEGORY_NAME_TAKEN`; thêm thu `Ăn uống` → hợp lệ; sửa `Ăn uống` thành `ăn uống` → hợp lệ (cùng chính nó) |
| BR-F02-03 | Chọn biểu tượng, màu | Chỉ nhận giá trị trong `ICON_KEYS`, `COLOR_PALETTE` | Không | `icon = 'rocket'` → `CATEGORY_ICON_INVALID`; `color = '#123456'` → `CATEGORY_COLOR_INVALID`; `color = '#f57c00'` → hợp lệ, lưu `#F57C00` |
| BR-F02-04 | Sửa hạng mục | Chỉ đổi `name`, `icon`, `color`; không đổi `kind`, `code`, `is_default`. Không sửa được hạng mục đã lưu trữ | Hạng mục đã lưu trữ: lỗi `CATEGORY_ARCHIVED_READONLY`: "Hãy khôi phục hạng mục trước khi sửa." | Sửa hạng mục đã lưu trữ → lỗi trên |
| BR-F02-05 | Thêm hạng mục | Từ chối khi đã có 50 hạng mục chưa lưu trữ cùng loại (dự kiến). Hạng mục mới: `is_default = 0`, `code = NULL`, `sort_order = max + 1` | Không | Đã có 50 hạng mục chi chưa lưu trữ → `CATEGORY_LIMIT`: "Mỗi loại tối đa 50 hạng mục. Hãy lưu trữ bớt hạng mục không dùng." Đang có `sort_order` lớn nhất của loại chi là 10 → hạng mục mới có `sort_order = 11` |
| BR-F02-06 | Lưu trữ hạng mục | Đặt `archived_at = Clock.now()`; hạng mục biến khỏi danh sách chọn; giao dịch cũ không đổi; ngân sách, định kỳ đang dùng không bị đụng (DEC-35) | Hai hạng mục `other_expense` và `other_income` không được lưu trữ: `CATEGORY_PROTECTED`: "Không thể lưu trữ hạng mục này." Lưu trữ hạng mục đã lưu trữ: thành công, không đổi gì | Lưu trữ `Giải trí` → giao dịch `Giải trí` cũ vẫn hiển thị tên `Giải trí`; trong biểu mẫu thêm không còn chip `Giải trí` |
| BR-F02-07 | Khôi phục hạng mục | Đặt `archived_at = NULL`. Nếu đã có hạng mục chưa lưu trữ cùng loại trùng `name_key` thì từ chối | Không | Lưu trữ `Giải trí`, tạo mới `giải trí`, rồi khôi phục `Giải trí` → `CATEGORY_RESTORE_CONFLICT`: "Đã có hạng mục khác trùng tên. Hãy đổi tên hạng mục đó trước." |
| BR-F02-08 | Chuẩn hóa tên nhãn | Theo bảng 3.2; hai nhãn cùng `name_key` là một nhãn | Không | `"#đi chơi "` → `đi chơi`; `"##  Du   lịch"` → `Du lịch`; `"###"` → rỗng → `TAG_NAME_REQUIRED`; `"a,b"` → `TAG_NAME_INVALID` |
| BR-F02-09 | Gắn nhãn vào giao dịch | Thực hiện qua `tagNames` của F01 (tạo, sửa giao dịch). Ở `ui`, ký tự `,` và phím Enter hoặc nút **Thêm** chốt một nhãn; gõ `a,b` thì thành hai nhãn `a` và `b`. Nhãn chưa có sẽ được tạo cùng lúc với giao dịch. Tối đa 5 nhãn khác nhau. Không gắn nhãn vào chuyển ví | Không | Giao dịch đã có 5 nhãn, thêm nhãn thứ 6 → ui báo `TAG_TOO_MANY`: "Mỗi giao dịch tối đa 5 nhãn." |
| BR-F02-10 | Đổi tên nhãn | Chuẩn hóa và kiểm tra như BR-F02-08. Nếu `name_key` mới trùng nhãn **khác** → `TAG_NAME_TAKEN` (không gộp tự động). Đổi chỉ hoa/thường của chính nó là hợp lệ | Không | Có `đi chơi` và `đi làm`; đổi `đi làm` thành `Đi Chơi` → `TAG_NAME_TAKEN`; đổi `đi chơi` thành `Đi chơi` → hợp lệ, `name = 'Đi chơi'`, `name_key = 'đi chơi'` |
| BR-F02-11 | Xóa nhãn | Xóa dòng `tags`; các liên kết `transaction_tags` bị xóa theo; giao dịch giữ nguyên. Trước khi xóa, ui hỏi xác nhận kèm số giao dịch (chưa xóa mềm) bị gỡ nhãn | Không | Nhãn `đi chơi` gắn ở 3 giao dịch chưa xóa: hộp "Xóa nhãn #đi chơi? Nhãn sẽ bị gỡ khỏi 3 giao dịch." Sau khi xóa: 0 liên kết, số giao dịch không đổi |
| BR-F02-12 | Nhãn không còn giao dịch nào | Vẫn tồn tại, hiện "0 giao dịch" trong SCR-22; không tự xóa | Không | Giao dịch cuối dùng nhãn bị xóa mềm → số đếm của nhãn là 0 |
| BR-F02-13 | Gợi ý nhãn khi gõ | Lọc các nhãn hiện có theo `name_key` chứa chuỗi đã chuẩn hóa; sắp theo `usageCount` giảm dần, hòa thì theo thứ tự tên tiếng Việt (DEC-41); tối đa 8 gợi ý. Chuỗi rỗng trả 8 nhãn dùng nhiều nhất. Bỏ qua nhãn đã chọn cho giao dịch này | Không | Có `đi chơi` (3), `đi làm` (1), `du lịch` (1): gõ `đi` → `đi chơi`, `đi làm` |
| BR-F02-14 | Đổi hạng mục của giao dịch đã ghi (`changeCategory`) | Chỉ đổi `category_id` (và `updated_at`) của giao dịch chi/thu chưa xóa. Hạng mục mới phải cùng loại với giao dịch, chưa lưu trữ. Phát `onChanged` (`update`). Nếu hạng mục không đổi thì trả thành công, không ghi, không phát sự kiện | Dòng chuyển ví: `TRANSFER_HAS_NO_CATEGORY`: "Chuyển ví không có hạng mục." | Giao dịch chi 50.000đ `Ăn uống` đổi sang `Di chuyển`: tổng chi `Ăn uống` kỳ đó giảm 50.000đ, `Di chuyển` tăng 50.000đ |
| BR-F02-15 | Thứ tự hiển thị hạng mục | `sort_order` tăng dần, hòa thì `created_at`, rồi `id`. Chuỗi hạng mục đã lưu trữ hiện ở mục riêng "Đã lưu trữ", cùng thứ tự | Không | Mặc định chi: Ăn uống, Di chuyển, Nhà ở, Hóa đơn & tiện ích, Mua sắm, Giải trí, Sức khỏe, Học tập, Quà tặng & hiếu hỉ, Khác |
| BR-F02-16 | Thứ tự hiển thị nhãn | Theo thứ tự tên tiếng Việt (DEC-41), không dùng thứ tự của SQLite | Không | `['Đi chơi','du lịch','Ăn vặt','Ăn uống']` → `['Ăn uống','Ăn vặt','du lịch','Đi chơi']` |

## 5. Luồng

### 5.1 Luồng chính: thêm hạng mục riêng

| Bước | Người dùng | Hệ thống |
|---|---|---|
| 1 | Cài đặt → "Hạng mục" (SCR-20), tab **Chi** hoặc **Thu** | Hiện danh sách hạng mục chưa lưu trữ theo BR-F02-15 |
| 2 | Bấm **+ Thêm hạng mục** | Mở SCR-21, tạo `id`, điền sẵn `kind` theo tab, `icon = ellipsis`, màu mặc định |
| 3 | Gõ tên "Cà phê", chọn biểu tượng `coffee`, màu | Kiểm tra từng ô khi rời ô |
| 4 | Bấm **Lưu** | Kiểm tra (BR-F02-02, 03, 05); ghi; đóng; hiện "Đã thêm hạng mục"; danh sách có `Cà phê` ở cuối nhóm |

### 5.2 Luồng phụ

| Mã | Tình huống | Các bước chính |
|---|---|---|
| 5.2.a | Sửa hạng mục | SCR-20 chạm một hạng mục → SCR-21 điền sẵn; đổi tên, biểu tượng, màu; **Lưu** |
| 5.2.b | Lưu trữ | SCR-21 bấm **Lưu trữ hạng mục** → hộp "Lưu trữ hạng mục này? Giao dịch cũ vẫn giữ nguyên." → **Lưu trữ** |
| 5.2.c | Khôi phục | SCR-20 mở mục "Đã lưu trữ" → chạm hạng mục → **Khôi phục** |
| 5.2.d | Đổi hạng mục nhanh cho giao dịch | Ở SCR-12 giữ lâu (long-press) một dòng chi/thu → mở SCR-24 chế độ "Đổi hạng mục" → chạm hạng mục mới → đóng, hiện "Đã đổi hạng mục". Tổng 2 chạm (giữ lâu + chạm). Dòng chuyển ví không mở được |
| 5.2.e | "Xem tất cả" từ SCR-10 | Mở SCR-24 chế độ "Chọn" → chạm hạng mục → đóng, ô hạng mục của biểu mẫu cập nhật |
| 5.2.f | Gắn nhãn ở SCR-10/11 | Chạm ô "Nhãn"; gõ chữ; chọn gợi ý hoặc bấm Enter/**Thêm**/gõ dấu phẩy; nhãn thành chip có ×; bấm × bỏ nhãn |
| 5.2.g | Đổi tên nhãn | SCR-22 chạm một nhãn → SCR-23 (bảng trượt): sửa tên → **Lưu** |
| 5.2.h | Xóa nhãn | SCR-23 bấm **Xóa nhãn** → hộp xác nhận kèm số giao dịch → **Xóa** |
| 5.2.i | Lọc giao dịch theo nhãn | SCR-22 chạm biểu tượng bộ lọc của nhãn (hoặc SCR-13 trường Nhãn) → mở SCR-12 với `TransactionFilter { tagId }` |

## 6. Màn hình

Chung: đủ 5 trạng thái (REQ-GLB-08). Mọi lỗi kiểm tra hiện dưới ô, bằng tiếng Việt.

### 6.1 SCR-20 Quản lý hạng mục

Route: `app/settings/categories.tsx`.

| Thành phần | Nội dung |
|---|---|
| Thanh tiêu đề | "Hạng mục" |
| Tab | "Chi" / "Thu" |
| Một dòng hạng mục | Biểu tượng (màu hạng mục), tên, nhãn nhỏ "Mặc định" nếu `is_default`; chạm → SCR-21 |
| Nút | **+ Thêm hạng mục** (cuối danh sách, và nút nổi) |
| Mục "Đã lưu trữ (n)" | Thu gọn mặc định; mở ra hiện các hạng mục đã lưu trữ, chạm → SCR-21 (chế độ chỉ xem + **Khôi phục**) |

| Trạng thái | Hiển thị |
|---|---|
| Trống | Không xảy ra với tab đang có hạng mục mặc định; nếu bảng rỗng (lỗi dữ liệu): "Chưa có hạng mục nào." + **Thêm hạng mục** |
| Đang tải | 6 dòng khung xám |
| Có dữ liệu | Danh sách như trên |
| Lỗi | "Không tải được hạng mục." + **Thử lại** |
| Thành công | Thanh "Đã thêm hạng mục" / "Đã lưu thay đổi" / "Đã lưu trữ hạng mục" / "Đã khôi phục hạng mục" |

### 6.2 SCR-21 Thêm / sửa hạng mục

Route: `app/settings/category/[id].tsx` (`new` khi thêm).

| Thành phần | Nội dung |
|---|---|
| Tên | Ô một dòng, nhãn "Tên hạng mục", bộ đếm `n/30` |
| Loại | Hiển thị "Chi" hoặc "Thu" (không đổi được khi sửa; khi thêm chọn bằng hai tab) |
| Biểu tượng | Lưới 27 biểu tượng, đang chọn nổi bật |
| Màu | Hàng 15 chấm màu, đang chọn có dấu tích |
| Nút | **Lưu**; khi sửa: **Lưu trữ hạng mục** (ẩn với `other_expense`, `other_income`); khi xem hạng mục đã lưu trữ: **Khôi phục** (các ô bị khóa) |

| Trạng thái | Hiển thị |
|---|---|
| Trống | Biểu mẫu thêm với mặc định |
| Đang tải | Khi mở để sửa: khung xám cho tới khi có dữ liệu |
| Có dữ liệu | Biểu mẫu điền sẵn |
| Lỗi | Lỗi ô (bảng 3.1); lỗi ghi: "Không lưu được hạng mục. Vui lòng thử lại."; hạng mục không còn: "Hạng mục không còn tồn tại." và đóng |
| Thành công | Đóng màn hình, thanh thông báo như SCR-20 |

### 6.3 SCR-22 Quản lý nhãn

Route: `app/settings/tags.tsx`.

| Thành phần | Nội dung |
|---|---|
| Thanh tiêu đề | "Nhãn" |
| Một dòng nhãn | `#tên`, "n giao dịch"; chạm → SCR-23; biểu tượng lọc → SCR-12 lọc theo nhãn |
| Ô tìm | Lọc theo tên (cùng quy tắc BR-F02-13) |

| Trạng thái | Hiển thị |
|---|---|
| Trống | "Chưa có nhãn nào. Dùng nhãn để gom các khoản cùng một việc, ví dụ: du lịch Đà Lạt. Gắn nhãn ngay khi ghi giao dịch." |
| Đang tải | 6 dòng khung xám |
| Có dữ liệu | Danh sách theo BR-F02-16 |
| Lỗi | "Không tải được nhãn." + **Thử lại** |
| Thành công | Thanh "Đã đổi tên nhãn" / "Đã xóa nhãn" |

### 6.4 SCR-23 Sửa nhãn (bảng trượt)

| Thành phần | Nội dung |
|---|---|
| Tên | Ô một dòng, nhãn "Tên nhãn", bộ đếm `n/20` |
| Nút | **Lưu**, **Xóa nhãn** (màu đỏ) |

Trạng thái: trống (không có), đang tải (không có, dữ liệu đã có khi mở), có dữ liệu (tên hiện tại), lỗi (lỗi ô theo bảng 3.2; lỗi ghi "Không lưu được nhãn. Vui lòng thử lại."), thành công (đóng bảng, thanh thông báo). Hộp xác nhận xóa: "Xóa nhãn #{tên}? Nhãn sẽ bị gỡ khỏi {n} giao dịch." với **Hủy**, **Xóa**; khi n = 0: "Xóa nhãn #{tên}?".

### 6.5 SCR-24 Bảng chọn hạng mục (bảng trượt, dùng chung)

Hai chế độ: `pick` (trả id cho màn hình gọi) và `change` (áp dụng `changeCategory` cho giao dịch đã chọn). Tham số: `kind`, `selectedId`, `mode`, `transactionId` (chế độ `change`).

| Thành phần | Nội dung |
|---|---|
| Tiêu đề | "Chọn hạng mục" hoặc "Đổi hạng mục" |
| Ô tìm | Lọc theo `name_key` chứa chuỗi đã chuẩn hóa |
| Lưới hạng mục | Chỉ hạng mục chưa lưu trữ cùng loại; đang chọn nổi bật. Chạm để chọn |

Trạng thái: trống ("Không tìm thấy hạng mục"), đang tải (khung xám), có dữ liệu, lỗi ("Không tải được hạng mục." + **Thử lại**; lỗi đổi: "Không đổi được hạng mục. Vui lòng thử lại."), thành công (bảng đóng; chế độ `change` hiện "Đã đổi hạng mục").

### 6.6 SCR-25 Nhập và chọn nhãn (thành phần nhúng trong SCR-10/11)

| Thành phần | Nội dung |
|---|---|
| Chip nhãn đã chọn | Mỗi nhãn một chip `#tên` có ×; tối đa 5 |
| Ô gõ | Nhãn "Nhãn (không bắt buộc)"; chữ mờ trong ô "Ví dụ: du lịch, công tác"; gõ chữ để lọc gợi ý; dấu phẩy, Enter, nút **Thêm** chốt nhãn |
| Danh sách gợi ý | Tối đa 8 (BR-F02-13); chạm để chọn. Dòng cuối "Tạo nhãn #{chuỗi gõ}" khi chuỗi hợp lệ và chưa có nhãn trùng |

Trạng thái: trống (chưa chọn nhãn, hiện gợi ý 8 nhãn dùng nhiều), đang tải (không có nhãn riêng, gợi ý hiện sau khi tải), có dữ liệu, lỗi (lỗi tên nhãn hiện dưới ô gõ; quá 5 nhãn: "Mỗi giao dịch tối đa 5 nhãn."), thành công (nhãn thành chip).

## 7. Hợp đồng `logic`

Tệp gợi ý: `src/modules/transactions/logic/{categoryService.ts, tagService.ts, validateCategory.ts}`; `changeCategory` thuộc `createTransactionService.ts`.

```ts
export interface CategoryServiceDeps {
  repo: CategoryRepo;
  clock: Clock;
}
export function createCategoryService(deps: CategoryServiceDeps): CategoryService;

export interface CategoryService {
  list(kind: CategoryKind, opts?: { includeArchived?: boolean }): Promise<Category[]>;   // theo BR-F02-15
  get(id: Id): Promise<Result<Category>>;
  create(input: CreateCategoryInput): Promise<Result<Category>>;
  update(id: Id, input: UpdateCategoryInput): Promise<Result<Category>>;
  archive(id: Id): Promise<Result<Category>>;
  restore(id: Id): Promise<Result<Category>>;
}

export interface TagServiceDeps { repo: TagRepo; }
export function createTagService(deps: TagServiceDeps): TagService;

export interface TagService {
  list(): Promise<TagWithCount[]>;                                         // theo BR-F02-16
  search(query: string, excludeNames?: string[]): Promise<TagWithCount[]>; // BR-F02-13, tối đa 8
  rename(id: Id, newName: string): Promise<Result<Tag>>;
  remove(id: Id): Promise<Result<{ detachedFrom: number }>>;               // detachedFrom: số giao dịch chưa xóa mềm bị gỡ
}
```

`create` nhận `id` từ `ui` (chống lưu hai lần: gặp khóa chính trùng thì trả thành công với bản ghi đã có).

| Hàm | Lỗi có thể xảy ra (`error.code`) |
|---|---|
| `CategoryService.get` | `CATEGORY_NOT_FOUND` ("Hạng mục không còn tồn tại.") |
| `create` | `VALIDATION_FAILED` với `fields`: `name` (`CATEGORY_NAME_REQUIRED`, `CATEGORY_NAME_TOO_LONG`, `CATEGORY_NAME_TAKEN`), `icon` (`CATEGORY_ICON_INVALID`), `color` (`CATEGORY_COLOR_INVALID`); hoặc `CATEGORY_LIMIT` |
| `update` | `VALIDATION_FAILED` (như trên, trừ `CATEGORY_LIMIT`), `CATEGORY_NOT_FOUND`, `CATEGORY_ARCHIVED_READONLY` |
| `archive` | `CATEGORY_NOT_FOUND`, `CATEGORY_PROTECTED` |
| `restore` | `CATEGORY_NOT_FOUND`, `CATEGORY_RESTORE_CONFLICT` |
| `TagService.rename` | `TAG_NOT_FOUND` ("Nhãn không còn tồn tại."), một trong `TAG_NAME_REQUIRED`, `TAG_NAME_TOO_LONG`, `TAG_NAME_INVALID`, `TAG_NAME_TAKEN` |
| `TagService.remove` | `TAG_NOT_FOUND` |
| `TransactionService.changeCategory` | `TRANSACTION_NOT_FOUND`, `TRANSFER_HAS_NO_CATEGORY`, `CATEGORY_NOT_FOUND`, `CATEGORY_KIND_MISMATCH`, `CATEGORY_ARCHIVED` |

Hàm thuần ở `core/text.ts` và `core/palette.ts`:

```ts
export function normalizeDisplayName(s: string): string;          // NFC, cắt đầu cuối, gộp khoảng trắng liên tiếp
export function normalizeNameKey(s: string): string;              // normalizeDisplayName rồi toLowerCase()
export function normalizeTagName(s: string): string;              // NFC, cắt, bỏ '#' ở đầu, cắt lại, gộp khoảng trắng
export function validateTagName(s: string): 'TAG_NAME_REQUIRED' | 'TAG_NAME_TOO_LONG' | 'TAG_NAME_INVALID' | null;
export function compareNamesVi(a: string, b: string): number;     // a.localeCompare(b, 'vi'); nếu không có Intl thì so sánh name_key (DEC-41)
export function validateCategoryName(s: string): 'CATEGORY_NAME_REQUIRED' | 'CATEGORY_NAME_TOO_LONG' | null;
export function isValidIconKey(s: string): boolean;
export function normalizeColor(s: string): string | null;         // trả chữ hoa nếu thuộc COLOR_PALETTE, nếu không null
```

## 8. Hợp đồng `data`

Tệp gợi ý: `src/modules/transactions/data/{categoryRepo.ts, tagRepo.ts}`.

```ts
export interface CategoryRepo {
  list(kind: CategoryKind, includeArchived: boolean): Promise<Category[]>;   // ORDER BY sort_order, created_at, id
  findById(id: Id): Promise<Category | null>;
  findActiveByNameKey(kind: CategoryKind, nameKey: string): Promise<Category | null>;
  countActive(kind: CategoryKind): Promise<number>;
  maxSortOrder(kind: CategoryKind): Promise<number>;                         // 0 nếu chưa có
  firstActive(kind: CategoryKind): Promise<Category | null>;                 // cho mặc định ở F01
  insert(row: Category): Promise<'created' | 'duplicate'>;                   // duplicate khi trùng khóa chính
  update(id: Id, patch: { name: string; nameKey: string; icon: string; color: string }, updatedAt: IsoTimestamp): Promise<boolean>;
  setArchived(id: Id, archivedAt: IsoTimestamp | null, updatedAt: IsoTimestamp): Promise<boolean>;
}
export interface TagRepo {
  listWithCount(): Promise<TagWithCount[]>;
  searchWithCount(nameKeyContains: string): Promise<TagWithCount[]>;         // trả mọi nhãn khớp; logic sắp xếp và cắt 8
  findById(id: Id): Promise<Tag | null>;
  findByNameKey(nameKey: string): Promise<Tag | null>;
  rename(id: Id, name: string, nameKey: string): Promise<boolean>;
  countActiveUsage(id: Id): Promise<number>;
  remove(id: Id): Promise<boolean>;                                          // xóa cứng; liên kết xóa theo (ON DELETE CASCADE)
}
```

Truy vấn chính (đã chạy thử trong SQLite):

| Phương thức | SQL |
|---|---|
| `list` | `SELECT * FROM categories WHERE kind = :kind AND (:include_archived = 1 OR archived_at IS NULL) ORDER BY sort_order, created_at, id` |
| `findActiveByNameKey` | `SELECT * FROM categories WHERE kind = :kind AND name_key = :name_key AND archived_at IS NULL` |
| `countActive` | `SELECT COUNT(*) FROM categories WHERE kind = :kind AND archived_at IS NULL` |
| `maxSortOrder` | `SELECT COALESCE(MAX(sort_order), 0) FROM categories WHERE kind = :kind` (kể cả đã lưu trữ) |
| `firstActive` | như `list` với `archived_at IS NULL` và `LIMIT 1` |
| `setArchived` | `UPDATE categories SET archived_at = :at, updated_at = :now WHERE id = :id`. Khôi phục trùng `name_key` bị chỉ mục `ux_categories_kind_name` chặn (lỗi `UNIQUE`); `data` đổi thành lỗi miền `CATEGORY_RESTORE_CONFLICT` |

Nhãn (`usage_count` chỉ đếm giao dịch chưa xóa mềm):

```sql
-- listWithCount (logic sắp xếp lại theo compareNamesVi, không dựa vào thứ tự SQL)
SELECT g.id, g.name, g.name_key, g.created_at, COUNT(t.id) AS usage_count
FROM tags g
LEFT JOIN transaction_tags tt ON tt.tag_id = g.id
LEFT JOIN transactions t ON t.id = tt.transaction_id AND t.deleted_at IS NULL
GROUP BY g.id;

-- searchWithCount: thêm điều kiện (query đã chuẩn hóa; ký tự % _ \ phải được thoát)
--   WHERE g.name_key LIKE :pattern ESCAPE '\'      với :pattern = '%' || thoát(query) || '%'

-- countActiveUsage
SELECT COUNT(*) FROM transaction_tags tt
JOIN transactions t ON t.id = tt.transaction_id AND t.deleted_at IS NULL
WHERE tt.tag_id = :id;
```

Bảng kiểm tra truy vấn (dữ liệu mẫu: nhãn `đi chơi` gắn ở 4 giao dịch trong đó 1 đã xóa mềm; `đi làm` ở 1; `du lịch` ở 1; `ăn_vặt` và `100%` không gắn):

| Truy vấn | Kết quả |
|---|---|
| `listWithCount` | `đi chơi` = 3, `đi làm` = 1, `du lịch` = 1, `ăn_vặt` = 0, `100%` = 0 |
| `searchWithCount('đi')` | `đi chơi` (3), `đi làm` (1) |
| `searchWithCount('100%')` | `100%` (0): `%` được thoát nên không khớp mọi thứ |
| `searchWithCount('ăn_')` | `ăn_vặt` (0): `_` được thoát |
| `countActiveUsage('đi chơi')` | 3 |
| `remove('đi chơi')` | 0 liên kết còn lại; số giao dịch không đổi |

## 9. Trường hợp biên và xử lý lỗi

| Tình huống | Hành vi |
|---|---|
| Hai hạng mục tên chỉ khác hoa/thường hoặc dấu cách thừa | Coi là trùng (`name_key`) |
| Tên có dấu ở dạng NFD (máy gõ tách dấu) | Chuẩn hóa NFC trước khi so và lưu; "Ă" gõ hai cách là cùng một tên |
| Lưu trữ hạng mục đang có ngân sách hoặc định kỳ | Cho phép (DEC-35). F04 và F06 tự xử lý hạng mục đã lưu trữ |
| Lưu trữ hạng mục đang chọn sẵn trong biểu mẫu thêm đang mở | Lúc lưu: `CATEGORY_ARCHIVED` (F01); người dùng chọn lại |
| Đổi hạng mục sang hạng mục đã lưu trữ | `CATEGORY_ARCHIVED` |
| Khôi phục hạng mục khi đã đủ 50 hạng mục chưa lưu trữ | Cho phép khôi phục (giới hạn chỉ chặn khi thêm mới). Có thể vượt 50; thêm mới tiếp theo bị chặn |
| Bấm **Lưu** hạng mục hai lần | Một hạng mục (khóa chính trùng thì coi là đã lưu) |
| Gõ nhãn `#` đơn lẻ | `TAG_NAME_REQUIRED` |
| Gõ nhãn dài 21 ký tự | `TAG_NAME_TOO_LONG` |
| Nhãn có chữ in hoa khác nhau, ví dụ `Du lịch` và `du lịch` | Là một nhãn; giữ cách viết của lần tạo đầu |
| Xóa nhãn đang gắn vào giao dịch đã xóa mềm | Liên kết bị xóa; hoàn tác giao dịch về sau sẽ không còn nhãn đó. Chấp nhận |
| Đổi tên hạng mục mặc định `Khác` | Cho phép; vẫn không lưu trữ được (bảo vệ theo `code`) |
| Danh sách gợi ý khi chưa có nhãn nào | Không hiện gợi ý; chỉ có dòng "Tạo nhãn #…" khi đang gõ |
| `localeCompare('vi')` không có trên thiết bị | Sắp theo `name_key` (thứ tự mã Unicode); thứ tự có thể lệch chuẩn tiếng Việt nhưng ổn định. Ghi nhận ở OQ-08 |

## 10. Phụ thuộc module và kiểm tra vòng

| Phụ thuộc | Cách dùng | Luật kiến trúc |
|---|---|---|
| `@/core` | chuẩn hóa chữ, `palette`, `Result`, `Clock`, `IdGenerator` | Luật 3, 4, 5 |
| `@/infra` | chỉ `data` | Luật 5 |
| `@/shared` | chỉ `ui` | Luật 3 |
| Module khác | **Không** phụ thuộc module nào | |

F02 cùng module `transactions` với F01, nên không có import chéo module. Màn hình lưu trữ hạng mục không kiểm tra ngân sách hay định kỳ vì `transactions` không được import `budgets` hay `recurring` (luật 7), xem DEC-35.

## 11. Tiêu chí chấp nhận

| Mã | Tiêu chí (Given / When / Then) |
|---|---|
| AC-F02-01 | **Given** cơ sở dữ liệu mới, **when** mở SCR-20 tab Chi, **then** thấy đúng 10 hạng mục theo thứ tự của BR-F02-15; tab Thu thấy 6 hạng mục |
| AC-F02-02 | **Given** SCR-21 thêm chi, **when** nhập `Cà phê`, chọn biểu tượng `coffee`, bấm **Lưu**, **then** hạng mục xuất hiện ở cuối danh sách chi và có thể chọn khi ghi giao dịch chi |
| AC-F02-03 | **Given** đã có chi `Ăn uống`, **when** thêm chi `ĂN  UỐNG`, **then** hiện "Đã có hạng mục tên này." và không lưu |
| AC-F02-04 | **Given** đã có chi `Ăn uống`, **when** thêm thu `Ăn uống`, **then** lưu thành công |
| AC-F02-05 | **Given** tên trống, **when** bấm **Lưu**, **then** hiện "Vui lòng nhập tên hạng mục." |
| AC-F02-06 | **Given** tên dài 31 ký tự, **when** bấm **Lưu**, **then** hiện "Tên hạng mục tối đa 30 ký tự." |
| AC-F02-07 | **Given** hạng mục `Giải trí`, **when** lưu trữ, **then** không còn chip `Giải trí` trong SCR-10 nhưng giao dịch `Giải trí` cũ vẫn hiện tên `Giải trí` |
| AC-F02-08 | **Given** hạng mục `Khác` (chi), **when** mở SCR-21, **then** không có nút **Lưu trữ hạng mục** |
| AC-F02-09 | **Given** `Giải trí` đã lưu trữ và đã có hạng mục `giải trí` mới, **when** khôi phục `Giải trí`, **then** hiện "Đã có hạng mục khác trùng tên. Hãy đổi tên hạng mục đó trước." |
| AC-F02-10 | **Given** giao dịch chi 50.000đ `Ăn uống`, **when** giữ lâu dòng đó ở SCR-12 và chạm `Di chuyển`, **then** đúng 2 chạm, giao dịch hiện `Di chuyển`, số tiền và ngày không đổi |
| AC-F02-11 | **Given** một dòng chuyển ví, **when** giữ lâu, **then** không mở bảng đổi hạng mục |
| AC-F02-12 | **Given** SCR-10, **when** gõ `đi chơi,du lịch` trong ô nhãn, **then** hiện hai chip `#đi chơi` và `#du lịch` |
| AC-F02-13 | **Given** đã chọn 5 nhãn, **when** thêm nhãn thứ 6, **then** hiện "Mỗi giao dịch tối đa 5 nhãn." và không thêm |
| AC-F02-14 | **Given** nhãn `đi chơi` gắn ở 3 giao dịch, **when** xóa nhãn, **then** hộp xác nhận ghi "gỡ khỏi 3 giao dịch"; sau khi xóa, 3 giao dịch vẫn còn nhưng không có nhãn đó |
| AC-F02-15 | **Given** nhãn `đi chơi` và `đi làm`, **when** đổi tên `đi làm` thành `Đi Chơi`, **then** hiện "Nhãn này đã tồn tại." |
| AC-F02-16 | **Given** có nhãn `đi chơi` (3 giao dịch), `đi làm` (1), `du lịch` (1), **when** gõ `đi` ở ô nhãn, **then** gợi ý theo thứ tự `đi chơi`, `đi làm` |
| AC-F02-17 | **Given** SCR-22, **when** xem danh sách, **then** nhãn sắp theo thứ tự tiếng Việt và mỗi nhãn có số giao dịch chưa xóa |
| AC-F02-18 | **Given** chế độ máy bay, **when** thêm, sửa, lưu trữ hạng mục và quản lý nhãn, **then** mọi thao tác thành công |

## 12. Test case cho `core` và `logic`

Các giá trị chuẩn hóa dưới đây đã được kiểm bằng một bản cài đặt tham chiếu viết nhanh bằng JavaScript (Node 22).

### 12.1 `core/text.ts`

| TC | Hàm | Input | Kết quả |
|---|---|---|---|
| TC-F02-01 | `normalizeDisplayName` | `"  Ăn   uống  "` | `"Ăn uống"` |
| TC-F02-02 | `normalizeNameKey` | `"  Ăn   Uống "` | `"ăn uống"` |
| TC-F02-03 | `normalizeNameKey` | `"ĐI CHƠI"` | `"đi chơi"` |
| TC-F02-04 | `normalizeNameKey` | `"Ăn uống"` (dạng NFD của `Ăn uống`) | bằng `normalizeNameKey("Ăn uống")` |
| TC-F02-05 | `normalizeTagName` | `"#đi chơi "` | `"đi chơi"` |
| TC-F02-06 | `normalizeTagName` | `"##  Du   lịch"` | `"Du lịch"` |
| TC-F02-07 | `normalizeTagName` | `"###"` | `""` |
| TC-F02-08 | `validateTagName` | `"#"` | `'TAG_NAME_REQUIRED'` |
| TC-F02-09 | `validateTagName` | 21 chữ `a` | `'TAG_NAME_TOO_LONG'` |
| TC-F02-10 | `validateTagName` | `"a,b"` | `'TAG_NAME_INVALID'` |
| TC-F02-11 | `validateTagName` | `"a#b"` | `'TAG_NAME_INVALID'` |
| TC-F02-12 | `validateTagName` | 20 chữ `a` | `null` |
| TC-F02-13 | `validateCategoryName` | `""` | `'CATEGORY_NAME_REQUIRED'` |
| TC-F02-14 | `validateCategoryName` | `"   "` | `'CATEGORY_NAME_REQUIRED'` |
| TC-F02-15 | `validateCategoryName` | 30 chữ `a` | `null` |
| TC-F02-16 | `validateCategoryName` | 31 chữ `a` | `'CATEGORY_NAME_TOO_LONG'` |
| TC-F02-17 | sắp xếp bằng `compareNamesVi` | `['Đi chơi','du lịch','Ăn vặt','Ăn uống']` | `['Ăn uống','Ăn vặt','du lịch','Đi chơi']` |

### 12.2 `core/palette.ts`

| TC | Hàm | Input | Kết quả |
|---|---|---|---|
| TC-F02-18 | `isValidIconKey` | `'coffee'` | `true` |
| TC-F02-19 | `isValidIconKey` | `'rocket'` | `false` |
| TC-F02-20 | `normalizeColor` | `'#f57c00'` | `'#F57C00'` |
| TC-F02-21 | `normalizeColor` | `'#123456'` | `null` |
| TC-F02-22 | `ICON_KEYS.length`, `COLOR_PALETTE.length` | | `27`, `15` |
| TC-F02-23 | mọi `icon` và `color` của 16 hạng mục mặc định trong `01-data-model.md` mục 4.1 | | đều thuộc `ICON_KEYS` và `COLOR_PALETTE` (màu so không phân biệt hoa thường) |

### 12.3 `logic/categoryService.ts` (repo giả; đồng hồ cố định `2026-11-26T03:00:00.000Z`)

Dữ liệu cơ sở: chi chưa lưu trữ: `cat_food` (`Ăn uống`, `sort_order` 1) … `cat_other_expense` (`Khác`, `sort_order` 10); thu: `cat_salary` (`Lương`).

| TC | Hành động | Kết quả kỳ vọng |
|---|---|---|
| TC-F02-24 | `create` `{kind:'expense', name:'  Cà   phê ', icon:'coffee', color:'#f57c00'}` | `ok`; dòng: `name='Cà phê'`, `name_key='cà phê'`, `color='#F57C00'`, `is_default=false`, `code=null`, `sort_order=11`, `archived_at=null`, `created_at=updated_at='2026-11-26T03:00:00.000Z'` |
| TC-F02-25 | `create` chi `name:'ĂN  UỐNG'` | `VALIDATION_FAILED`, `fields.name.code='CATEGORY_NAME_TAKEN'`, `message='Đã có hạng mục tên này.'`; repo `insert` không gọi |
| TC-F02-26 | `create` thu `name:'Ăn uống'` | `ok` |
| TC-F02-27 | `create` với `name=''` | `fields.name.code='CATEGORY_NAME_REQUIRED'` |
| TC-F02-28 | `create` với `icon='rocket'`, `color='#123456'` | `fields.icon.code='CATEGORY_ICON_INVALID'` và `fields.color.code='CATEGORY_COLOR_INVALID'` cùng lúc |
| TC-F02-29 | `create` khi `countActive('expense') = 50` | `error.code='CATEGORY_LIMIT'`, message "Mỗi loại tối đa 50 hạng mục. Hãy lưu trữ bớt hạng mục không dùng." |
| TC-F02-30 | `create` khi repo `insert` trả `'duplicate'` | `ok` với bản đã có |
| TC-F02-31 | `update('cat_food', {name:'ăn uống', ...})` | `ok` (trùng chỉ với chính nó) |
| TC-F02-32 | `update('cat_food', {name:'Di chuyển', ...})` | `fields.name.code='CATEGORY_NAME_TAKEN'` |
| TC-F02-33 | `update` hạng mục đã lưu trữ | `CATEGORY_ARCHIVED_READONLY` |
| TC-F02-34 | `update` id không có | `CATEGORY_NOT_FOUND` |
| TC-F02-35 | `archive('cat_entertainment')` | `ok`, `archived_at='2026-11-26T03:00:00.000Z'` |
| TC-F02-36 | `archive('cat_other_expense')` | `CATEGORY_PROTECTED`; `archive('cat_other_income')` cũng vậy |
| TC-F02-37 | `archive` hạng mục đã lưu trữ | `ok`, `archived_at` giữ nguyên giá trị cũ |
| TC-F02-38 | `restore` khi có hạng mục chưa lưu trữ trùng `name_key` | `CATEGORY_RESTORE_CONFLICT` |
| TC-F02-39 | `restore` bình thường | `ok`, `archived_at=null` |
| TC-F02-40 | `list('expense')` | 10 hạng mục theo `sort_order`, không có hạng mục đã lưu trữ; với `includeArchived: true` thì có thêm hạng mục đã lưu trữ |

### 12.4 `logic/tagService.ts` (repo giả)

Dữ liệu: `đi chơi` (3), `đi làm` (1), `du lịch` (1).

| TC | Hành động | Kết quả kỳ vọng |
|---|---|---|
| TC-F02-41 | `list()` | `['du lịch','đi chơi','đi làm']` theo thứ tự tiếng Việt (không theo thứ tự SQL) |
| TC-F02-42 | `search('đi')` | `[đi chơi (3), đi làm (1)]` |
| TC-F02-43 | `search('')` | tối đa 8 nhãn; thứ tự `đi chơi` (3), rồi `du lịch` (1) và `đi làm` (1) theo thứ tự tiếng Việt |
| TC-F02-44 | `search('đi', ['đi chơi'])` | `[đi làm (1)]` |
| TC-F02-45 | `search('  ĐI ')` | như `search('đi')` (chuẩn hóa trước) |
| TC-F02-46 | `rename(id của 'đi làm', 'Đi Chơi')` | `error.code='TAG_NAME_TAKEN'` |
| TC-F02-47 | `rename(id của 'đi chơi', 'Đi chơi')` | `ok`, `name='Đi chơi'`, `name_key='đi chơi'` |
| TC-F02-48 | `rename(id, '#  ')` | `TAG_NAME_REQUIRED` |
| TC-F02-49 | `rename` id không có | `TAG_NOT_FOUND` |
| TC-F02-50 | `remove(id của 'đi chơi')` | `ok`, `detachedFrom = 3`; repo `remove` gọi 1 lần |
| TC-F02-51 | `remove` id không có | `TAG_NOT_FOUND` |

### 12.5 `logic/createTransactionService.ts`: `changeCategory` (repo giả)

Giao dịch `t1`: chi, `cat_food`, 50.000đ, 2026-11-25. Dòng `o1`: `transfer_out`.

| TC | Hành động | Kết quả kỳ vọng |
|---|---|---|
| TC-F02-52 | `changeCategory('t1', 'cat_transport')` | `ok`; repo `update` chỉ đổi `category_id` và `updated_at='2026-11-26T03:00:00.000Z'`; `onChanged`: `action='update'`, `before.categoryId='cat_food'`, `after.categoryId='cat_transport'` |
| TC-F02-53 | `changeCategory('t1', 'cat_food')` (không đổi) | `ok`; repo không ghi; `onChanged` không gọi |
| TC-F02-54 | `changeCategory('o1', 'cat_food')` | `TRANSFER_HAS_NO_CATEGORY` |
| TC-F02-55 | `changeCategory('t1', 'cat_salary')` | `CATEGORY_KIND_MISMATCH` |
| TC-F02-56 | `changeCategory('t1', id đã lưu trữ)` | `CATEGORY_ARCHIVED` |
| TC-F02-57 | `changeCategory('t1', 'khong_co')` | `CATEGORY_NOT_FOUND` |
| TC-F02-58 | `changeCategory('khong_co', 'cat_food')` | `TRANSACTION_NOT_FOUND` |

## 13. Phi chức năng riêng

| Mã | Yêu cầu | Số đo (dự kiến) |
|---|---|---|
| REQ-F02-NFR-01 | Mở SCR-24 (bảng chọn hạng mục) | ≤ 150 ms |
| REQ-F02-NFR-02 | Gợi ý nhãn khi gõ | ≤ 100 ms sau mỗi ký tự với 200 nhãn |
| REQ-F02-NFR-03 | Đổi hạng mục từ giữ lâu đến thấy kết quả | ≤ 300 ms |
| REQ-F02-NFR-04 | Tính nhất quán | Không bao giờ có hai hạng mục chưa lưu trữ cùng loại trùng `name_key` (có chỉ mục duy nhất ở DB) |

## 14. Câu hỏi mở và quyết định mặc định

| Mã | Câu hỏi | Mặc định đang dùng |
|---|---|---|
| OQ-08 | `localeCompare(..., 'vi')` có chạy đúng trên thiết bị Android thật (Hermes) không? | Dùng; nếu không có thì rơi về so `name_key`. [Cần kiểm chứng trên máy thật] |
| OQ-09 | Có cho gộp hai hạng mục (chuyển mọi giao dịch từ A sang B rồi lưu trữ A) không? | Không ở đợt này; dùng đổi hạng mục từng giao dịch (BR-F02-14) |
| DEC-35, 36, 41 | Lưu trữ không đụng ngân sách/định kỳ; luật tên nhãn; sắp xếp tiếng Việt | Xem `02-decisions.md` |
