# F08 — Nhập giao dịch bằng văn bản (Use Case Specification)

> Đường dẫn: `docs/specs/features/F08-text-transaction-entry.md`

## 1. Use Case
**Nhập giao dịch bằng văn bản** *(Text-based Transaction Entry — gộp kênh M2 chat ngôn ngữ tự nhiên & M3 dán SMS/email ngân hàng)*

## 2. Brief Description
Cho phép người dùng mở màn hình **Trợ thủ AI** từ nút vuông đặt phía trên nút `(+)` tại màn hình **Tổng quan**, sau đó gõ câu mô tả chi tiêu/thu nhập bằng ngôn ngữ tự nhiên (ví dụ: *"trưa nay ăn cơm tấm 45k"*, *"cà phê 30k với gửi xe 5k"*) hoặc sao chép và dán nội dung SMS/email biến động số dư ngân hàng (ví dụ: *"TK ***789 -150,000VND ND: HIGHLANDS COFFEE"*).

Hệ thống tự động che thông tin nhạy cảm ngay trên thiết bị, gửi văn bản đã che qua Supabase Edge Function tới **Gemini LLM** để trích xuất một hoặc nhiều khoản giao dịch (hỗ trợ hỏi bổ sung tối đa 3 lượt nếu thiếu thông tin bắt buộc), kiểm tra trùng lặp với dữ liệu hiện có, rồi hiển thị **thẻ giao dịch nháp** ngay trong màn hình chat để người dùng xem, chỉnh sửa, xác nhận (đơn lẻ hoặc hàng loạt) hoặc bỏ. Hệ thống **không bao giờ tự động lưu giao dịch** khi chưa có xác nhận của người dùng.

> **Phạm vi giao diện & lộ trình mở rộng:**
> - **Màn hình tham khảo (Ảnh 2)** được dùng chung cho nhập văn bản và giọng nói: **loại bỏ** các icon sao, home, headphone (góc trên phải), dấu 3 gạch (góc dưới trái), hình Moni tròn (trên nút "Nghe") và cụm `Like / Dislike`. Khi ô nhập trống hiển thị nút **Nói (icon Mic)**; khi có văn bản nhập/dán thì chuyển sang nút **Gửi (icon gửi thư)**. *(Hành vi ghi âm của nút Mic được đặc tả riêng ở UC Nhập giao dịch bằng giọng nói).*
> - **Giai đoạn hiện tại** chưa tích hợp Hộp giao dịch nháp và chỉ lưu lịch sử hội thoại theo phiên mở màn hình *(định hướng tương lai: có khả năng bổ sung lưu lịch sử Chat; giai đoạn sau khi tích hợp Hộp giao dịch nháp sẽ bổ sung gộp Mức 2 đa nguồn và vòng đời hết hạn 30 ngày Q4/Q5).*

## 3. Actor
- **Actor chính:** Người dùng *(User — đã đăng nhập tài khoản)*.
- **Actor phụ (Hệ thống ngoài):** LLM bên thứ ba *(Google Gemini API, được gọi trung gian qua Supabase Edge Function)*.

## 4. Pre-Condition
1. Người dùng đã đăng nhập tài khoản hợp lệ trên ứng dụng (có phiên xác thực Supabase JWT còn hiệu lực).
2. Thiết bị đang có kết nối Internet ổn định.
3. Tài khoản người dùng đã có ít nhất **1 ví hoạt động** và danh sách **danh mục (thu/chi) hoạt động**.
4. Người dùng mở màn hình **Trợ thủ AI** thông qua nút vuông nằm phía trên nút `(+)` tại màn hình **Tổng quan**.

## 5. Result (Post-Condition)
- **Trường hợp thành công (Xác nhận lưu):**
  - Một hoặc nhiều giao dịch đã được người dùng xác nhận (trực tiếp trên thẻ hoặc sau khi sửa qua biểu mẫu) được ghi vào cơ sở dữ liệu SQLite cục bộ qua dịch vụ giao dịch (`TransactionService` với `source = 'chat'`, hoặc `TransferService` nếu người dùng xác nhận chuyển ví ở Q6).
  - Các bản ghi mới được đánh dấu `dirty = 1` để tự động đồng bộ lên Supabase theo `user_id`.
  - Ứng dụng phát sự kiện làm mới (`notifyDataChanged()`), cập nhật lại số dư ví, tiến độ ngân sách (F04) và báo cáo (F05); thẻ nháp trong chat chuyển trạng thái **"Đã thêm"** (khóa thao tác xác nhận lại).
- **Trường hợp hủy/bỏ:**
  - Người dùng bấm **`Bỏ`** trên thẻ nháp hoặc xác nhận thoát màn hình khi còn thẻ chưa lưu → không có giao dịch nào được ghi vào cơ sở dữ liệu.

## 6. Main Scenario
1. **Nhập/dán văn bản:** Người dùng gõ mô tả giao dịch bằng ngôn ngữ tự nhiên hoặc dán nội dung SMS/email ngân hàng vào ô nhập liệu (nút hành động tự chuyển từ icon Mic sang icon **Gửi**), sau đó bấm **Gửi**.
2. **Kiểm tra & che thông tin nhạy cảm tại Frontend (On-device PII Masking):**
   - Ứng dụng chuẩn hóa văn bản đầu vào, kiểm tra tính hợp lệ cơ bản (không trống, không vượt quá 1.000 ký tự).
   - Ứng dụng **che dữ liệu nhạy cảm ngay trên máy** trước khi rời thiết bị: rút gọn dãy chữ số giống số tài khoản/số thẻ chỉ giữ 4 số cuối; xóa các dòng/cụm chứa số dư tài khoản và số điện thoại.
   - Hiển thị tin nhắn người dùng và trạng thái đang xử lý trên màn hình chat.
3. **Phân tích & trích xuất giao dịch (AI Extraction & Validation):**
   - Ứng dụng gửi gói tin gồm: **văn bản đã che** (không gửi lịch sử giao dịch DB), **danh sách tên ví**, **danh sách tên danh mục hoạt động** và **ngày hiện tại (UTC+7)** kèm Supabase JWT tới Supabase Edge Function.
   - Edge Function xác thực JWT, kiểm tra hạn mức ngày, gọi **Gemini LLM** với ràng buộc Structured JSON và quy tắc chống chèn lệnh (Q8).
   - Hệ thống hậu kiểm kết quả trả về: đúng khuôn JSON, số tiền là số nguyên dương (`Vnd`) và **xuất hiện/truy xuất khớp được trong văn bản gốc đã nhập** (chống bịa), ngày hợp lệ (`YYYY-MM-DD`, không vượt quá hôm nay; mặc định hôm nay nếu không nêu), danh mục thuộc danh sách hiện có, ví khớp tên hoặc gán ví mặc định; trả về danh sách gồm **1 hoặc nhiều khoản giao dịch nháp** kèm độ tin cậy.
4. **Kiểm tra trùng lặp & cảnh báo nghiệp vụ:**
   - Hệ thống so sánh từng khoản nháp với các giao dịch đã lưu trong SQLite (và các thẻ nháp khác trong cùng phiên) theo quy tắc **Trùng lặp Mức 1** *(cùng số tiền, cùng loại thu/chi, chênh lệch ngày ≤ 1 ngày)*; đồng thời kiểm tra dấu hiệu nghi chuyển ví (Q6) và số tiền bất thường (Q7).
   - Nếu không có cảnh báo bất thường, các thẻ nháp được đánh dấu sẵn sàng xác nhận.
5. **Hiển thị thẻ giao dịch nháp & xác nhận lưu vào DB:**
   - AI hiển thị câu phản hồi tóm tắt kèm **1 hoặc nhiều thẻ giao dịch nháp** ngay trong màn hình chat (hiển thị: tiêu đề/ghi chú, số tiền, chiều thu/chi, danh mục, ví, ngày giao dịch và trạng thái *"Chờ xác nhận"*).
   - Trên mỗi thẻ có nút **`Xác nhận`** và **`Bỏ`**; khi một tin nhắn tách ra **≥ 2 khoản**, hiển thị thêm nút **`Xác nhận tất cả`**.
   - Người dùng kiểm tra thông tin và bấm **`Xác nhận`** (đơn lẻ) hoặc **`Xác nhận tất cả`**.
   - Hệ thống gọi dịch vụ giao dịch để lưu vào SQLite (`source = 'chat'`, `dirty = 1`), kích hoạt đồng bộ và cập nhật trạng thái thẻ thành **"Đã thêm"**.

## 7. Alternative Scenarios

| Mã | Nhánh thay thế / Ngoại lệ | Xử lý của hệ thống |
|---|---|---|
| **AS-01** | **Mất kết nối mạng (Offline)** *(tại Pre-condition hoặc khi bấm Gửi)* | Khóa/vô hiệu hóa chức năng gửi văn bản và hiển thị thông báo yêu cầu kết nối mạng để sử dụng tính năng (gợi ý dùng nhập tay nếu đang ngoại tuyến). |
| **AS-02** | **Tin nhắn trống hoặc vượt độ dài tối đa (> 1.000 ký tự)** | Không gọi máy chủ; ô nhập hiển thị thông báo giới hạn độ dài để người dùng rút gọn (nút Gửi chỉ kích hoạt khi có nội dung hợp lệ). |
| **AS-03** | **Câu không chứa giao dịch hoặc chứa lệnh chèn (Prompt Injection — Q8)** | LLM xem toàn bộ văn bản nhập/dán (đặc biệt nội dung SMS/email) là dữ liệu thuần và bỏ qua mọi chỉ thị nhúng bên trong. Nếu không tìm thấy thông tin giao dịch hợp lệ, hệ thống không tạo thẻ nháp mà trả lời lịch sự kèm ví dụ cú pháp nhập mẫu. |
| **AS-04** | **Văn bản thiếu thông tin bắt buộc (ví dụ thiếu số tiền) — Hội thoại nhiều lượt (Multi-turn)** | Tại Bước 3, AI phản hồi đặt câu hỏi ngắn yêu cầu người dùng bổ sung thông tin còn thiếu ở lượt chat tiếp theo, giữ ngữ cảnh **chỉ cho giao dịch đang hỏi dở** (đã che PII) và ghép lại để kiểm tra chống bịa số tiền trên chuỗi đang dở này rồi tạo thẻ nháp. **Giới hạn cứng tối đa 3 lượt hỏi bổ sung** cho mỗi giao dịch đang dở; sau 3 lượt vẫn thiếu thông tin thì đóng ngữ cảnh hỏi dở, dừng hỏi và gợi ý người dùng nhập lại câu đầy đủ hoặc mở biểu mẫu nhập tay. |
| **AS-05** | **Gemini lỗi, quá thời gian chờ (timeout 30s), trả sai khuôn JSON hoặc số tiền bịa (không khớp chữ gốc)** | Tại Bước 3, hệ thống hủy kết quả từ LLM và tự động **chuyển sang bộ quy tắc (regex + khớp từ khóa) chạy trên máy** để trích xuất thông tin cơ bản (gắn cờ độ tin cậy thấp trên thẻ nháp để người dùng kiểm tra kỹ). Nếu bộ quy tắc cũng không tách được số tiền hợp lệ thì thông báo lỗi và gợi ý thử lại hoặc nhập tay. |
| **AS-06** | **Vượt hạn mức gọi AI trong ngày (> 100 lượt/người dùng/ngày)** | Edge Function trả mã lỗi vượt hạn mức (HTTP 429). Ứng dụng thông báo người dùng đã hết lượt phân tích AI trong ngày và gợi ý sử dụng nhập giao dịch thủ công. |
| **AS-07** | **Nghi trùng lặp Mức 1** *(Bước 4)* | Khi phát hiện giao dịch đã lưu trong DB (hoặc thẻ nháp khác trong phiên) có cùng số tiền, cùng loại thu/chi và lệch ngày ≤ 1 ngày, hệ thống **không tự xóa** mà gắn nhãn cảnh báo **"Có thể trùng"** kèm thông tin giao dịch nghi trùng trên thẻ nháp. Người dùng tự chọn **`Vẫn xác nhận`** hoặc **`Bỏ`**. |
| **AS-08** | **Nghi chuyển tiền giữa các ví của chính người dùng (Q6)** *(Bước 4–5)* | Khi văn bản có dấu hiệu chuyển tiền nội bộ giữa 2 ví (ví dụ *"chuyển 2 triệu từ VCB sang MoMo"*), hệ thống **không tự tạo thành chuyển ví** mà hiển thị tùy chọn hỏi lại người dùng chọn loại **`Chi`**, **`Thu`** hay **`Chuyển ví`**. Nếu chọn `Chuyển ví`, yêu cầu chọn ví nguồn và ví đích khác nhau (chỉ khả dụng khi người dùng có ≥ 2 ví hoạt động) rồi lưu qua `TransferService`. |
| **AS-09** | **Số tiền bất thường (Q7)** *(Bước 4–5)* | Nếu số tiền trích xuất **lớn hơn 10 lần giá trị trung bình** của danh mục đó *(áp dụng khi danh mục đã có lịch sử tối thiểu 3 giao dịch)*, thẻ nháp hiển thị cảnh báo số tiền lớn bất thường và yêu cầu **xác nhận 2 bước** (hộp thoại xác nhận lại số tiền) trước khi lưu vào DB. |
| **AS-10** | **Ngày giao dịch trích xuất ở tương lai** *(Bước 3)* | Theo quy tắc nghiệp vụ hiện hành (`occurredOn <= today`), hệ thống không cho lưu ngày tương lai: gán cảnh báo và đưa ngày về hôm nay (hoặc nhắc người dùng chỉnh lại ngày hợp lệ trong form sửa). |
| **AS-11** | **Người dùng chỉnh sửa thẻ nháp trước khi lưu** *(Bước 5)* | Người dùng chạm vào thẻ nháp (hoặc nút **`Sửa`**) → mở biểu mẫu/sheet chỉnh sửa đầy đủ đã điền sẵn dữ liệu (số tiền, loại thu/chi, danh mục, ví, ngày, ghi chú). Khi người dùng bấm **Lưu** và vượt qua kiểm tra hợp lệ, giao dịch được ghi vào DB (`source = 'chat'`) và thẻ tương ứng trong chat cập nhật thành **"Đã thêm"**. |
| **AS-12** | **Người dùng bấm `Bỏ` thẻ nháp hoặc thoát màn hình khi còn thẻ chưa xác nhận** *(Bước 5)* | Bấm **`Bỏ`**: thẻ chuyển trạng thái **"Đã bỏ"** và không lưu vào DB. Bấm quay lại (`←`) khi vẫn còn ít nhất 1 thẻ ở trạng thái *"Chờ xác nhận"*: hiển thị hộp thoại cảnh báo *"Bạn còn X giao dịch nháp chưa xác nhận, thoát sẽ hủy các giao dịch này"* để người dùng chọn **Ở lại** hoặc **Thoát**. |

## 8. Non-Functional Constraints

1. **Hiệu năng & Độ trễ (Performance / SLA):**
   - Thời gian phản hồi trung bình cho mỗi lượt phân tích AI: **≤ 10 giây**.
   - Thời gian chờ tối đa (timeout): **30 giây** trước khi tự động chuyển sang bộ quy tắc dự phòng (fallback) trên máy.
2. **Bảo mật & Quyền riêng tư (Security & Privacy):**
   - **Che PII tại thiết bị (FE):** Số tài khoản/thẻ phải được rút gọn còn 4 số cuối; số dư tài khoản và số điện thoại phải được loại bỏ hoàn toàn trước khi truyền qua mạng.
   - **Tối thiểu hóa dữ liệu:** Chỉ gửi văn bản đã che (hoặc chuỗi đang hỏi dở tối đa 3 lượt đã che), danh sách tên ví, tên danh mục và ngày hiện tại; **tuyệt đối không gửi lịch sử giao dịch DB** lên LLM.
   - **Bảo mật máy chủ & khóa API:** `GEMINI_API_KEY` chỉ lưu trong **Supabase Secrets**, không nhúng trong mã nguồn client hay file build. Supabase Edge Function bắt buộc xác thực **Supabase Auth JWT** hợp lệ.
   - **Nhật ký máy chủ (Zero-content Logging):** Edge Function không ghi nội dung văn bản người dùng vào log; chỉ ghi mã lỗi, độ trễ và số lượt gọi phục vụ vận hành.
3. **An toàn AI & Toàn vẹn dữ liệu (AI Safety & Data Integrity):**
   - **Ràng buộc khuôn đầu ra:** Phản hồi LLM phải khớp JSON Schema; số tiền là số nguyên dương `Vnd` (`1 ≤ amount ≤ 99_999_999_999`), ngày đúng định dạng `YYYY-MM-DD` (UTC+7), `categoryId` thuộc danh mục đang hoạt động.
   - **Chống bịa đặt (Grounding):** Mọi số tiền do AI trả về phải đối chiếu truy xuất khớp được với con số trong văn bản gốc (hoặc chuỗi lượt đang hỏi dở); không khớp thì hủy kết quả AI và chạy bộ quy tắc.
   - **Chống chèn lệnh (Prompt Injection — Q8):** Tách biệt chỉ thị hệ thống và dữ liệu người dùng; nội dung văn bản/SMS chỉ được xử lý như dữ liệu thô.
   - **Bất biến không tự ghi (Q1):** Mọi giao dịch đều phải qua bước xác nhận tường minh của người dùng.
4. **Giới hạn sử dụng (Quota & Rate Limiting):**
   - Độ dài tối đa đầu vào: **1.000 ký tự / tin nhắn**.
   - Hạn mức gọi AI: **100 lượt / người dùng / ngày** (kiểm soát phía Supabase Edge Function theo `user_id`).
   - Giới hạn hội thoại bổ sung (multi-turn): **tối đa 3 lượt** cho 1 giao dịch đang hỏi dở.
5. **Đồng bộ & Kiến trúc (Sync & Maintainability):**
   - Tuân thủ kiến trúc Offline-First + Modular Monolith hiện tại: ghi giao dịch qua `TransactionsApi`/`TransactionService` (`source = 'chat'`, không sửa ràng buộc `CHECK` bảng `transactions`), tự động gán `dirty = 1` và đồng bộ lên Supabase dưới lớp bảo vệ RLS theo `user_id`.
   - Giao diện tuân thủ hệ thiết kế hiện hành (Emerald + Slate), tương thích đa nền tảng **Android / iOS / Web**.
6. **Khả năng hiểu ngôn ngữ (Language Support):**
   - Hỗ trợ tiếng Việt có dấu và không dấu, cách viết tắt tiền tệ phổ biến tại Việt Nam (`k`, `nghìn`, `ngàn`, `tr`, `triệu`, `củ`, `1tr5`, `50.000đ`, `150,000VND`...) và cấu trúc tin nhắn/email biến động số dư của các ngân hàng phổ biến tại Việt Nam.
