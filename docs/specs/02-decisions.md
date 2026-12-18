# 02-decisions.md — Nhật ký quyết định, đề xuất cần duyệt, phản biện đầu vào

> Đường dẫn: `docs/specs/02-decisions.md` · Pha 1.
> Mọi chỗ mơ hồ ở các tệp khác đã được chốt ở đây bằng một mã `DEC-nn`. Nếu muốn đổi, sửa ở đây trước, rồi sửa các tệp tham chiếu mã đó.
> Cột "Chuyên gia" cho biết vai trò nào đề xuất hoặc phản biện (xem mục 5 về chỗ bất đồng).

## 1. Nhật ký quyết định

### 1.1 Kiến trúc và quy ước chung

| Mã | Quyết định | Lý do | Cách đổi nếu sai | Chuyên gia |
|---|---|---|---|---|
| DEC-01 | Bám tài liệu kiến trúc của nhóm (cây thư mục `app/`, `src/{core,shared,infra,config,modules}`, 8 luật phụ thuộc). Phần tài liệu đó im lặng được chốt như sau: (a) chiều phụ thuộc module `transactions → wallets`, `budgets/recurring/reports → transactions`, `goals` độc lập; (b) danh mục và thẻ thuộc `transactions`; (c) interface repository đặt ở `types.ts` của module; (d) `logic` nhận phụ thuộc qua tham số (hàm tạo dịch vụ), `data` nhận kết nối cơ sở dữ liệu; (e) màn hình cần dữ liệu của cả hai module `wallets` và `transactions` nằm ở `app/`; (f) sự kiện thay đổi giao dịch đi qua hàm `onChanged` trong `deps`; (g) chỗ ghép phụ thuộc xem PRP-10 | Luật 7 cấm vòng giữa các module. Số dư ví cần cả `wallets` (số dư đầu) lẫn `transactions` (dòng tiền); chọn cho `transactions` phụ thuộc `wallets` để `wallets` ở đáy và không biết giao dịch. Luật 3 cho phép `ui` import module khác nên nếu để `wallets → transactions` thì `ui` của `transactions` không được import `wallets` (vòng), rất bất tiện | Đảo chiều `wallets → transactions`: phải bỏ phụ thuộc ngược (cần cổng kiểm tra ví) và chuyển số dư về `wallets`. Số bảng và cột không đổi | Solution Architect |
| DEC-02 | Chưa có tên app. Tài liệu gọi là "ứng dụng"; nơi cần tên (tiêu đề màn hình, thông báo) dùng hằng `APP_NAME` ở `core`, giá trị tạm `"<TÊN_APP>"` | Đầu vào để trống | Đặt giá trị thật cho `APP_NAME` | Technical Writer |
| DEC-03 | Không có bảng `users` và không có đăng nhập trong SQLite. Một máy, một người dùng | Dữ liệu cá nhân chỉ nằm trên máy; Supabase Auth chỉ dùng cho phần chuyến đi (ngoài phạm vi) | Thêm bảng `users` bằng migration mới và cột `user_id` cho các bảng gốc. Tốn công sửa; cân nhắc kỹ nếu sau này cần nhiều hồ sơ trên một máy | Solution Architect, Security |
| DEC-04 | Tiền là `INTEGER` đồng. Cột `amount` luôn dương, hướng do `kind`. Giới hạn 1 đến 99.999.999.999 (dưới 100 tỷ) | Quy ước đã chốt; tránh lỗi dấu; số lớn nhất vẫn nhỏ hơn giới hạn số nguyên an toàn của JavaScript, và đủ cho người dùng cá nhân | Tăng giới hạn bằng cách đổi `CHECK` (tạo lại bảng, mục 8 của `01-data-model.md`) | Database Architect, Domain Expert |
| DEC-05 | Ngày nghiệp vụ `YYYY-MM-DD` theo lịch địa phương UTC+7; mốc hệ thống UTC có mili giây. "Hôm nay" lấy từ `Clock.today()`. Tính ngày bằng `Date.UTC` trong hàm thuần ở `core` | Chuỗi ngày cố định độ dài so sánh được bằng so sánh chuỗi; tránh lỗi múi giờ khi máy đặt sai múi giờ | Đổi múi giờ: sửa một chỗ cài đặt `Clock.today()` ở `infra` | Mobile Lead, QA |
| DEC-06 | `kind` có 4 giá trị: `expense`, `income`, `transfer_out`, `transfer_in`. Chuyển ví là hai dòng cùng `transfer_pair_id`. Trong tài liệu nâng cao, `type = 'transfer'` tương ứng hai giá trị `transfer_*` | Khớp quy ước đã chốt (`transfer_out`, `transfer_in`) và tài liệu nâng cao dùng `transfer_pair_id` | Không nên đổi sau khi có dữ liệu | Database Architect |
| DEC-07 | Tài liệu kiến trúc ghi "giao dịch chỉ thêm mới (append-only), xóa là xóa mềm". Câu này được hiểu là: **không bao giờ xóa cứng**; sửa giao dịch là `UPDATE` tại chỗ kèm `updated_at`, không giữ lịch sử các lần sửa. Trigger chặn `DELETE`. (Nếu hiểu chặt là "không bao giờ `UPDATE`" thì không làm được F01 "sửa") | F01 yêu cầu sửa; lưu lịch sử sửa là tính năng mới | Nếu nhóm muốn append-only đúng nghĩa: sửa = xóa mềm dòng cũ rồi thêm dòng mới (cột `replaces_id` bằng migration mới); ảnh hưởng F01 (sửa), F03 (sửa chuyển ví), hoàn tác, và id giao dịch đổi sau mỗi lần sửa. Hoặc thêm bảng `transaction_revisions` ghi bản cũ trước mỗi `UPDATE` | PM, Database Architect |
| DEC-08 | Xóa mềm đặt `deleted_at`. Xóa hay sửa một dòng chuyển ví thì áp dụng cho cả hai dòng của cặp trong cùng một giao dịch SQLite. Hoàn tác xóa đặt `deleted_at = NULL` | Giữ cặp luôn nhất quán; số dư không bao giờ lệch một nửa | Không cần đổi | Business Analyst |
| DEC-09 | Số dư ví không lưu thành cột, luôn tính từ `initial_balance` và giao dịch chưa xóa. Số dư được phép âm, hiển thị màu đỏ kèm dòng "Số dư theo sổ ghi chép, có thể khác số dư thật" | Người dùng hay quên ghi, nên số dư app có thể âm hoặc lệch; từ chối ghi giao dịch khi âm sẽ làm mất dữ liệu | Muốn chặn âm: thêm kiểm tra ở `logic` (không đổi DB) | Domain Expert |
| DEC-10 | Dùng cột `name_key` (chuẩn hóa: Unicode NFC, bỏ khoảng trắng đầu/cuối, gộp khoảng trắng liên tiếp, hạ chữ hoa bằng `toLowerCase()` mặc định của JavaScript, không dùng `Intl`) để so trùng tên ví, hạng mục, thẻ | `lower()` của SQLite chỉ hạ chữ ASCII, không xử lý "Ă", "Đ", "Ô"... nên "Ăn uống" và "ăn uống" sẽ bị coi là khác nhau | Đổi quy tắc chuẩn hóa: một hàm `normalizeNameKey` ở `core`, cần cập nhật lại `name_key` cũ bằng migration | Database Architect |
| DEC-11 | Danh mục phẳng (không phân cấp), hai loại `expense`/`income`. Giao dịch cũ vẫn giữ hạng mục đã lưu trữ | Đủ cho đồ án; cây danh mục làm phức tạp báo cáo và ngân sách | Thêm cột `parent_id` NULL bằng migration mới | PM |
| DEC-12 | Dòng chuyển ví không có hạng mục (`category_id` NULL), có thể có ghi chú | Chuyển ví không phải thu hay chi | Không cần đổi | Domain Expert |
| DEC-13 | Mỗi giao dịch tối đa 5 thẻ; tên thẻ 1–20 ký tự (dự kiến). Tên thẻ lưu không có dấu `#`; hiển thị thêm `#` | Giới hạn để giao diện gọn | Sửa hằng số ở `core` | UX |
| DEC-14 | Ngân sách là hạn mức **thường trực**: một dòng cho mỗi cặp (hạng mục chi, loại kỳ), áp dụng cho mọi kỳ liên tiếp, không có dòng riêng từng tháng. Loại kỳ: `week` hoặc `month`. Không có ngân sách tổng toàn bộ chi tiêu. Mức cảnh báo: "đạt 80%" khi `chi × 100 ≥ hạn_mức × 80` và chi ≤ hạn mức; "vượt 100%" khi chi > hạn mức. Hai ngưỡng là hằng số ở `core` (dự kiến, không cho người dùng chỉnh ở đợt này) | Kế hoạch ghi "hạn mức theo hạng mục và kỳ". So sánh bằng phép nhân số nguyên, tránh sai số thập phân | Muốn ngân sách theo từng tháng: thêm cột `period_start` và bỏ ràng buộc `UNIQUE` bằng migration mới | PM, Domain Expert |
| DEC-15 | Chống thông báo lặp: bảng `budget_alerts` khóa `(budget_id, period_start, level)`. Mỗi cấp chỉ báo một lần cho mỗi kỳ. Nếu người dùng sửa giao dịch làm chi giảm xuống dưới ngưỡng rồi lại vượt, không báo lại trong cùng kỳ | Tránh làm phiền; người dùng hay sửa số tiền | Muốn báo lại: xóa dòng log khi chi giảm xuống dưới ngưỡng | UX |
| DEC-16 | Giao dịch định kỳ: tần suất `weekly`, `monthly`, `yearly` (không có hàng ngày). Chế độ `auto` (app tự ghi khi đến hạn) hoặc `remind` (chỉ nhắc, người dùng bấm "Đã trả" thì mới ghi). Con trỏ `next_due_on` là kỳ sớm nhất chưa xử lý. Chạy bù khi mở app, mỗi quy tắc tối đa 60 kỳ mỗi lần. Chống trùng bằng chỉ mục `(recurring_rule_id, recurring_due_on)`. Ngày 29–31 của tháng ngắn hơn kẹp về ngày cuối tháng; hàng năm 29/2 vào năm không nhuận thành 28/2 | Android hạn chế chạy nền, không đảm bảo có việc chạy đúng giờ; cách chắc chắn là xử lý khi mở app. Giới hạn 60 tránh vòng lặp dài | Đổi trần: hằng số ở `core` | Mobile Lead, Domain Expert |
| DEC-17 | Mục tiêu tiết kiệm là theo dõi "ảo": tiến độ = tổng nạp − tổng rút; không tạo giao dịch, không đổi số dư ví, không vào báo cáo chi. Kỳ tính số cần tích: `week` hoặc `month` | Kế hoạch loại "hũ tiết kiệm gắn tiền thật" khỏi phạm vi; tránh tính hai lần (khoản tiết kiệm không phải chi) | Muốn gắn ví: thêm cột `wallet_id` bằng migration mới và tạo dòng chuyển ví khi nạp | PM |
| DEC-18 | Có cột `transactions.source` với 6 giá trị (`manual`, `recurring` dùng ngay; `chat`, `voice`, `ocr`, `notification` để sẵn cho 4 tính năng nâng cao). Đây là chỗ gắn duy nhất cho đợt sau | SQLite không sửa được `CHECK`; thêm giá trị sau này phải tạo lại bảng giao dịch (bảng lớn nhất). Đặt sẵn tốn một cột, tránh việc đó | Nếu nhóm không muốn, bỏ 4 giá trị và cột còn `manual`/`recurring`; sau này đổi bằng migration tạo lại bảng | Database Architect |
| DEC-19 | `id` là `TEXT` do `IdGenerator.next()` tạo; cài đặt mặc định là UUID v4 ở `infra`. Danh mục mặc định dùng id cố định (`cat_food`...) | Cho phép tạo id ở máy khác nhau mà không đụng nhau; dễ đồng bộ nếu mở rộng | Đổi cài đặt `IdGenerator`; cột là `TEXT` nên không phải đổi lược đồ | Solution Architect |
| DEC-20 | Mỗi lần mở cơ sở dữ liệu bật `PRAGMA foreign_keys = ON` và `journal_mode = WAL`. Phiên bản lược đồ dùng `PRAGMA user_version`. Migration chạy trong một giao dịch, lỗi thì dừng app ở màn hình lỗi | SQLite mặc định tắt khóa ngoại cho mỗi kết nối | Không cần đổi | Database Architect |
| DEC-21 | Chống lưu hai lần: biểu mẫu tạo `id` ngay khi mở màn hình; nút lưu bị vô hiệu sau lần bấm đầu. Nếu `INSERT` gặp trùng khóa chính thì coi như đã lưu thành công (không báo lỗi) | Bấm đúp là nguyên nhân phổ biến gây giao dịch trùng | Không cần đổi | QA, Mobile Lead |
| DEC-22 | Chỉ dùng số nguyên cho tiền. Phép chia có quy tắc làm tròn ghi rõ ở từng chỗ dùng; mặc định "làm tròn lên" (`ceil`) cho số tiền cần tích mỗi kỳ ở F07 (để cộng các kỳ không thiếu), và so sánh phần trăm bằng nhân chéo | Tránh lỗi số thực và dồn sai số | Đổi quy tắc ở hàm tương ứng trong `core` | Domain Expert |
| DEC-23 | Định dạng hiển thị: tiền `1.234.567đ` (âm `-150.000đ`), ngày `dd/MM/yyyy`; tuần bắt đầu thứ Hai | Thói quen người Việt; cùng cách viết với tài liệu nhóm | Sửa một hàm định dạng ở `core` | UX, Domain Expert |
| DEC-24 | Ở cơ sở dữ liệu chỉ có 3 trigger (chặn xóa cứng giao dịch, hai trigger kiểm tra loại hạng mục) và không có view. Mọi quy tắc khác ở `logic` | Giữ ít chỗ ẩn; truy vấn chuẩn đã ghi ở `01-data-model.md` mục 7 | Không cần đổi | Solution Architect |
| DEC-25 | Hai hạng mục "Khác" (chi và thu) không cho lưu trữ | Cần hạng mục dự phòng khi người dùng lưu trữ hạng mục khác | Cho phép lưu trữ nếu thêm cơ chế chọn hạng mục dự phòng | Business Analyst |
| DEC-26 | Ví không bị xóa, chỉ lưu trữ. Ví đã lưu trữ không nhận giao dịch mới, không hiện trong danh sách chọn và không hiện trong tổng số dư; giao dịch cũ của ví đó vẫn tính vào báo cáo | Giữ nguyên lịch sử; không cần xử lý giao dịch mồ côi | Thêm tùy chọn gộp ví ở đợt sau | Business Analyst |
| DEC-27 | Giao dịch thu/chi không được có ngày sau "hôm nay" (kiểm tra ở `logic`; cơ sở dữ liệu cho tới 2099). Khoản dự kiến trong tương lai dùng giao dịch định kỳ (F06) | Tránh ghi nhầm ngày làm sai báo cáo kỳ hiện tại | Chỉnh `BR` ở F01 | Domain Expert |
| DEC-28 | `logic` trả `Result<T>` với `AppError { code, message, field? }`, không ném lỗi cho tình huống người dùng gây ra | Dễ kiểm thử bằng bảng input → kết quả | Không cần đổi | AI-Coding Enablement |

### 1.2 Quyết định mặc định cho nền tảng

| Mã | Quyết định | Lý do |
|---|---|---|
| DEC-29 | 16 danh mục mặc định như `01-data-model.md` mục 4.1. Danh sách này là **mặc định**, nhóm có thể đổi trước khi chạy migration lần đầu trên máy thật | Domain Expert: bổ sung "Quà tặng & hiếu hỉ" vì mừng cưới, mừng tuổi là khoản chi lớn ở Việt Nam |
| DEC-30 | Màn hình khởi tạo lần đầu chỉ có một bước: tạo ví đầu tiên (tên, loại, số dư đầu). Không có hướng dẫn nhiều bước | Giữ đơn giản; ghi giao dịch đầu tiên trong vòng một phút |
| DEC-31 | Xóa giao dịch không hỏi xác nhận; có thanh "Đã xóa giao dịch · Hoàn tác" trong 5 giây (dự kiến). Sau khi thanh biến mất, người dùng không còn cách hoàn tác trong app | Hộp xác nhận cộng thanh hoàn tác là hai lớp thừa, làm chậm thao tác xóa |
| DEC-32 | Khi sửa giao dịch, không cho đổi `kind` (chi ↔ thu). Muốn đổi thì xóa và thêm lại | Đổi loại kéo theo đổi tập hạng mục hợp lệ; ít gặp, không đáng làm phức tạp |
| DEC-33 | Mặc định khi thêm giao dịch: ngày là hôm nay; ví là ví của giao dịch chi/thu được tạo gần nhất, nếu chưa có thì `default_wallet_id`, nếu chưa có thì ví chưa lưu trữ có `sort_order` nhỏ nhất; hạng mục là hạng mục của giao dịch cùng loại gần nhất, nếu chưa có thì hạng mục mặc định đầu danh sách (Ăn uống / Lương) | Để đạt 2 chạm khi người dùng lặp thói quen |
| DEC-34 | Hạng mục và ví hiển thị thành hàng chip cuộn ngang ngay trong màn hình thêm giao dịch (không mở màn hình riêng), để đếm chạm như `REQ-NFR-01`. Có nút "Xem tất cả" mở bảng chọn đầy đủ | Mỗi lần mở bảng chọn tốn thêm chạm |
| DEC-35 | Lưu trữ hạng mục không làm gì với ngân sách (F04) và giao dịch định kỳ (F06) đang dùng nó; hai module đó tự xử lý hiển thị hạng mục đã lưu trữ | `transactions` không được import `budgets`/`recurring` (luật 7), nên không thể kiểm tra chặn |
| DEC-36 | Tên thẻ: bỏ các dấu `#` ở đầu, cắt khoảng trắng, gộp khoảng trắng liên tiếp; cấm ký tự `,` và `#` bên trong và ký tự điều khiển; 1–20 ký tự sau chuẩn hóa. Thẻ chỉ gắn vào thu/chi, không gắn vào dòng chuyển ví | Giữ thẻ đơn giản, tránh lẫn với cú pháp nhập nhiều thẻ |
| DEC-37 | Chuyển ví và chi/thu làm số dư ví nguồn âm: hiện cảnh báo vàng nhưng không chặn (theo DEC-09) | Người dùng hay quên ghi nên số dư sổ sách có thể thấp hơn thực tế |
| DEC-38 | Danh sách giao dịch hiển thị một dòng cho mỗi cặp chuyển ví ("Ví A → Ví B"); dòng `transfer_in` không xuất hiện riêng trong danh sách | Hai dòng cho một lần chuyển gây rối mắt |
| DEC-39 | Cho phép sửa `initial_balance` của ví sau khi tạo; số dư tính lại ngay | Đây là cách duy nhất để đối chiếu số dư thật ở đợt này (PRP-06 chưa làm) |
| DEC-40 | Luôn có ít nhất một ví chưa lưu trữ: không cho lưu trữ ví cuối cùng. Tối đa 20 ví chưa lưu trữ (dự kiến). Lưu trữ ví mặc định thì `default_wallet_id` được ghi thành chuỗi rỗng (DEC-43) và quay về quy tắc DEC-33 | Tránh trạng thái không có ví để ghi giao dịch |
| DEC-41 | Sắp xếp theo tên tiếng Việt (thẻ, và mọi danh sách sắp theo tên) làm ở `logic` bằng `localeCompare(a, b, 'vi')`. SQL chỉ lọc, không `ORDER BY` tên. Tìm thẻ (`search`) trả mọi thẻ khớp, không dùng `LIMIT` trong SQL; `logic` sắp xếp rồi cắt 8. Nếu thiết bị không có `Intl`, rơi về so `name_key` (OQ-08) | Collation mặc định của SQLite (BINARY) xếp ă, đ, â sau mọi chữ ASCII nên sai thứ tự tiếng Việt. Đã chạy thử trên Node: `localeCompare('vi')` xếp đúng `Ăn uống, Ăn vặt, du lịch, Đi chơi`; chưa kiểm trên Hermes ở Android |
| DEC-42 | Lịch sử của một ví (SCR-31) dùng lại `list` của F01 với `walletId`; mỗi lần chuyển ví hiện **một dòng** (DEC-38) và dấu `+`/`-` tính theo ví đang xem (chuyển vào `+`, chuyển ra `-`) | Không cần câu truy vấn riêng; nhất quán với danh sách chung |
| DEC-43 | Bỏ chọn ví mặc định bằng cách ghi `default_wallet_id = ''` (chuỗi rỗng). Khi đọc, giá trị rỗng, ví không còn hoặc đã lưu trữ đều coi như chưa đặt và dùng quy tắc DEC-33 | `SettingsStore` chỉ có `get` và `set`, chưa có `delete`; không đổi interface của `infra` chỉ vì việc này |
| DEC-44 | Khi sửa một lần chuyển, `checkSourceBalance` tính số dư ví nguồn **không kể** chính lần chuyển đang sửa (tham số `excludePairId`) | Nếu kể cả lần cũ thì sửa 1.000.000đ thành 1.500.000đ bị trừ hai lần và cảnh báo sai |
| DEC-45 | Các giới hạn số lượng (50 hạng mục mỗi loại, 20 ví đang dùng, đều là giá trị dự kiến) chỉ chặn khi **thêm mới**, không chặn khi khôi phục từ lưu trữ | Người dùng không bị kẹt khi muốn lấy lại thứ đã lưu trữ; thêm mới tiếp theo vẫn bị chặn |
| DEC-46 | Cảnh báo ngân sách: ghi dòng `budget_alerts` **trước**, rồi mới gửi thông báo; nếu mức `over` mà chưa có `warn` thì ghi cả hai dòng nhưng chỉ gửi thông báo `over` | Lỗi gửi thông báo không gây gửi lặp; không bắn hai thông báo liên tiếp khi nhảy từ dưới 80% lên trên 100% |
| DEC-47 | `budgets` nhận thay đổi giao dịch qua `onChanged` đăng ký ở chỗ ghép (PRP-10), chỉ đánh giá ngân sách có kỳ hiện tại (theo `Clock.today()`) chứa ngày của giao dịch trước hoặc sau khi đổi | `transactions` không được import `budgets` (luật 7); giao dịch ở kỳ đã qua không còn ý nghĩa cảnh báo |
| DEC-48 | Sửa ngân sách chỉ đổi hạn mức; đổi hạng mục hoặc kỳ thì xóa và tạo lại | Tránh xung đột khóa `UNIQUE (category_id, period)` và dòng cảnh báo mồ côi |
| DEC-49 | Đổi hạn mức ngân sách xóa mọi dòng cảnh báo của kỳ hiện tại rồi đánh giá lại | Nếu không xóa, nâng hạn mức rồi chi tiếp sẽ không bao giờ báo lại mức đã báo |
| DEC-50 | Giao dịch định kỳ: ghi lô giao dịch (một giao dịch SQLite ở `transactions`) **trước**, đặt `next_due_on` (ở `recurring`) **sau**; không có giao dịch SQLite chéo module. An toàn nhờ chỉ mục duy nhất `(recurring_rule_id, recurring_due_on)` và `ON CONFLICT DO NOTHING` (không dùng `INSERT OR IGNORE` vì nuốt cả lỗi `CHECK`) | Quy tắc "SQL của module chỉ đụng bảng của module"; bị ngắt giữa hai bước thì lần sau hội tụ, không ghi trùng |
| DEC-51 | Báo cáo so với **cả** kỳ liền trước (không cắt theo ngày tương ứng); màn hình ghi chú "Kỳ này chưa kết thúc" | Dễ hiểu, dễ kiểm chứng; so theo ngày tương ứng là OQ-14 |
| DEC-52 | Biểu đồ tròn vẽ tối đa 8 mảng (7 lớn nhất + "Còn lại" không bấm được); chú giải liệt kê mọi hạng mục và bấm được | `TransactionFilter` chỉ nhận một `categoryId`; vẫn giữ khả năng xem từng hạng mục |
| DEC-53 | Cột báo cáo: tuần → 7 ngày; tháng → các tuần thứ Hai–Chủ nhật cắt ở hai đầu tháng; năm → 12 tháng | Tháng có tối đa 6 đoạn, đọc được trên màn hình hẹp; khớp quy ước tuần bắt đầu thứ Hai (DEC-23) |
| DEC-54 | Sửa tần suất hoặc ngày bắt đầu của quy tắc định kỳ: `next_due_on` = kỳ đầu tiên ≥ hôm nay của lịch mới, không chạy bù | Tránh sinh hàng loạt giao dịch ngoài ý người dùng khi chỉnh lịch |
| DEC-55 | Tiếp tục quy tắc đã tạm dừng: không ghi bù kỳ đã lỡ trong thời gian dừng | "Tạm dừng" nghĩa là không muốn các kỳ đó |
| DEC-56 | Bấm "Đã trả" ghi giao dịch với `occurred_on = min(dueOn, hôm nay)` và `recurring_due_on = dueOn`; số tiền lấy từ quy tắc, muốn đổi thì sửa giao dịch ở F01 | Không ghi ngày tương lai (DEC-27) mà vẫn chống trùng đúng kỳ |
| DEC-57 | Thêm cạnh phụ thuộc `recurring → wallets` (kiểm tra ví, `WalletPicker`) ở `00-overview.md` mục 5.5; `transactions` xuất `TransactionsApi` ở `index.ts` cho `budgets`, `reports`, `recurring` | Không tạo vòng; mọi truy cập chéo module qua `index.ts` (luật 6) |
| DEC-58 | Số kỳ còn lại của mục tiêu: tính từ `max(hôm nay, startOn)`; kỳ tuần `max(1, ceil(ngày / 7))`; kỳ tháng là số nguyên `m ≥ 1` nhỏ nhất sao cho `addMonthsClamped(from, m) ≥ thời hạn`; bằng 0 khi `from ≥ thời hạn`. Số cần tích mỗi kỳ làm tròn lên | Chính xác theo lịch, kiểm chứng được bằng bảng; làm tròn lên để cộng các kỳ không thiếu (DEC-22) |
| DEC-59 | `achieved_at` được tính lại sau mỗi lần nạp, rút, xóa lần ghi, sửa số tiền mục tiêu (đạt thì đặt, tụt dưới thì xóa); `get` tự đồng bộ nếu thấy lệch | Mục tiêu luôn khớp số đã tích dù bị ngắt giữa chừng |
| DEC-60 | Không cho xóa một lần nạp/rút nếu sau đó số đã tích âm | Tránh trạng thái vô nghĩa "đã tích âm" |
| DEC-61 | SCR-12 (danh sách giao dịch) là tab 2, tệp `app/(tabs)/transactions.tsx`; `app/transactions/new.tsx` và `[id].tsx` giữ nguyên. Không dùng `app/transactions/index.tsx` | Hai tệp cùng ứng với đường dẫn `/transactions` sẽ xung đột trong Expo Router | 
| DEC-62 | Giao diện có 5 tab: Tổng quan, Giao dịch, Báo cáo, Ngân sách, Thêm; nút nổi `+` chỉ ở tab 1 và 2; ví, hạng mục, thẻ, định kỳ, mục tiêu, cài đặt nằm trong tab "Thêm" | 5 tab là giới hạn dễ dùng trên điện thoại; các màn ít dùng gom vào menu | 
| DEC-63 | Chỉ xin quyền thông báo khi cần (tạo ngân sách đầu tiên, tạo quy tắc nhắc, bật công tắc ở cài đặt), không xin lúc mở app lần đầu; bị từ chối thì app vẫn đầy đủ trừ thông báo hệ thống | Xin quyền không lý do dễ bị từ chối | 
| DEC-64 | Không có tác vụ nền khi app đóng; chạy bù định kỳ khi mở app hoặc quay về foreground (tối đa mỗi 15 phút trong cùng phiên, hoặc khi sang ngày mới) | Tránh phụ thuộc thư viện nền và Doze; đủ cho phạm vi đồ án | 
| DEC-65 | Cảnh báo ngân sách không gửi thông báo hệ thống khi app đang ở foreground (đã thấy trên màn hình) | Tránh báo trùng, phiền | 
| DEC-66 | Dữ liệu mẫu neo vào ngày 26/11/2026; bộ số tháng 10 và 11 trùng bộ dữ liệu của F05 | Số liệu demo và test đối chiếu được | 

## 2. Đề xuất cần nhóm duyệt

Những điều Claude Code **không được tự làm**. Nhóm duyệt rồi mới thêm.

| Mã | Đề xuất | Lý do | Ảnh hưởng nếu từ chối |
|---|---|---|---|
| PRP-01 | Xác nhận dùng `expo-sqlite` (mã nguồn mở của Expo) làm thư viện SQLite, và phiên bản có API bất đồng bộ | Stack nói "SQLite trên máy" nhưng không nêu thư viện | Chọn thư viện khác thì chỉ đổi cài đặt ở `infra`, không đổi spec |
| PRP-02 | Xác nhận thư viện sinh UUID cho `IdGenerator` (ví dụ `expo-crypto`). Môi trường chạy JavaScript của React Native không có sẵn `crypto.randomUUID` | Cần nguồn ngẫu nhiên an toàn | Có thể dùng bộ sinh id khác miễn không trùng |
| PRP-03 | Xác nhận dùng `expo-notifications` cho thông báo cục bộ (cảnh báo ngân sách, nhắc hóa đơn). Cần quyền thông báo trên Android 13+ | Thông báo cục bộ là yêu cầu của F04 và F06 | Không có thông báo thì F04 chỉ hiện cảnh báo trong app, F06 chỉ nhắc khi mở app |
| PRP-04 | Chọn thư viện biểu tượng. Spec dùng khóa tên (`utensils`, `bike`...), `ui` có bảng ánh xạ sang biểu tượng thật | Chưa biết thư viện đang dùng | Đổi bảng ánh xạ |
| PRP-05 | Xác nhận thư viện giao diện và biểu đồ: README ghi NativeWind và react-native-gifted-charts, đầu vào ghi "[XÁC NHẬN]" | Cần cho F05 (biểu đồ tròn và cột) và mọi màn hình | Đổi thì chỉ ảnh hưởng `ui` |
| PRP-06 | Thêm loại giao dịch "điều chỉnh số dư" (đối chiếu số dư app với số dư thật). Lý do: người dùng quên ghi làm số dư app lệch số dư ngân hàng | Đây là **tính năng mới**, không có trong danh sách đã chốt, nên chưa đặc tả. Cần `kind` mới (tạo lại bảng) và loại khỏi mọi phân tích chi tiêu | Số dư vẫn có thể lệch; người dùng chỉnh bằng cách thêm giao dịch thu/chi bù |
| PRP-07 | Xuất sao lưu dữ liệu (tệp CSV hoặc bản sao cơ sở dữ liệu). Dữ liệu chỉ nằm trên máy nên mất máy là mất hết | Rủi ro mất dữ liệu (Security, QA). Cũng là tính năng mới | Ghi rõ trong demo: chưa có sao lưu |
| PRP-08 | **(Đã duyệt 26/11/2026; `CLAUDE.md` đã viết lại, bản cũ ở `CLAUDE.old.md`; ERD v4 chưa cập nhật)** Cập nhật `CLAUDE.md` và ERD v4 cho khớp bộ spec này (xem mục 4, C1 và C4) | `CLAUDE.md` còn ghi Flutter, NestJS, PostgreSQL | Claude Code có thể đọc nhầm stack cũ |
| PRP-09 | Chọn **một** bộ số liệu khảo sát để điền ma trận truy vết (`31-traceability.md`) và dán bảng nỗi đau (đầu vào C) | Hai tài liệu của nhóm đang ghi số khác nhau cho cùng câu hỏi khảo sát | Ma trận truy vết sẽ để trống phần số liệu |
| PRP-10 | Chỗ ghép phụ thuộc (composition): đề xuất tệp `src/config/composition.ts` là nơi duy nhất được import `infra` cùng `index.ts` của mọi module để tạo repo và dịch vụ, rồi cung cấp cho `app/` (qua React context ở `src/shared`). Và cho phép `index.ts` của module import các tầng nội bộ của chính module đó | Tài liệu kiến trúc không nói ai tạo kết nối cơ sở dữ liệu, bộ sinh id, đồng hồ và nối các module; `logic` không được import `infra`, `ui` không được import `data` | Nếu từ chối, nhóm cần chỉ ra nơi khác; nếu không Claude Code sẽ vi phạm luật phụ thuộc hoặc nhét biến toàn cục
| PRP-11 | Bộ chọn ngày: dùng thư viện (ví dụ `@react-native-community/datetimepicker`) hoặc tự dựng | F01 cần chọn ngày; chưa có thư viện nào được duyệt | Chưa duyệt thì `ui` chỉ có chip "Hôm nay", "Hôm qua" và ô nhập `dd/MM/yyyy` có kiểm tra
| PRP-12 | Thư viện SQLite chạy trên Node chỉ để kiểm thử (ví dụ `better-sqlite3`), cài là `devDependency` | Test `data`/SQL (TC-SQL) cần SQLite thật; hiện chỉ kiểm bằng script Python lúc viết spec | Nếu từ chối, test SQL chạy thủ công bằng script Python và ghi là "kiểm thủ công"
| PRP-13 | Màn "Công cụ dev" chỉ có trong bản build phát triển (không có trong bản phát hành): nạp `seed/seed-demo.sql`, đặt "hôm nay" giả (đồng hồ giả qua composition root), xóa dữ liệu | Dữ liệu mẫu neo vào 2026-11-26; demo vào ngày khác cần đồng hồ giả; nạp tay từng giao dịch tốn thời gian | Nếu từ chối, chạy seed bằng công cụ ngoài (adb/emulator) và demo đúng ngày giả định không thực hiện được; phải nhập dữ liệu theo ngày thật
| PRP-14 | Thêm cột "REQ" vào bảng AC của F01–F07 để truy vết REQ → AC chặt, máy kiểm được | Hiện ma trận `31-traceability.md` gán REQ → AC bằng phán đoán của người soạn | Nếu từ chối, giữ ma trận như hiện tại (kiểm bao phủ theo AC, không theo REQ)

## 3. Những quyết định có thể gây hậu quả lớn (cần nhóm duyệt)

Xếp theo mức khó đổi nếu sai. Đã viết đủ lý do ở mục 1.

1. **DEC-07, sửa tại chỗ, không lưu lịch sử sửa** và cấm xóa cứng bằng trigger. Tài liệu kiến trúc ghi "append-only", nên đây là chỗ dễ hiểu khác ý nhóm nhất. Cấu trúc bảng giao dịch và F01, F03 gắn chặt vào đây.
2. **DEC-06, `kind` 4 giá trị và `transfer_pair_id`**. Mọi báo cáo và tính năng nâng cao dựa vào bộ lọc `kind = 'expense'`.
3. **DEC-18, cột `source` có sẵn 6 giá trị.** Đổi sau này phải tạo lại bảng lớn nhất.
4. **DEC-09, số dư là giá trị tính và được phép âm.**
5. **DEC-14, ngân sách thường trực, theo hạng mục, kỳ tuần hoặc tháng, không có ngân sách tổng.**
6. **DEC-16, định kỳ: chạy bù khi mở app, hai chế độ `auto`/`remind`, tối đa 60 kỳ.** Quyết định chất lượng thông báo trên Android.
7. **DEC-17, mục tiêu tiết kiệm là theo dõi ảo, không đụng số dư ví.**
8. **DEC-01, chiều phụ thuộc giữa module** (`transactions → wallets`; số dư ví và chuyển ví nằm ở `transactions`) và **PRP-10, chỗ ghép phụ thuộc**. Tài liệu kiến trúc không nói rõ hai chỗ này.
9. **DEC-03, không có bảng `users`.**

## 4. Phản biện đầu vào

Những chỗ đầu vào của Pha 1 thiếu, mâu thuẫn hoặc dễ gây hiểu nhầm, và cách đã xử lý.

| Mã | Phát hiện | Cách xử lý trong bộ spec |
|---|---|---|
| C1 | `CLAUDE.md` hiện có (trong thư mục dự án) ghi Flutter, NestJS/Spring/Firebase, PostgreSQL/Firestore, ví thẻ tín dụng, "vay nợ" là tính năng cơ bản, chatbot là tính năng trọng tâm. Bối cảnh Pha 1 ghi React Native/Expo, SQLite trên máy, Supabase cho chuyến đi, không có thẻ tín dụng hay vay nợ | Bộ spec theo bối cảnh Pha 1 (mới hơn, và khớp kế hoạch tính năng). Ghi PRP-08 yêu cầu cập nhật `CLAUDE.md` |
| C2 | Ở Pha 1, đầu vào A (kiến trúc), B (sơ đồ dữ liệu), D (số tuần) chưa được dán. Từ Pha 2 đã có A | A: đã cập nhật (DEC-01, mục 5 của `00-overview.md`). B: thiết kế mới (`01-data-model.md`). D: biết 6 người; số tuần chưa biết nên `30-implementation-plan.md` xếp theo thứ tự phụ thuộc, không gán tuần (OQ-01) |
| C3 | "Giao dịch chỉ thêm mới" mâu thuẫn với F01 "sửa" | DEC-07 |
| C4 | ERD v4 là PostgreSQL, tên tiếng Việt, 12 bảng, có `NguoiDung`; mô hình SQLite này khác | Ánh xạ ở `01-data-model.md` mục 10; không cần giữ ERD v4 cho phần này (PRP-08) |
| C5 | Danh sách module không có module cho danh mục và thẻ, trong khi F02 cần chúng | Giao cho `transactions` (DEC-01) |
| C6 | Trang nâng cao dùng tên `type`, `transaction_date`; bối cảnh dùng `transfer_out`/`transfer_in` | Ánh xạ ở DEC-06 và `01-data-model.md` mục 7 |
| C7 | Bối cảnh ghi thư viện giao diện/biểu đồ chưa chắc ("[XÁC NHẬN: ...]") | PRP-05; `ui` chỉ dùng qua lớp bao để dễ đổi |
| C8 | Biên bản họp 23/11 đề xuất thêm: mô phỏng "nếu chi khoản này thì hụt tiền không", cảnh báo giao dịch trùng lặp, bot Telegram, mô hình lọ/phong bì. Các mục này không nằm trong danh sách đã chốt | Không đặc tả (ràng buộc nhóm: không thêm tính năng ngoài danh sách). Nếu nhóm muốn, đưa vào danh sách trước rồi mới đặc tả |
| C9 | Bảng nỗi đau và số liệu khảo sát (đầu vào C) chưa được dán; hai tài liệu của nhóm ghi số khác nhau cho cùng câu hỏi | Pha 1 chỉ dùng phần định tính đã nêu trong bối cảnh (ghi nhanh 2–4 chạm, ngoại tuyến, không mất/trùng dữ liệu, không quảng cáo, phản hồi nhanh). Không trích số liệu nào. PRP-09 |
| C10 | Khoảng trống ở sổ ghi chép: người dùng quên ghi làm số dư app lệch số dư thật | DEC-09 làm rõ nhãn "theo sổ ghi chép"; PRP-06 đề xuất giải pháp (chưa làm) |
| C11 | Tài liệu kiến trúc ghi "giao dịch chỉ thêm mới (append-only)" rõ ràng, trong khi F01 yêu cầu sửa | DEC-07: sửa tại chỗ, không xóa cứng. Đây là quyết định lớn nhất cần nhóm xác nhận |
| C12 | `app/` được mô tả là "mỏng, chỉ ghép UI" nhưng chỗ tạo và nối dịch vụ phải ở đâu đó; luật `infra` chỉ cho `data` dùng | PRP-10 |
| C13 | Luật 3 cho `ui` import module khác; nếu hai module import nhau (kể cả ở `ui`) sẽ vi phạm luật 7 | DEC-01: chọn chiều `transactions → wallets`; màn hình cần cả hai ở `app/` |
| C14 | Luật 4 cho `logic` import `data`, nhưng quy ước dữ liệu bắt `logic` nhận repo qua tham số | Dùng tiêm phụ thuộc: `logic` chỉ biết interface (ở `types.ts`), không import cài đặt `data` (DEC-01 mục c, d) |
| C15 | Tài liệu kiến trúc có `src/config/` nhưng không nói chứa gì và luật import | Chỉ đề xuất dùng cho chỗ ghép (PRP-10) |

## 5. Chỗ các chuyên gia bất đồng và cách dung hòa

| Vấn đề | Quan điểm A | Quan điểm B | Dung hòa |
|---|---|---|---|
| Có cho số dư ví âm không | **Database Architect:** thêm `CHECK` số dư ≥ 0 để dữ liệu "sạch" | **Domain Expert:** người dùng hay quên ghi thu, số dư sổ sách dễ âm; chặn thì họ bỏ ghi | Cho phép âm, hiển thị cảnh báo màu (DEC-09). Rút gọn: không có `CHECK` ở DB vì số dư là giá trị tính |
| Định kỳ chạy thế nào | **PM / UX:** tự ghi đúng ngày, đúng giờ | **Mobile Lead:** Android có thể hoãn hoặc bỏ việc chạy nền; không thể đảm bảo | Chạy bù khi mở app, nhắc bằng thông báo cục bộ theo khả năng, chống trùng bằng chỉ mục (DEC-16) |
| Ngân sách tuần có cần không | **PM:** kế hoạch chỉ yêu cầu "theo hạng mục và kỳ"; tháng là đủ | **Domain Expert:** sinh viên nhận trợ cấp và tiêu theo tuần | Giữ cả tuần và tháng vì hàm tính khoảng kỳ đã cần cho F05 (DEC-14) |
| Cột `source` có thừa không | **PM (chống thiết kế quá mức):** chưa có tính năng nào dùng 4 giá trị nâng cao | **Database Architect:** đổi `CHECK` sau này phải tạo lại bảng giao dịch | Giữ, vì chi phí thấp và nằm trong ngoại lệ "chỗ gắn" của đầu vào (DEC-18) |
| Xóa giao dịch | **QA / Security:** cần dấu vết, không xóa cứng | **UX:** thêm "Hoàn tác" nhanh | Xóa mềm + trigger chặn xóa cứng + hoàn tác 5 giây (DEC-07, REQ-GLB-10) |
| Bảng `users` | **Security:** chuẩn bị sẵn để sau thêm nhiều người dùng | **PM:** một máy một người, không cần | Bỏ (DEC-03); đã ghi rõ cách thêm nếu cần |
| Danh mục có phân cấp không | **Domain Expert:** "Ăn uống" nên có con "Cà phê", "Ăn ngoài" | **PM:** đồ án demo, phẳng là đủ; thẻ (tag) giải quyết nhu cầu mịn hơn | Phẳng; dùng thẻ cho mức mịn (DEC-11) |

## 6. Câu hỏi mở (chưa chặn được việc, đã có mặc định)

| Mã | Câu hỏi | Mặc định đang dùng |
|---|---|---|
| OQ-01 | Còn bao nhiêu tuần đến buổi demo? | Không gán tuần; xếp theo thứ tự phụ thuộc (mục 9 của `00-overview.md`) |
| OQ-02 | Tên ứng dụng | `"<TÊN_APP>"` (DEC-02) |
| OQ-03 | Chiều phụ thuộc giữa module ở `00-overview.md` mục 5.5 có đúng ý nhóm không | Dùng mục 5.5 (DEC-01) |
| OQ-04 | Nhóm có muốn đổi danh sách 16 danh mục mặc định không | Dùng bảng ở `01-data-model.md` mục 4.1 (DEC-29) |
| OQ-05 | Mức Android tối thiểu cần hỗ trợ | Theo Expo SDK đang dùng (REQ-NFR-09) |
| OQ-06 | Người dùng chỉnh nhầm đồng hồ máy thì sao? | Dùng ngày của máy, không cảnh báo (F01 mục 9) |
| OQ-07 | Có cho ghi giao dịch tương lai (dự chi) không? | Không (DEC-27); dùng giao dịch định kỳ F06
| OQ-08 | `localeCompare(..., 'vi')` có chạy đúng trên Android thật (Hermes) không? | Dùng; nếu không có thì so `name_key` (DEC-41). [Cần kiểm chứng trên máy thật] |
| OQ-09 | Có cho gộp hai hạng mục (chuyển mọi giao dịch từ A sang B rồi lưu trữ A) không? | Không đợt này; dùng đổi hạng mục từng giao dịch (F02 BR-F02-14) |
| OQ-10 | Có cho số dư ban đầu âm (ví tín dụng đang nợ) không? | Không (0 đến 99.999.999.999); số dư hiện tại vẫn âm được nhờ giao dịch (DEC-09) |
| OQ-11 | Thông báo đã lên lịch có còn sau khi khởi động lại máy Android không? | Coi là không đảm bảo; app lên lịch lại mỗi lần mở (F06 BR-F06-16). [Cần kiểm chứng trên máy thật] |
| OQ-12 | Có cần ngân sách tổng (mọi chi tiêu)? | Không (DEC-14) |
| OQ-13 | Có cần thông báo cuối kỳ cho ngân sách? | Không, ngoài danh sách tính năng |
| OQ-14 | So sánh theo ngày tương ứng của kỳ trước thay vì cả kỳ trước? | Không (DEC-51) |
| OQ-15 | Quy tắc hàng ngày hoặc "mỗi 2 tuần"? | Không |
| OQ-16 | Nhắc nạp tiền và thông báo khi đạt mục tiêu? | Không |
| OQ-17 | Gắn mục tiêu với ví thật? | Không (DEC-17) |
