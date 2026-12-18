# 21 – Dữ liệu mẫu và kịch bản demo

> Tài liệu này dành cho cả nhóm. Dữ liệu mẫu giúp (1) kiểm thủ công mọi tính năng với số liệu biết trước, (2) demo cho giảng viên trong 5–7 phút, (3) đo hiệu năng.
> Mọi số trong tài liệu được chạy thử bằng SQLite thật với `0001_init.sql` (script `build_seed.py`). Tệp dữ liệu: `seed/seed-demo.sql`. Tệp sinh dữ liệu hiệu năng: `seed/gen-perf.py`.

---

## 1. Nguyên tắc

- **REQ-SEED-01** Dữ liệu mẫu **neo vào ngày giả định `2026-11-26` (thứ Năm)**, múi giờ UTC+7. Tất cả ngày trong dữ liệu tính tương đối từ ngày này.
- **REQ-SEED-02** Dữ liệu mẫu nạp vào **cơ sở dữ liệu đã chạy migration** (hạng mục mặc định đã có). Không chèn lại hạng mục.
- **REQ-SEED-03** Dữ liệu mẫu dùng id cố định dễ đọc (`w_cash`, `n1`, `b_food`…) để test và tài liệu tham chiếu được.
- **REQ-SEED-04** Số liệu tháng 11 và tháng 10 của dữ liệu mẫu **trùng với bộ dữ liệu của F05** (tháng 11: chi 3.900.000, thu 17.000.000; tháng 10: chi 3.000.000, thu 15.000.000), nên các TC của F05 và AC-NAV-04 đối chiếu được.
- **REQ-SEED-05** Nếu demo vào ngày thật khác 26/11/2026, **phải** dùng đồng hồ giả (PRP-13) hoặc đặt ngày giả của máy ảo. Nếu không, "tháng này" sẽ trống và số liệu trong tài liệu này không còn khớp.

## 2. Nội dung dữ liệu mẫu

### 2.1 Ví (3)

| id | Tên | Loại | Số dư ban đầu | Số dư hiện tại (tính từ giao dịch) |
|---|---|---|---|---|
| `w_cash` | Tiền mặt | cash | 2.500.000đ | **500.000đ** |
| `w_vcb` | Vietcombank | bank | 5.000.000đ | **32.800.000đ** |
| `w_momo` | MoMo | e_wallet | 1.000.000đ | **300.000đ** |
| | | | **Tổng số dư** | **33.600.000đ** |

Ví mặc định (`default_wallet_id`): `w_cash`.

### 2.2 Giao dịch

| id | Ngày | Loại | Hạng mục | Ví | Số tiền | Ghi chú | Thẻ |
|---|---|---|---|---|---|---|---|
| n1 | 05/11 | thu | Lương | `w_vcb` | 15.000.000 | Lương tháng 11 | |
| n2 | 18/11 | thu | Lương | `w_vcb` | 2.000.000 | Lương làm thêm giờ | |
| n3 | 02/11 | chi | Ăn uống | `w_cash` | 1.000.000 | Đi chợ đầu tháng | |
| n4 | 26/11 | chi | Ăn uống | `w_vcb` | 1.400.000 | Liên hoan nhóm | bạn bè |
| n5 | 10/11 | chi | Di chuyển | `w_momo` | 300.000 | Xe công nghệ | đi làm |
| n6 | 21/11 | chi | Giải trí | `w_vcb` | 700.000 | Xem phim và chơi game | bạn bè |
| n7 | 12/11 | chi | Hóa đơn & tiện ích | `w_vcb` | 500.000 | Internet và điện thoại | |
| o1 | 05/10 | thu | Lương | `w_vcb` | 15.000.000 | Lương tháng 10 | |
| o2 | 03/10 | chi | Ăn uống | `w_cash` | 2.000.000 | Ăn uống tháng 10 | |
| o3 | 15/10 | chi | Di chuyển | `w_momo` | 400.000 | Xe công nghệ | |
| o4 | 20/10 | chi | Giải trí | `w_vcb` | 600.000 | Giải trí cuối tuần | |
| t_out / t_in | 12/11 | chuyển | – | `w_vcb` → `w_cash` | 1.000.000 | Rút tiền mặt (cặp `p_seed1`) | |
| x1 | 15/11 | chi | Ăn uống | `w_cash` | 999.999 | Nhập nhầm (**đã xóa mềm**) | |

Tổng: 14 dòng, trong đó 1 dòng đã xóa mềm (x1) và 2 dòng là một cặp chuyển tiền.

### 2.3 Thẻ (2)
`bạn bè` (n4, n6), `đi làm` (n5).

### 2.4 Ngân sách (3, đều theo tháng)

| id | Hạng mục | Hạn mức | Đã chi tháng 11 | % | Trạng thái |
|---|---|---|---|---|---|
| `b_food` | Ăn uống | 3.000.000 | 2.400.000 | **80** | **Cảnh báo** (đúng ngưỡng 80%) |
| `b_ent` | Giải trí | 500.000 | 700.000 | **140** | **Vượt** |
| `b_trans` | Di chuyển | 600.000 | 300.000 | **50** | Bình thường |

Không có dòng `budget_alerts` nào: nên **thêm một giao dịch Ăn uống mới sẽ kích hoạt cảnh báo** (cảnh báo vẫn chưa được ghi dù đã ở mức 80%, vì cảnh báo chỉ sinh từ thay đổi giao dịch, DEC-47).

### 2.5 Giao dịch định kỳ (3)

| id | Tên | Số tiền | Tần suất | Chế độ | `next_due_on` | Tình trạng ngày 26/11 |
|---|---|---|---|---|---|---|
| `r_rent` | Tiền nhà (Nhà ở) | 3.000.000 | tháng | remind, nhắc trước 2 ngày | 28/11 | **Còn 2 ngày** (hiện ở "Cần xử lý") |
| `r_elec` | Tiền điện (Hóa đơn & tiện ích) | 450.000 | tháng | remind, nhắc trước 1 ngày | 20/11 | **Quá hạn 6 ngày** |
| `r_nflx` | Netflix (Giải trí) | 180.000 | tháng | **auto** | 25/11 | Sẽ được **sinh tự động khi mở app lần đầu** (đến hạn hôm qua) |

### 2.6 Mục tiêu tiết kiệm (3, đều theo tháng)

| id | Tên | Mục tiêu | Hạn | Đã có | % | Cần mỗi tháng | Ghi chú |
|---|---|---|---|---|---|---|---|
| `g_laptop` | Mua laptop | 30.000.000 | 26/05/2027 | 6.000.000 | 20 | **4.000.000** | còn 6 kỳ tháng |
| `g_dalat` | Du lịch Đà Lạt | 5.000.000 | 31/01/2027 | 1.500.000 | 30 | **1.166.667** | còn 3 kỳ tháng; có một lần rút 500.000 |
| `g_bike` | Mua xe đạp | 2.000.000 | 31/12/2026 | 2.000.000 | 100 | – | **Đã đạt** (30/10/2026) |

Khoản nạp/rút: laptop 3.000.000 (30/09) + 3.000.000 (31/10); Đà Lạt nạp 2.000.000 (15/10), rút 500.000 (10/11); xe đạp nạp 1.200.000 (15/07) + 800.000 (30/10).

### 2.7 Cài đặt
`onboarded='1'`, `default_wallet_id='w_cash'`, `budget_alerts_enabled='1'`, `bill_reminders_enabled='1'`, `reminder_hour='9'`.

## 3. Số liệu mong đợi

### 3.1 Ngay sau khi nạp, **trước** lần mở app đầu tiên (chưa chạy bù định kỳ)

| Chỉ số | Giá trị |
|---|---|
| Tổng số dư | 33.600.000đ |
| Tháng 11: thu / chi / còn lại | 17.000.000 / 3.900.000 / 13.100.000 |
| Tháng 10: thu / chi | 15.000.000 / 3.000.000 |
| Chi tháng 11 theo hạng mục | Ăn uống 2.400.000; Giải trí 700.000; Hóa đơn & tiện ích 500.000; Di chuyển 300.000 |
| So sánh tháng 11 với tháng 10 | Chi +30%; thu +13% (công thức làm tròn của F05) |
| Tỷ trọng chi | Ăn uống 61,5%; Giải trí 17,9%; Hóa đơn & tiện ích 12,8%; Di chuyển 7,7% |

### 3.2 Sau lần mở app đầu tiên (chạy bù định kỳ)
Quy tắc `r_nflx` sinh **1 giao dịch** Giải trí 180.000đ ngày 25/11 (ví `w_vcb`, nguồn `recurring`). Hai quy tắc `remind` **không** sinh giao dịch (chờ "Đã trả").

| Chỉ số | Giá trị |
|---|---|
| Tháng 11 chi | **4.080.000** (3.900.000 + 180.000) |
| Giải trí tháng 11 | 880.000, **176%** hạn mức 500.000 (vẫn "Vượt") |
| Số dư `w_vcb` | 32.620.000 |
| Tổng số dư | 33.420.000 |
| Mở app lần hai ngay sau đó | **Không** sinh thêm giao dịch (khóa duy nhất, REQ-NFR-03) |

### 3.3 Sau khi bấm "Đã trả" cho `r_rent`
Sinh giao dịch Nhà ở 3.000.000 ngày `min(28/11, hôm nay) = 26/11` (DEC-27, BR-F06-10). Chi tháng 11 thành 7.080.000; `r_rent` dời sang 28/12.

(Các số trong 3.2 và 3.3 là suy ra từ spec F06; nếu Claude Code cho số khác, kiểm lại spec F06 trước khi coi là lỗi.)

## 4. Cách nạp dữ liệu mẫu

| Cách | Khi nào dùng |
|---|---|
| **Màn "Công cụ dev"** (PRP-13): nút "Nạp dữ liệu mẫu", "Đặt hôm nay = 26/11/2026" | Cách khuyến nghị, chờ nhóm duyệt PRP-13 |
| Chạy `seed-demo.sql` vào tệp cơ sở dữ liệu trên máy ảo bằng `adb` và công cụ `sqlite3` | Khi chưa có PRP-13 |
| Nhập tay các giao dịch ở mục 2.2 | Phương án cuối, tốn công, ngày phải đúng theo đồng hồ giả |

Trước khi nạp: **xóa dữ liệu app** (hoặc cài mới) để cơ sở dữ liệu chỉ có dữ liệu của migration. Nạp hai lần sẽ lỗi trùng khóa; đó là hành vi mong muốn.

Kiểm tra nhanh sau khi nạp (chạy trên cơ sở dữ liệu):
```sql
SELECT COUNT(*) FROM transactions;                          -- 14
SELECT COUNT(*) FROM transactions WHERE deleted_at IS NOT NULL;  -- 1
SELECT COUNT(*) FROM wallets;                               -- 3
SELECT COUNT(*) FROM recurring_rules;                       -- 3
```

## 5. Kịch bản demo 5–7 phút

Chuẩn bị: nạp dữ liệu mẫu, đặt hôm nay = 26/11/2026, bật quyền thông báo, đưa app về SCR-02. Người trình bày: nhóm chia vai (mỗi người 1 phần). Thời lượng dự kiến.

| # | Thời gian | Người nói/làm | Việc làm | Thấy gì | Nỗi đau giải quyết |
|---|---|---|---|---|---|
| 1 | 0:00–0:30 | A | Mở app → SCR-02 | Tổng số dư 33.420.000 (sau chạy bù), thu/chi tháng 11, ngân sách cần chú ý (Giải trí vượt, Ăn uống 80%), hóa đơn sắp đến | Nhìn nhanh tình hình tháng |
| 2 | 0:30–1:30 | B | Chạm `− Chi`, chọn Ăn uống, nhập 50.000 và Lưu | Giao dịch mới ở "gần đây"; Ăn uống lên **81%** | Ghi chi tiêu nhanh (REQ-NFR-01) |
| 3 | 1:30–2:00 | B | Chạm giao dịch vừa thêm → **Xóa** → bấm **Hoàn tác** trong 5 giây | "Đã xóa giao dịch · Hoàn tác"; sau khi hoàn tác giao dịch trở lại, % vẫn 81 (nếu chỉ xóa, % về 80) | An toàn khi bấm nhầm |
| 4 | 2:00–3:00 | C | Tab Ngân sách → Giải trí → xem 176% → sửa hạn mức | Thanh đỏ + chữ "Vượt"; số tiền vượt | Kiểm soát chi tiêu |
| 5 | 3:00–4:00 | D | Tab Báo cáo (tháng 11) | Biểu đồ tròn theo hạng mục, so với tháng 10, cột tuần; chạm lát Ăn uống → danh sách đã lọc | Hiểu tiền đi đâu |
| 6 | 4:00–5:00 | E | Thêm → Giao dịch định kỳ → "Tiền nhà" → **Đã trả** | Sinh giao dịch 3.000.000; quy tắc dời sang 28/12 | Không quên hóa đơn |
| 7 | 5:00–6:00 | F | Thêm → Mục tiêu → "Mua laptop" → nạp 4.000.000 | % tăng 20 → 33; "cần mỗi tháng" tính lại | Giữ động lực tiết kiệm |
| 8 | 6:00–6:30 | A | Thêm → Chuyển tiền: từ Vietcombank sang MoMo 1.000.000 | Tổng số dư không đổi; báo cáo không tính vào thu/chi | Quản lý nhiều ví |
| 9 | 6:30–7:00 | Cả nhóm | Chốt: "7 tính năng cơ bản chạy ngoại tuyến" | – | – |

Quy tắc demo:
- **Không** có bước nào cần mạng. Bật chế độ máy bay trước khi vào để chứng minh offline.
- Mỗi người **tập trước** phần của mình với đúng dữ liệu mẫu; ở bước 3 phải bấm Hoàn tác trước khi thanh thông báo tắt sau 5 giây (DEC-31: không hoàn tác được sau đó).
- Nếu một bước lỗi, nói "đã có trong danh sách lỗi" và đi tiếp; không sửa trực tiếp trên sân khấu.
- Các tính năng nâng cao (OCR, chat AI, giọng nói…) **không** thuộc phạm vi tài liệu này.

## 6. Dữ liệu đo hiệu năng

`seed/gen-perf.py N` sinh N giao dịch chi/thu rải từ 01/01/2025 đến 25/11/2026 (xác định, cùng N cho cùng kết quả: kiểm bằng mã băm hai lần chạy). Ví dụ:

```
python3 seed/gen-perf.py 5000  > perf5000.sql
python3 seed/gen-perf.py 10000 > perf10000.sql
```

- Nạp **sau** `seed-demo.sql`. Id bắt đầu bằng `perf_`.
- Dùng cho REQ-NFR-05 (cuộn danh sách 5.000 giao dịch; mở báo cáo tháng với 10.000 giao dịch).
- **Không** dùng để đối chiếu số liệu: dữ liệu này làm thay đổi mọi tổng tháng 10 và 11.
- Đã thử: N = 5.000 cho 5.000 dòng, ngày từ 2025-01-01 đến 2026-11-25, nạp được vào SQLite thật cùng `seed-demo.sql` không vi phạm ràng buộc.

## 7. Bảo trì dữ liệu mẫu

- Khi spec đổi số liệu mẫu (ví dụ thêm hạng mục, đổi quy tắc làm tròn), **sửa `seed-demo.sql` và mục 3 cùng lúc**, rồi chạy lại script kiểm để cập nhật số.
- Số liệu mong đợi ở mục 3 là nguồn cho test thủ công TC-FLOW và AC-NAV-04; sai ở đây làm sai kiểm thử.
- Không đặt dữ liệu thật của thành viên vào dữ liệu mẫu.
