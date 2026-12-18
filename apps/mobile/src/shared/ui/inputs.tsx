// Ô nhập và thành phần hiển thị định lượng: MoneyInput, DateField, Chip, ProgressBar, AmountText, SectionHeader (10 §8).
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { addDays, formatDate, parseDisplayDate } from '@/core/date';
import { t } from '@/core/i18n/vi';
import { formatAmountDigits, formatSignedVnd, parseAmountText } from '@/core/money';
import type { IsoDate, TransactionKind } from '@/core/types';
import { Icon } from '../Icon';
import { colors, shadow, sizes, tabular, toneColor, type Tone } from '../theme';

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
 * Ô ngày: hiện `dd/MM/yyyy`, có chip "Hôm nay/Hôm qua" và biểu tượng lịch.
 * `onChange` nhận IsoDate nếu gõ đúng; nếu gõ dở/sai thì nhận NGUYÊN chuỗi gõ để `logic` trả lỗi DATE_INVALID.
 */
export function DateField(props: {
  label: string;
  value: string;
  today: IsoDate;
  onChange: (value: string) => void;
  quick?: ('today' | 'yesterday')[];
  error?: string;
  testID?: string;
}) {
  const id = props.testID ?? 'date-field';
  const [text, setText] = useState<string | null>(null);
  const shown = text ?? (/^\d{4}-\d{2}-\d{2}$/.test(props.value) ? formatDate(props.value as IsoDate) : props.value);
  const quick = props.quick ?? ['today', 'yesterday'];
  const pick = (d: IsoDate) => {
    setText(null);
    props.onChange(d);
  };
  return (
    <View style={styles.field}>
      {props.label ? <Text style={styles.label}>{props.label}</Text> : null}
      <View style={[styles.inputWrap, props.error ? styles.inputError : null]}>
        <Icon name="calendar-today" size={18} color={colors.muted} />
        <TextInput
          testID={`${id}-input`}
          value={shown}
          placeholder="dd/MM/yyyy"
          placeholderTextColor={colors.outline}
          keyboardType="numbers-and-punctuation"
          onChangeText={(v) => {
            setText(v);
            props.onChange(parseDisplayDate(v) ?? v);
          }}
          onBlur={() => setText(null)}
          style={[styles.inputField, { marginLeft: 8 }]}
          accessibilityLabel={props.label || 'Ngày'}
        />
      </View>
      {quick.length > 0 ? (
        <View style={styles.row}>
          {quick.includes('today') ? (
            <Chip testID={`${id}-today`} label={t('common.today')} selected={props.value === props.today} onPress={() => pick(props.today)} />
          ) : null}
          {quick.includes('yesterday') ? (
            <Chip testID={`${id}-yesterday`} label={t('common.yesterday')} selected={props.value === addDays(props.today, -1)} onPress={() => pick(addDays(props.today, -1))} />
          ) : null}
        </View>
      ) : null}
      {props.error ? <Text style={styles.error} testID={`${id}-error`}>{props.error}</Text> : null}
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
});
