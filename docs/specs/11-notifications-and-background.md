# 11 – Thông báo và xử lý nền

> Tài liệu này dành cho Claude Code. Nó mô tả phần `infra` cài đặt hai cổng thông báo (`BudgetNotifier` của F04, `ReminderScheduler` của F06), quyền Android, thời điểm chạy bù định kỳ, và cách kiểm thử.
> Thư viện thông báo **chưa được duyệt** (PRP-03). Mọi tên thư viện dưới đây chỉ là gợi ý; chọn thật ở `30-implementation-plan.md` sau khi nhóm đồng ý.

---

## 1. Phạm vi và nguyên tắc

- **REQ-NTF-01** App chạy **offline**, không có máy chủ. Thông báo là thông báo **cục bộ** (local). Không có push từ xa.
- **REQ-NTF-02** `logic` chỉ biết các cổng (interface). Chỉ `infra` mới biết thư viện thông báo, và chỉ chỗ ghép (`src/config/composition.ts`, PRP-10) truyền bản cài đặt vào (quy tắc phụ thuộc 4).
- **REQ-NTF-03** Thông báo là **phần phụ**: lỗi gửi/lên lịch thông báo không bao giờ làm hỏng việc ghi dữ liệu. `logic` bắt lỗi của cổng và ghi nhật ký (F04 TC-F04-57).
- **REQ-NTF-04** Dữ liệu là nguồn sự thật, thông báo chỉ là bản sao. Mất toàn bộ thông báo đã lên lịch (ví dụ máy khởi động lại) không làm mất dữ liệu; lần mở app tiếp theo lập lại lịch (§6).
- Không có tác vụ nền chạy khi app đóng ở bản này. Việc "chạy bù" xảy ra khi người dùng mở app hoặc đưa app về foreground (§5). Đây là quyết định có chủ ý (DEC-50, DEC-54) để tránh phụ thuộc vào Doze và thư viện tác vụ nền.

## 2. Hai cổng và bản cài đặt

### 2.1 `BudgetNotifier` (F04)

```ts
interface BudgetNotice {
  budgetId: Id; level: 'warn' | 'over'; categoryName: string; period: 'week' | 'month';
  periodStart: IsoDate; spent: Vnd; limit: Vnd; percent: number;
}
interface BudgetNotifier { notifyBudget(n: BudgetNotice): Promise<void> }
```

Bản cài đặt `infra`:
- **REQ-NTF-10** Gửi **ngay** (không lên lịch) một thông báo hệ thống. Khóa định danh `budget:{budgetId}:{periodStart}:{level}`; gửi lại cùng khóa thì **thay thế**, không tạo thêm.
- **REQ-NTF-11** Nếu `settings.budget_alerts_enabled = '0'` hoặc app **đang ở foreground** → không gửi thông báo hệ thống (người dùng đã thấy cảnh báo trên màn hình, F04 §UI). Hàm trả về bình thường.
- **REQ-NTF-12** Nếu chưa có quyền thông báo (§3) → không gửi, không lỗi.
- Nội dung (tiếng Việt, dùng định dạng ở `10-navigation-and-ui.md` §6):

| `level` | Tiêu đề | Nội dung (ví dụ) |
|---|---|---|
| `warn` | `Sắp hết ngân sách {categoryName}` | `Đã chi 2.450.000đ trên 3.000.000đ (81%).` |
| `over` | `Vượt ngân sách {categoryName}` | `Đã chi 3.600.000đ trên 3.000.000đ (120%).` |

- Dữ liệu kèm thông báo: `{ type: 'budget', budgetId }` (deep link `10` §4).
- Kênh Android: `budget-alerts` (§4).

### 2.2 `ReminderScheduler` (F06)

```ts
interface ReminderPlan { key: string; fireOn: IsoDate; hour: number; title: string; body: string }
interface ReminderScheduler { replaceAll(plans: ReminderPlan[]): Promise<void> }
```

Bản cài đặt `infra`:
- **REQ-NTF-20** `replaceAll(plans)` là thao tác **thay toàn bộ**: hủy mọi thông báo nhắc hóa đơn đã lên lịch trước đó (nhận biết bằng tiền tố khóa `bill:`), rồi lên lịch lại theo `plans`. Gọi với danh sách rỗng = hủy hết.
- **REQ-NTF-21** Mỗi `plan` thành một thông báo lên lịch lúc `fireOn` + `hour:00` giờ địa phương (UTC+7 trong phạm vi đồ án). Khóa định danh = `plan.key` (`bill:{ruleId}:{dueOn}`).
- **REQ-NTF-22** Bỏ qua (không lên lịch, không lỗi) các `plan` có thời điểm bắn đã qua so với `Clock` lúc gọi. (`buildReminderPlans` đã lọc, `infra` kiểm tra lần nữa phòng lệch giờ.)
- **REQ-NTF-23** Giới hạn: `logic` đã cắt tối đa **50** kế hoạch (BR-F06-16). `infra` **không** tự thêm giới hạn; nếu thư viện/hệ thống từ chối lên lịch một thông báo, ghi nhật ký và đi tiếp các thông báo còn lại.
- **REQ-NTF-24** Không có quyền thông báo → hủy hết thông báo cũ rồi **không** lên lịch gì; trả về bình thường.
- **REQ-NTF-25** Idempotent: gọi hai lần liên tiếp với cùng `plans` cho kết quả cuối cùng như gọi một lần (không nhân đôi thông báo).
- Dữ liệu kèm thông báo: `{ type: 'bill', ruleId, dueOn }`, suy ra từ `key`.
- Kênh Android: `bill-reminders` (§4).
- Nội dung `title`/`body` do `logic` dựng (F06 §UI), `infra` chỉ chuyển nguyên.

## 3. Quyền thông báo Android (REQ-NTF-30..34)

- **REQ-NTF-30** Android 13 trở lên (API 33+) cần quyền `POST_NOTIFICATIONS` lúc chạy. Android 12 trở xuống không cần xin.
- **REQ-NTF-31** **Không xin quyền khi mở app lần đầu.** Chỉ xin vào lúc cần, theo thứ tự:
  1. Khi người dùng lần đầu **tạo quy tắc định kỳ chế độ `remind`** (F06), hoặc
  2. Khi người dùng **bật công tắc** thông báo ở SCR-04, hoặc
  3. Khi người dùng lần đầu **tạo ngân sách** (F04).
  Mỗi lần xin kèm một câu giải thích trước ("Để nhắc bạn khi sắp hết ngân sách/đến hạn hóa đơn").
- **REQ-NTF-32** Người dùng từ chối → app **hoạt động đầy đủ** trừ việc không có thông báo hệ thống. Cảnh báo trong app (thanh tiến độ, nhãn "Đến hạn") vẫn hiện.
- **REQ-NTF-33** Từ chối "không hỏi lại" → ở SCR-04 hiện dòng "Thông báo đang bị tắt trong cài đặt máy" và nút mở cài đặt hệ thống của app.
- **REQ-NTF-34** Hàm `ensurePermission(): Promise<'granted'|'denied'|'blocked'>` nằm ở `infra`; `logic` và `ui` chỉ dùng kết quả ba giá trị này, không biết API hệ thống.
- Không cần quyền đặt báo thức chính xác (`SCHEDULE_EXACT_ALARM`): nhắc hóa đơn chấp nhận lệch vài phút (REQ-NTF-40).

## 4. Kênh thông báo Android (REQ-NTF-35)

| Mã kênh | Tên hiển thị | Mức quan trọng | Dùng cho |
|---|---|---|---|
| `budget-alerts` | Cảnh báo ngân sách | Cao (có âm thanh) | `BudgetNotifier` |
| `bill-reminders` | Nhắc hóa đơn | Cao (có âm thanh) | `ReminderScheduler` |

Kênh được tạo khi khởi động app (bước 3 của `10` §3), tạo lại nhiều lần không sao. Người dùng có thể tắt từng kênh trong cài đặt hệ thống mà app không cần xử lý thêm.

## 5. Chạy bù khi mở app (REQ-NTF-40..)

### 5.1 Khi nào chạy
**REQ-NTF-41** Chạy `recurring.processDue()` (F06 §Logic) vào các thời điểm:
1. Sau khi khởi động xong (bước 5 của `10` §3).
2. Mỗi lần app chuyển từ nền (background) về foreground, **nếu** `Clock.today()` khác `settings.last_recurring_run_on` **hoặc** đã qua hơn 15 phút kể từ lần chạy gần nhất trong cùng phiên. (Tránh chạy liên tục khi người dùng chuyển app qua lại.)
3. Ngay sau khi tạo hoặc sửa một quy tắc định kỳ có `startOn ≤ today` (F06 quy định).

**REQ-NTF-42** `processDue()` chạy **không chặn UI**: màn hình hiện ngay, dữ liệu làm mới khi `onChanged` bắn. Hai lần gọi chồng nhau (ví dụ khởi động và foreground cùng lúc) phải được gộp thành một lần chạy (khóa trong tiến trình); lần gọi thứ hai chờ kết quả của lần đầu.

### 5.2 Sau khi chạy bù
Theo thứ tự (đã quy định ở F06 BR-F06-16 và DEC-50):
1. Ghi các giao dịch sinh ra (trước), rồi dời con trỏ `next_due_on` (sau).
2. `onChanged` của `transactions` bắn → `budgets` đánh giá cảnh báo cho **kỳ hiện tại** (DEC-47) → có thể gọi `BudgetNotifier.notifyBudget`.
3. `settings.set('last_recurring_run_on', today)`.
4. `refreshReminders()` → `ReminderScheduler.replaceAll(plans)`.

### 5.3 Đánh giá cảnh báo ngân sách
- Chỉ chạy khi có `onChanged` từ `transactions` (tạo/sửa/xóa/khôi phục), **không** có vòng quét định kỳ.
- Giao dịch có ngày thuộc kỳ cũ (nhập bù) **không** gửi thông báo (DEC-47).
- Ngân sách mới tạo hoặc đổi hạn mức: đánh giá ngay một lần (F04).

## 6. Lập lại lịch nhắc (REQ-NTF-50)

`refreshReminders()` được gọi (F06 BR-F06-16): sau mỗi lần chạy bù; sau tạo/sửa/tạm dừng/tiếp tục/xóa quy tắc; sau **Đã trả**/**Bỏ qua**; khi đổi `bill_reminders_enabled` hoặc `reminder_hour` ở SCR-04.

Ví dụ chuẩn (từ F06): hôm nay `2026-11-26 08:00`, quy tắc `r2` (tiền nhà, `remind`, nhắc trước 2 ngày, giờ 9, `next_due_on = 2026-11-28`) cho ra:

| Khóa | Bắn lúc |
|---|---|
| `bill:r2:2026-11-28` | `2026-11-26 09:00` |
| `bill:r2:2026-12-28` | `2026-12-26 09:00` |
| `bill:r2:2027-01-28` | `2027-01-26 09:00` |

## 7. Giới hạn và lưu ý hệ thống

| Vấn đề | Hệ quả | Cách app xử lý |
|---|---|---|
| Chế độ tiết kiệm pin / Doze | Thông báo lên lịch có thể trễ vài phút đến vài chục phút | Chấp nhận (không đặt báo thức chính xác). Nội dung thông báo ghi **ngày hạn**, không ghi "hôm nay" |
| Khởi động lại máy | Một số bản cài đặt thư viện/hãng máy **mất** thông báo đã lên lịch | Lần mở app sau lập lại lịch (§6). **OQ-11**: cần thử trên máy thật xem thông báo có tự khôi phục sau khi khởi động lại hay không; nếu không, ghi rõ giới hạn trong báo cáo |
| Người dùng "vuốt tắt" app | Một số hãng máy (Xiaomi, Oppo…) hủy thông báo lên lịch | Như trên; ghi vào OQ-11 danh sách máy đã thử |
| Đổi múi giờ máy | Thời điểm bắn lệch | Bỏ qua trong phạm vi đồ án (cố định UTC+7, DEC liên quan ở `00-overview.md`) |
| Quá nhiều thông báo lên lịch | Một số hệ thống giới hạn số thông báo chờ | `logic` giữ tối đa 50 (BR-F06-16); thư viện từ chối thì ghi nhật ký (REQ-NTF-23) |
| Thông báo ngân sách khi app tắt | **Không có** vì cảnh báo chỉ sinh khi có giao dịch ghi vào lúc app mở | Giao dịch định kỳ `auto` được ghi lúc mở app → cảnh báo bắn lúc đó. Ghi giới hạn này trong báo cáo đồ án |

## 8. Cách kiểm thử

### 8.1 Tự động (không cần máy)
- `logic` của F04 và F06 dùng **cổng giả** (`FakeNotifier`, `FakeScheduler`) ghi lại lời gọi; không cần Expo. Đã có trong TC-F04-40..57 và TC-F06-60..75.
- `infra` của thông báo **không** có kiểm thử tự động ở bản này (cần thiết bị); thay bằng kịch bản thủ công ở §8.2.

### 8.2 Thủ công trên máy Android thật (TC-NTF)

Chuẩn bị: cài bản build gần nhất; dùng dữ liệu mẫu ở `21-seed-and-demo.md`; hôm nay = ngày giả lập `2026-11-26` **không** dùng được trên máy thật, nên dùng **ngày thật** và tạo dữ liệu có ngày tương đối (ví dụ quy tắc đến hạn sau 1–2 ngày).

| Mã | Các bước | Kết quả mong đợi |
|---|---|---|
| TC-NTF-01 | Android 13+, cài mới, vào app, tạo ví, **chưa** tạo ngân sách | Không có hộp thoại xin quyền thông báo |
| TC-NTF-02 | Tạo ngân sách đầu tiên | Hiện lời giải thích rồi hộp thoại quyền; chọn Cho phép |
| TC-NTF-03 | Từ chối quyền, thêm giao dịch khiến ngân sách vượt 80% | Thanh tiến độ đổi màu ở SCR-40; **không** có thông báo hệ thống; không lỗi |
| TC-NTF-04 | Đã cho phép; đưa app về nền, mở lại, thêm giao dịch (app foreground) khiến vượt 80% | Chỉ cảnh báo trong app, **không** thông báo hệ thống (REQ-NTF-11) |
| TC-NTF-05 | Tạo quy tắc `remind` đến hạn sau 2 ngày, nhắc trước 2 ngày, giờ nhắc = giờ hiện tại + 2 phút | Đúng giờ nhận thông báo kênh "Nhắc hóa đơn" |
| TC-NTF-06 | Chạm thông báo ở TC-NTF-05 khi app đang **tắt** | App mở, vào SCR-60 và mở SCR-62 đúng khoản đó |
| TC-NTF-07 | Ở SCR-62 bấm "Đã trả" rồi quay lại thông báo cũ trong khay | Mở SCR-60, **không** mở SCR-62 (khoản đã trả), không lỗi |
| TC-NTF-08 | Tắt "Nhắc hóa đơn" ở SCR-04 | Mọi thông báo hóa đơn đã lên lịch bị hủy (kiểm trong cài đặt thông báo/ chờ đến giờ không còn nhận) |
| TC-NTF-09 | Bật lại, đổi giờ nhắc | Thông báo mới theo giờ mới, **không** nhận thêm theo giờ cũ |
| TC-NTF-10 | Khởi động lại máy khi còn thông báo chờ, không mở app | Ghi kết quả vào OQ-11 (có/không còn thông báo) |
| TC-NTF-11 | Mở app lần đầu sau khi khởi động lại | Thông báo được lập lại (REQ-NTF-50); kiểm tra bằng cách đợi tới giờ nhắc |
| TC-NTF-12 | Quy tắc `auto` đến hạn hôm qua, đóng app hẳn, mở lại | Giao dịch được sinh khi mở; nếu làm ngân sách vượt ngưỡng thì có cảnh báo (nếu app vẫn ở nền khi sinh) hoặc chỉ hiện trong app (foreground) |
| TC-NTF-13 | Tắt kênh "Cảnh báo ngân sách" trong cài đặt hệ thống | App không lỗi; không nhận thông báo kênh này |

Ghi lại kết quả theo mẫu ở `20-test-plan.md` §7, kèm **hãng máy và phiên bản Android**.

## 9. Câu hỏi mở và đề xuất liên quan

| Mã | Nội dung |
|---|---|
| PRP-03 | Chọn thư viện thông báo cục bộ (gợi ý: `expo-notifications`). Chưa thêm vào `package.json` cho đến khi nhóm đồng ý |
| OQ-11 | Thông báo lên lịch có sống sót sau khởi động lại máy trên các hãng máy của nhóm không (§7) |
| DEC-47, DEC-50, DEC-54 | Đánh giá cảnh báo chỉ ở kỳ hiện tại; thứ tự ghi/dời con trỏ; không bù ngược khi sửa lịch |
| DEC-63, DEC-64, DEC-65 | Xin quyền khi cần; không có tác vụ nền (chạy bù khi mở app); không thông báo hệ thống khi app đang ở foreground |
