// Ô nhập và thành phần hiển thị định lượng: MoneyInput, DateField, Chip, ProgressBar, AmountText, SectionHeader (10 §8).
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { addDays, addMonthsClamped, formatDate, isIsoDate, parseDisplayDate, startOfMonth, startOfWeek } from '@/core/date';
import { t } from '@/core/i18n/vi';
import { formatAmountDigits, formatSignedVnd, parseAmountText } from '@/core/money';
import type { IsoDate, TransactionKind } from '@/core/types';
import { Icon } from '../Icon';
import { colors, shadow, sizes, tabular, toneColor, type Tone } from '../theme';
import { BottomSheet } from './feedback';

const WEEKDAY_SHORT = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

const MAX_DIGITS = 11; // 99.999.999.999 có 11 chữ số; chữ số thứ 12 bị bỏ khi gõ (BR-F01-02)

/** Ô tiền: bàn phím số, tự thêm dấu chấm, chỉ nhận chữ số. `value` là số đồng hoặc null khi ô trống. */
export function MoneyInput(props: {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  error?: string;
  testID?: string;
  editable?: boolean;
  /** Kiểu "hero": số lớn giữa thẻ, nhãn viết hoa nhỏ phía trên, tô màu theo loại giao dịch. */
  hero?: { color: string; sign?: string };
}) {
  const id = props.testID ?? 'money-input';
  const digits = props.value === null ? '' : formatAmountDigits(props.value);
  if (props.hero) {
    return (
      <View style={[styles.hero, props.error ? { borderColor: colors.error } : null]}>
        <Text style={styles.heroLabel}>{props.label.toUpperCase()}</Text>
        <View style={styles.heroRow}>
          {props.hero.sign ? <Text style={[styles.heroSign, { color: props.hero.color }]}>{props.hero.sign}</Text> : null}
          <TextInput
            editable={props.editable ?? true}
            testID={`${id}-amount`}
            keyboardType="number-pad"
            value={digits}
            placeholder="0"
            placeholderTextColor={colors.border}
            onChangeText={(text) => props.onChange(parseAmountText(text.replace(/\D/g, '').slice(0, MAX_DIGITS)))}
            style={[styles.heroNum, { color: props.hero.color }]}
            accessibilityLabel={props.label}
          />
          <View style={styles.heroUnitBadge}>
            <Text style={[styles.heroCur, { color: props.hero.color }]}>đ</Text>
          </View>
        </View>
        {props.error ? <Text style={styles.error} testID={`${id}-error`}>{props.error}</Text> : null}
      </View>
    );
  }
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{props.label}</Text>
      <View style={[styles.inputWrap, props.error ? styles.inputError : null]}>
        <TextInput
          editable={props.editable ?? true}
          testID={`${id}-amount`}
          keyboardType="number-pad"
          value={digits}
          placeholder="0"
          placeholderTextColor={colors.outline}
          onChangeText={(text) => {
            const onlyDigits = text.replace(/\D/g, '').slice(0, MAX_DIGITS);
            props.onChange(parseAmountText(onlyDigits));
          }}
          style={styles.inputField}
          accessibilityLabel={props.label}
        />
        <Text style={styles.inputSuffix}>đ</Text>
      </View>
      {props.error ? <Text style={styles.error} testID={`${id}-error`}>{props.error}</Text> : null}
    </View>
  );
}

export function Chip(props: { label: string; selected?: boolean; onPress: () => void; onRemove?: () => void; testID?: string }) {
  return (
    <View style={[styles.chip, props.selected && styles.chipSelected]} testID={props.testID ?? 'chip-root'}>
      <Pressable accessibilityRole="button" onPress={props.onPress} style={styles.chipPress}>
        <Text style={[styles.chipText, props.selected && styles.chipTextSelected]}>{props.label}</Text>
      </Pressable>
      {props.onRemove ? (
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.delete')} onPress={props.onRemove} style={styles.chipRemove}>
          <Icon name="close" size={15} color={props.selected ? colors.primaryStrong : colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * Ô ngày: hiện `dd/MM/yyyy`, có bộ chọn lịch trực quan (BottomSheet), chip "Hôm nay/Hôm qua" và vẫn hỗ trợ gõ tay.
 * `onChange` nhận IsoDate nếu chọn/gõ đúng; nếu gõ dở/sai thì nhận NGUYÊN chuỗi gõ để `logic` trả lỗi DATE_INVALID.
 */
export function DateField(props: {
  label: string;
  value: string;
  today: IsoDate;
  onChange: (value: string) => void;
  quick?: ('today' | 'yesterday')[];
  minDate?: IsoDate;
  /** Ngày muộn nhất được chọn (ví dụ "hôm nay" khi ghi giao dịch). */
  maxDate?: IsoDate;
  editable?: boolean;
  error?: string;
  testID?: string;
}) {
  const id = props.testID ?? 'date-field';
  const editable = props.editable ?? true;
  const [text, setText] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [mode, setMode] = useState<'day' | 'month' | 'year'>('day');
  const [viewMonth, setViewMonth] = useState<IsoDate>(() =>
    startOfMonth(isIsoDate(props.value) ? (props.value as IsoDate) : props.today),
  );
  const shown = text ?? (/^\d{4}-\d{2}-\d{2}$/.test(props.value) ? formatDate(props.value as IsoDate) : props.value);
  const quick = props.quick ?? ['today', 'yesterday'];

  const pick = (d: IsoDate) => {
    setText(null);
    setCalendarOpen(false);
    props.onChange(d);
  };

  const openCalendar = () => {
    if (!editable) return;
    setViewMonth(startOfMonth(isIsoDate(props.value) ? (props.value as IsoDate) : props.today));
    setMode('day');
    setCalendarOpen(true);
  };

  const firstOfMonth = startOfMonth(viewMonth);
  const gridStart = startOfWeek(firstOfMonth);
  // Luôn 6 tuần (42 ô) để khung lịch không đổi chiều cao khi chuyển tháng.
  const cells: IsoDate[] = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const currentMonthPrefix = firstOfMonth.slice(0, 7);
  const viewYear = Number(firstOfMonth.slice(0, 4));
  const viewMonthNo = Number(firstOfMonth.slice(5, 7));
  const yearPageStart = viewYear - (viewYear % 12);
  // Mũi tên luôn nhảy 1 đơn vị: 1 tháng ở lịch ngày, 1 năm ở lưới tháng và lưới năm.
  const step = (dir: 1 | -1) => setViewMonth(startOfMonth(addMonthsClamped(firstOfMonth, mode === 'day' ? dir : dir * 12)));
  // Một thanh tiêu đề: bấm để đi lần lượt ngày -> tháng -> năm -> ngày.
  const NEXT_MODE = { day: 'month', month: 'year', year: 'day' } as const;
  const title = mode === 'day' ? `Tháng ${viewMonthNo}, ${viewYear}` : String(viewYear);
  const titleHint = mode === 'day' ? 'date.picker.chooseMonth' : mode === 'month' ? 'date.picker.chooseYear' : 'date.picker.backToDays';
  const toIsoMonth = (year: number, month: number) => `${year}-${String(month).padStart(2, '0')}-01` as IsoDate;
  const gridCell = (key: string, testID: string, label: string, selected: boolean, disabled: boolean, onPress: () => void) => (
    <Pressable
      key={key}
      testID={testID}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      onPress={onPress}
      style={[styles.calMonthCell, selected && styles.calCellSelected, disabled && styles.calCellDisabled]}
    >
      <Text style={[styles.calDayText, selected && styles.calDaySelected]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.field}>
      {props.label ? <Text style={styles.label}>{props.label}</Text> : null}
      <View
        style={[
          styles.inputWrap,
          props.error ? styles.inputError : null,
          !editable && styles.inputReadonly,
        ]}
      >
        <Pressable
          testID={`${id}-calendar`}
          accessibilityRole="button"
          accessibilityLabel={t('date.picker.open')}
          disabled={!editable}
          onPress={openCalendar}
          hitSlop={8}
          style={styles.calendarBtn}
        >
          <Icon name="calendar-today" size={18} color={editable ? colors.primaryStrong : colors.muted} />
        </Pressable>
        <TextInput
          testID={`${id}-input`}
          value={shown}
          placeholder="dd/MM/yyyy"
          placeholderTextColor={colors.outline}
          editable={editable}
          keyboardType="numbers-and-punctuation"
          onChangeText={(v) => {
            setText(v);
            props.onChange(parseDisplayDate(v) ?? v);
          }}
          onBlur={() => setText(null)}
          style={[styles.inputField, { marginLeft: 4 }]}
          accessibilityLabel={props.label || 'Ngày'}
        />
        {editable ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('date.picker.open')}
            onPress={openCalendar}
            hitSlop={8}
            style={styles.calendarTrigger}
          >
            <Icon name="expand-more" size={20} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>
      {quick.length > 0 ? (
        <View style={styles.row}>
          {quick.includes('today') ? (
            <Chip testID={`${id}-today`} label={t('common.today')} selected={props.value === props.today} onPress={() => editable && pick(props.today)} />
          ) : null}
          {quick.includes('yesterday') ? (
            <Chip testID={`${id}-yesterday`} label={t('common.yesterday')} selected={props.value === addDays(props.today, -1)} onPress={() => editable && pick(addDays(props.today, -1))} />
          ) : null}
        </View>
      ) : null}
      {props.error ? <Text style={styles.error} testID={`${id}-error`}>{props.error}</Text> : null}

      <BottomSheet visible={calendarOpen} onClose={() => setCalendarOpen(false)}>
        <View style={styles.calHeader}>
          <Pressable
            testID={`${id}-cal-prev`}
            accessibilityRole="button"
            accessibilityLabel={t(mode === 'day' ? 'date.picker.prevMonth' : 'date.picker.prevYear')}
            onPress={() => step(-1)}
            style={styles.calNavBtn}
          >
            <Icon name="chevron-left" size={22} color={colors.onSurface} />
          </Pressable>
          <Pressable
            testID={`${id}-cal-title`}
            accessibilityRole="button"
            accessibilityLabel={`${title}. ${t(titleHint)}`}
            onPress={() => setMode((m) => NEXT_MODE[m])}
            style={[styles.calTitleBtn, mode !== 'day' && styles.calTitleBtnActive]}
          >
            <Text style={styles.calMonthTitle}>{title}</Text>
            <Icon name={mode === 'year' ? 'expand-less' : 'expand-more'} size={18} color={colors.muted} />
          </Pressable>
          <Pressable
            testID={`${id}-cal-next`}
            accessibilityRole="button"
            accessibilityLabel={t(mode === 'day' ? 'date.picker.nextMonth' : 'date.picker.nextYear')}
            onPress={() => step(1)}
            style={styles.calNavBtn}
          >
            <Icon name="chevron-right" size={22} color={colors.onSurface} />
          </Pressable>
        </View>
        <View style={styles.calBody}>
          {mode === 'month' ? (
            <View style={styles.calMonthGrid}>
              {Array.from({ length: 12 }, (_, i) => {
                const month = toIsoMonth(viewYear, i + 1);
                return gridCell(
                  month,
                  `${id}-cal-month-${i + 1}`,
                  `Th ${i + 1}`,
                  i + 1 === viewMonthNo,
                  (props.minDate !== undefined && month.slice(0, 7) < props.minDate.slice(0, 7)) ||
                  (props.maxDate !== undefined && month.slice(0, 7) > props.maxDate.slice(0, 7)),
                  () => {
                    setViewMonth(month);
                    setMode('day');
                  },
                );
              })}
            </View>
          ) : mode === 'year' ? (
            <View style={styles.calMonthGrid}>
              {Array.from({ length: 12 }, (_, i) => {
                const year = yearPageStart + i;
                return gridCell(
                  String(year),
                  `${id}-cal-year-${year}`,
                  String(year),
                  year === viewYear,
                  (props.minDate !== undefined && year < Number(props.minDate.slice(0, 4))) ||
                  (props.maxDate !== undefined && year > Number(props.maxDate.slice(0, 4))),
                  () => {
                    setViewMonth(toIsoMonth(year, viewMonthNo));
                    setMode('month'); // chọn năm xong thì chọn tiếp tháng, rồi ngày
                  },
                );
              })}
            </View>
          ) : (
            <>
            <View style={styles.calWeekRow}>
              {WEEKDAY_SHORT.map((w) => (
                <Text key={w} style={styles.calWeekday}>
                  {w}
                </Text>
              ))}
            </View>
            <View style={styles.calGrid}>
              {cells.map((d) => {
                const inMonth = d.slice(0, 7) === currentMonthPrefix;
                const selected = d === props.value;
                const isToday = d === props.today;
                const disabled = (props.minDate !== undefined && d < props.minDate) || (props.maxDate !== undefined && d > props.maxDate);
                return (
                  <Pressable
                    key={d}
                    testID={`${id}-cal-day-${d}`}
                    disabled={disabled}
                    accessibilityRole="button"
                    accessibilityState={{ selected, disabled }}
                    onPress={() => !disabled && pick(d)}
                    style={[
                      styles.calCell,
                      isToday && !selected && styles.calCellToday,
                      selected && styles.calCellSelected,
                      disabled && styles.calCellDisabled,
                    ]}
                  >
                    <Text
                      style={[
                        styles.calDayText,
                        !inMonth && styles.calDayMuted,
                        isToday && !selected && styles.calDayToday,
                        selected && styles.calDaySelected,
                      ]}
                    >
                      {Number(d.slice(8, 10))}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            </>
          )}
        </View>
        {!props.minDate || props.today >= props.minDate ? (
          <View style={styles.calFooter}>
            <Chip
              testID={`${id}-cal-today`}
              label={t('common.today')}
              selected={props.value === props.today}
              onPress={() => pick(props.today)}
            />
          </View>
        ) : null}
      </BottomSheet>
    </View>
  );
}

/** Thanh tiến độ 0–100%, luôn có nhãn chữ kèm thanh (không chỉ dựa vào màu). */
export function ProgressBar(props: { percent: number; tone: Tone; label?: string; testID?: string }) {
  const pct = Math.max(0, Math.min(100, props.percent));
  return (
    <View testID={props.testID ?? 'progress-bar-root'}>
      <View style={styles.track}>
        <View style={{ width: `${pct}%`, height: '100%', backgroundColor: toneColor[props.tone], borderRadius: 999 }} />
      </View>
      {props.label ? <Text style={styles.progressLabel}>{props.label}</Text> : null}
    </View>
  );
}

/** Số tiền theo loại: dấu + token màu + tabular-nums (10 §5.1, §5.2). Không xuống dòng, thu nhỏ tối đa 85%. */
export function AmountText(props: { kind: TransactionKind; value: number; large?: boolean; testID?: string }) {
  const color =
    props.kind === 'income' ? colors.income : props.kind === 'expense' ? colors.expense : colors.transfer;
  return (
    <Text
      testID={props.testID ?? 'amount-text'}
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.85}
      style={[tabular, { color, fontSize: props.large ? sizes.amountLarge : 15, fontWeight: '700' }]}
    >
      {formatSignedVnd(props.kind, props.value)}
    </Text>
  );
}

export function SectionHeader(props: { title: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeader} testID="section-header-root">
      <Text style={styles.sectionTitle}>{props.title}</Text>
      {props.actionLabel && props.onAction ? (
        <Pressable accessibilityRole="button" onPress={props.onAction} style={styles.sectionAction}>
          <Text style={styles.sectionActionText}>{props.actionLabel}</Text>
          <Icon name="chevron-right" size={18} color={colors.primaryStrong} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6, marginBottom: 14 },
  calTitleBtn: { minWidth: 168, justifyContent: 'center', minHeight: sizes.minTouch, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.border, borderRadius: sizes.radius },
  calTitleBtnActive: { borderColor: colors.primary, backgroundColor: colors.secondaryContainer },
  calMonthGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingVertical: 8 },
  calMonthCell: { width: '25%', minHeight: sizes.minTouch, borderRadius: sizes.radius, alignItems: 'center', justifyContent: 'center', marginVertical: 4 },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted },
  inputWrap: {
    minHeight: sizes.minTouch + 2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: sizes.radius,
    paddingHorizontal: 14,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputField: {
    flex: 1,
    minHeight: sizes.minTouch,
    fontSize: 16,
    fontWeight: '600',
    color: colors.onSurface,
    paddingVertical: 0,
    ...tabular,
  },
  inputSuffix: { fontSize: 15, fontWeight: '700', color: colors.muted, marginLeft: 6 },
  inputError: { borderColor: colors.error },
  error: { color: colors.error, fontSize: 12, fontWeight: '500' },
  row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 2 },
  hero: {
    backgroundColor: colors.surface,
    borderRadius: sizes.radiusCard,
    paddingVertical: 22,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  heroLabel: { fontSize: 11, letterSpacing: 1, color: colors.muted, fontWeight: '700' },
  heroRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  heroSign: { fontSize: 30, fontWeight: '800', marginRight: 2 },
  heroNum: { fontSize: 36, fontWeight: '800', letterSpacing: -0.8, minWidth: 44, padding: 0, textAlign: 'center', ...tabular },
  heroUnitBadge: { marginLeft: 6, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, backgroundColor: colors.surfaceContainer },
  heroCur: { fontSize: 16, fontWeight: '800' },
  chip: {
    minHeight: 38,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipSelected: { backgroundColor: colors.secondaryContainer, borderColor: colors.primary },
  chipPress: { minHeight: 38, paddingHorizontal: 14, justifyContent: 'center' },
  chipRemove: { minHeight: 38, paddingRight: 10, paddingLeft: 2, justifyContent: 'center', alignItems: 'center' },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.onSurface },
  chipTextSelected: { color: colors.primaryStrong, fontWeight: '700' },
  track: { height: 8, borderRadius: 999, backgroundColor: colors.surfaceContainer, overflow: 'hidden' },
  progressLabel: { fontSize: 12, fontWeight: '500', color: colors.muted, marginTop: 6, ...tabular },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, marginTop: 6 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.onSurface, letterSpacing: -0.2 },
  sectionAction: { minHeight: 40, flexDirection: 'row', alignItems: 'center', paddingLeft: 8 },
  sectionActionText: { color: colors.primaryStrong, fontSize: 13, fontWeight: '600' },
  inputReadonly: { backgroundColor: colors.surfaceContainerLow },
  calendarBtn: { minWidth: 32, minHeight: 36, alignItems: 'center', justifyContent: 'center' },
  calendarTrigger: { minWidth: 32, minHeight: 36, alignItems: 'center', justifyContent: 'center' },
  calHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  calNavBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calMonthTitle: { fontSize: 16, fontWeight: '700', color: colors.onSurface },
  // 274 = hàng thứ (16 + 6) + 6 hàng ngày x 42.
  calBody: { height: 274, justifyContent: 'center' },
  calWeekRow: { flexDirection: 'row', marginBottom: 6 },
  calWeekday: { width: '14.28%', lineHeight: 16, textAlign: 'center', fontSize: 12, fontWeight: '700', color: colors.muted },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calCell: {
    width: '14.28%',
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calCellToday: { borderWidth: 1, borderColor: colors.primary },
  calCellSelected: { backgroundColor: colors.primary },
  calCellDisabled: { opacity: 0.28 },
  calDayText: { fontSize: 14, fontWeight: '600', color: colors.onSurface, ...tabular },
  calDayMuted: { color: colors.outline, fontWeight: '400' },
  calDayToday: { color: colors.primaryStrong, fontWeight: '700' },
  calDaySelected: { color: colors.onPrimary, fontWeight: '700' },
  calFooter: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12 },
});
