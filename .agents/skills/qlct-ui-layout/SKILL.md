---
name: qlct-ui-layout
description: >-
  Quy chuẩn giao diện Modern Vietnamese Fintech Super-App, hệ màu Emerald + Slate, chống AI slop, bố cục màn hình và tái sử dụng UI Kit cho dự án QLCT.
  DÙNG KHI tạo mới hoặc chỉnh sửa màn hình, UI component, thanh điều hướng (Bottom Tabs, Stack Header, TabHeader, Fab), màu sắc, typography, spacing, biểu mẫu hiển thị, 4 trạng thái tải dữ liệu hoặc biểu đồ trong `app/**`, `src/shared/ui/**`, `src/modules/*/ui/**`.
  KHÔNG DÙNG KHI thiết kế cấu trúc module, đi dây dependency qua `composition.ts`/`ServicesContext.tsx` hay kiểm tra luật biên import `R1`–`R8` (chuyển sang `qlct-module-architecture`); hoặc khi viết công thức tiền tệ `Vnd`, ngày/kỳ `IsoDate`, validator nghiệp vụ, khóa `i18n`, truy vấn SQL `data/*Repo.ts` và unit test (chuyển sang `qlct-finance-domain`).
---

# QLCT UI & Layout Skill (Modern Fintech Super-App)

Skill này đảm bảo mọi màn hình React Native / Expo Router của ứng dụng QLCT đạt thẩm mỹ chuyên nghiệp của một sản phẩm Fintech thực thụ (tông Emerald tươi sắc nét + Slate trung tính sạch), chống triệt để cảm giác giao diện sinh tự động ("AI slop"), và đạt **0 mã màu hardcode**.

> **Cảnh báo chống tràn Context:** Tuyệt đối **KHÔNG** đọc toàn bộ file `docs/specs/GUI.md` (~627 KB). Khi cần đối chiếu điều hướng/màn hình, đọc `docs/specs/10-navigation-and-ui.md` hoặc chỉ tìm kiếm dòng tiêu đề (`# ` / `## `) trong `docs/specs/GUI.md`.

## Tài liệu tham chiếu bắt buộc (Progressive Disclosure)

Trước khi viết hoặc sửa bất kỳ mã JSX / `StyleSheet` nào, đọc đúng tài liệu cần thiết trong `references/`:

1. [`./references/color-and-layout-rules.md`](./references/color-and-layout-rules.md) — **Đọc khi thiết kế bố cục, điều hướng, màu sắc, chữ số hoặc biểu đồ:** quy định về Bottom Tab Bar, `TabHeader`, Stack Header, `Fab`, bảng token `colors`/`sizes`/`space`/`shadow`/`tabular`/`type`/`toneColor` từ `src/shared/theme.ts`, và bảng màu ví/hạng mục từ `src/core/palette.ts`.
2. [`./references/shared-ui-catalog.md`](./references/shared-ui-catalog.md) — **Đọc trước khi tạo bất kỳ component UI nào:** danh mục đầy đủ tất cả component xuất từ `src/shared/ui/`, `src/shared/Icon.tsx`, `src/shared/icons.ts` và bộ chọn nghiệp vụ (`WalletPicker`, `CategoryPicker`, `TagField`).

## 5 Quy tắc Thẩm mỹ Fintech (Chống AI Slop)

1. **Phân cấp Hero vs. Inset Grouped List (Cấm xếp chồng hộp đơn điệu):**
   - Mỗi màn hình tổng hợp chỉ có **tối đa 1 khối Hero nổi bật** (ví dụ thẻ Tổng tài sản nền `colors.primaryHero`, chữ `colors.onPrimary`, nhãn phụ `colors.onPrimaryMuted`, huy hiệu `colors.onPrimaryGlass`).
   - Các danh sách bên dưới (giao dịch theo ngày, hóa đơn, tiện ích, cài đặt) gom vào **Inset Card** bo góc `sizes.radiusCard`, viền mảnh `StyleSheet.hairlineWidth` màu `colors.surfaceContainerHigh`, phân tách dòng bên trong bằng `colors.surfaceContainerHighest` thay vì bọc từng dòng thành hàng chục thẻ rời rạc.
2. **Con số thẳng cột tuyệt đối (`tabular`):**
   - Mọi Text hiển thị tiền tệ, số dư, tỷ lệ `%` hoặc trục biểu đồ bắt buộc trải `...tabular` (`fontVariant: ['tabular-nums']` từ `@/shared/theme`) hoặc dùng `<AmountText />`, kèm `numberOfLines={1}` + `adjustsFontSizeToFit`.
3. **Tiết chế mảng màu đặc — Dùng Nền Tinted & Nắp trượt nhẹ mắt:**
   - Chỉ nút CTA chính (`Button variant="primary"`, `Fab`) và thẻ Hero dùng mảng màu đậm.
   - Thanh chuyển chế độ dùng `<Segmented />` (nắp trắng nổi trên rãnh `colors.surfaceContainer`), bộ lọc dùng `<Chip />` (nền `colors.secondaryContainer` + viền `colors.primary`), cảnh báo/lỗi/gợi ý đầu form bắt buộc dùng `<Banner tone="danger | warning | info | success" />`.
4. **Không đặt `Screen footer` dính đáy bên trong 5 Tab chính:**
   - Ở các màn hình nằm trong Bottom Tabs, thanh `footer` cố định sẽ đè sát lên Tab Bar gây bí bách. Đặt nút hành động phụ (như `+ Thêm`) gọn dưới dạng pill ở khe `right` của `<TabHeader />`, hoặc dùng `<Fab />` ở Tab 1 & Tab 2. Chỉ dùng `<Screen footer={...}>` cho màn hình con/modal trên Stack.
5. **Phân nhóm có chủ đích & Squircle `IconBadge`:**
   - Menu hoặc biểu mẫu dài trên 5 trường/mục phải chia thành các nhóm logic (ví dụ thẻ Hạng mục & Ví tách khỏi thẻ Ngày & Ghi chú). Không dùng đồng phục 1 màu icon cho cả trang menu; phối màu ngữ nghĩa (`colors.primary`, `colors.transfer`, `colors.warning`, `colors.success`) qua `<IconBadge />` dáng squircle.

## Quy trình triển khai UI bắt buộc (4 bước)

1. **Ghép từ UI Kit & Giữ cấu trúc file chuẩn:** Tái sử dụng triệt để `@/shared/ui`; mỗi màn hình hoặc component lớn mới đặt trong **1 file `PascalCase`** riêng và xuất qua `src/modules/<module>/ui/index.ts`.
2. **Zero Hardcode Màu & Chuỗi mới:** Chỉ dùng token từ `@/shared/theme` và `COLOR_PALETTE` từ `@/core/palette`; chuỗi giao diện mới thêm vào `src/core/i18n/vi.ts` và gọi `t('...')`. Không phân biệt trạng thái chỉ bằng màu (luôn kèm dấu `+`/`−`, chữ hoặc `Icon`).
3. **Đủ 4 trạng thái dữ liệu & An toàn Biểu mẫu (`REQ-UI-03..05`):**
   - Dùng `useLoad` + `<Async>` (`Skeleton`, `ErrorState`, `EmptyState`, dữ liệu thật); màn hình có `<Fab />` chừa `paddingBottom: 92` (`FlatList`) hoặc `104` (`ScrollView`).
   - Form dùng `useDiscardGuard(dirty && !busy)`, `fieldMsg`/`topMsg` + `<Banner />`, khóa nút khi `busy`, gọi `notifyDataChanged()` và `useSnackbar()` sau khi lưu.
4. **Chạy cổng kiểm chứng tự động (bắt buộc xanh 100%):**
   ```bash
   npm run check
   ```
   *(Lệnh `npm run check` đã tích hợp sẵn `tsc --noEmit`, `check-boundaries.ts`, `check-ui-tokens.ts` và toàn bộ test).*

## Ví dụ Thực hành (Good vs. Bad)

### Ví dụ 1: Tab màn hình danh sách thoáng đãng vs. AI Slop hộp chồng hộp

```tsx
// BAD: Lặp subtitle thừa, nhét nút Thêm vào footer đè lên Bottom Tab Bar, tự dựng hộp lỗi màu thô
export function BadBudgetTab({ items }: { items: Item[] }) {
  return (
    <Screen footer={<Button label="+ Thêm" onPress={() => {}} />}>
      {items.map((it) => <Card key={it.id}><Text>{it.name}: {it.spent} VND</Text></Card>)}
    </Screen>
  );
}

// GOOD: Nút Thêm dạng pill gọn trên TabHeader, dùng Async + EmptyState + ProgressBar + tabular
export function GoodBudgetTab({ ui }: { ui: BudgetUi }) {
  const router = useRouter();
  const { state, reload } = useLoad(() => ui.budgets.list());
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <TabHeader
        title={t('nav.tab.budgets')}
        right={<Button testID="budget-add" label="+ Thêm" onPress={() => router.push('/budgets/edit')} />}
      />
      <Screen>
        <Async state={state} onRetry={reload} errorMessage={t('common.loadError')} skeletonLines={4}>
          {(list) =>
            list.length === 0 ? (
              <EmptyState icon="account-balance-wallet" message={t('empty.default')} />
            ) : (
              list.map((s) => (
                <Card key={s.budget.id} onPress={() => router.push(`/budgets/edit?id=${s.budget.id}`)}>
                  <ProgressBar percent={s.percent} tone={s.level === 'over' ? 'danger' : s.level === 'warn' ? 'warning' : 'primary'} />
                  <Text style={[tabular, { color: colors.muted }]}>{formatVnd(s.spent)}</Text>
                </Card>
              ))
            )
          }
        </Async>
      </Screen>
    </View>
  );
}
```

### Ví dụ 2: Thông báo lỗi/cảnh báo trên biểu mẫu & Hiển thị số tiền

```tsx
// BAD: Tự tạo View thông báo thiếu icon, số tiền lệch cột khi cuộn và thiếu dấu +/-
{err ? <Text style={{ color: colors.danger }}>{err}</Text> : null}
<Text>{tx.amount.toLocaleString()} đ</Text>

// GOOD: Dùng Banner ngữ nghĩa có icon đồng bộ và AmountText thẳng cột số (tabular-nums)
{topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} /> : null}
<AmountText kind={tx.kind} value={tx.amount} testID={`tx-amount-${tx.id}`} />
```
