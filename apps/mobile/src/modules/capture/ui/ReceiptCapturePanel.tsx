import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDate } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import { formatVnd } from '@/core/money';
import type { TransactionImageDraft } from '@/modules/transactions';
import { Icon } from '@/shared/Icon';
import { colors, shadow, sizes, tabular } from '@/shared/theme';
import { Banner, Button, Card } from '@/shared/ui';
import { formatReceiptQuantity } from '../logic/sanitizeReceipt';
import type {
  CaptureCategoryOption,
  CaptureFieldKey,
  CaptureService,
  PreparedReceiptImage,
  ReceiptDraft,
  ReceiptImagePickerPort,
} from '../types';

export interface ReceiptCaptureUi {
  capture: CaptureService;
  picker: ReceiptImagePickerPort;
}

/** Bảng chọn/chụp ảnh hóa đơn & màn hình chuyển khoản gắn trong tab "Nhập bằng ảnh" của SCR-10. */
export function ReceiptCapturePanel(props: {
  ui: ReceiptCaptureUi;
  categories: CaptureCategoryOption[];
  onApplyDraft: (draft: TransactionImageDraft) => void;
  onSwitchManual: () => void;
}) {
  const { ui, categories } = props;
  const [image, setImage] = useState<PreparedReceiptImage | null>(null);
  const [draft, setDraft] = useState<ReceiptDraft | null>(null);
  const [busy, setBusy] = useState(false);
  const [deepBusy, setDeepBusy] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [deepErrorText, setDeepErrorText] = useState<string | null>(null);
  const anyBusy = busy || deepBusy;

  const analyzePrepared = async (prepared: PreparedReceiptImage) => {
    setBusy(true);
    setErrorText(null);
    setDeepErrorText(null);
    try {
      const analyzed = await ui.capture.analyzeReceiptImage({
        image: prepared,
        categories,
        tier: 'fast',
      });
      if (!analyzed.ok) {
        setErrorText(analyzed.error.message);
        return;
      }
      setDraft(analyzed.value);
    } catch {
      setErrorText(t('error.CAPTURE_NETWORK_ERROR'));
    } finally {
      setBusy(false);
    }
  };

  const runDeepScan = async () => {
    if (!image || anyBusy) return;
    setDeepBusy(true);
    setDeepErrorText(null);
    try {
      const analyzed = await ui.capture.analyzeReceiptImage({
        image,
        categories,
        tier: 'deep',
      });
      if (!analyzed.ok) {
        setDeepErrorText(t('capture.ocr.deepScanFailedKeepFirst'));
        return;
      }
      setDraft(analyzed.value);
    } catch {
      setDeepErrorText(t('capture.ocr.deepScanFailedKeepFirst'));
    } finally {
      setDeepBusy(false);
    }
  };

  const runCapture = async (mode: 'camera' | 'library') => {
    if (anyBusy) return;
    setBusy(true);
    setErrorText(null);
    setDeepErrorText(null);
    try {
      const picked =
        mode === 'camera' ? await ui.picker.captureFromCamera() : await ui.picker.pickFromLibrary();
      if (!picked.ok) {
        setErrorText(picked.error.message);
        return;
      }
      if (!picked.value) return; // người dùng bấm hủy
      setImage(picked.value);
      setDraft(null);
      await analyzePrepared(picked.value);
    } catch {
      setErrorText(t('error.CAPTURE_NETWORK_ERROR'));
    } finally {
      setBusy(false);
    }
  };

  const canRetryCurrent = Boolean(image && errorText && !draft);
  const handlePrimaryPress = () => {
    if (anyBusy) return;
    if (canRetryCurrent && image) {
      void analyzePrepared(image);
      return;
    }
    void runCapture('library');
  };

  const applyDraft = () => {
    if (!draft || anyBusy) return;
    const engineLabel = t(
      draft.usedOfflineFallback
        ? 'capture.ocr.engineOffline'
        : draft.ocrTier === 'deep'
          ? 'capture.ocr.engineGeminiDeep'
          : 'capture.ocr.engineGemini',
    );
    const warningBanner = draft.usedOfflineFallback
      ? t('capture.ocr.offlineHint')
      : draft.lowConfidenceFields.length > 0
        ? t('capture.ocr.lowConfidenceBanner')
        : null;
    props.onApplyDraft({
      kind: draft.kind,
      amount: draft.amount,
      categoryId: draft.categoryId,
      occurredOn: draft.occurredOn,
      note: draft.suggestedNote,
      source: 'ocr',
      engineLabel,
      imageUri: draft.imageUri,
      bankRefCode: draft.bankRefCode,
      lowConfidenceFields: draft.lowConfidenceFields,
      warningBanner,
    });
  };

  const hasLowConf = (field: CaptureFieldKey) => draft?.lowConfidenceFields.includes(field) ?? false;
  const matchedCat = draft?.categoryId ? categories.find((c) => c.id === draft.categoryId) : null;

  return (
    <View style={styles.root} testID="receipt-capture-panel">
      {errorText ? <Banner tone="danger" text={errorText} testID="receipt-capture-error" /> : null}

      <View style={styles.scanCard}>
        <View style={styles.cardHead}>
          <View style={styles.headLeft}>
            <Icon name="document-scanner" size={26} color={colors.primary} />
            <Text style={styles.title}>{t('capture.ocr.title')}</Text>
          </View>
          <View style={styles.ocrBadge}>
            <Icon name="bolt" size={14} color={colors.primaryStrong} />
            <Text style={styles.ocrBadgeText}>{t('capture.ocr.badge')}</Text>
          </View>
        </View>

        <Text style={styles.subtitle}>{t('capture.ocr.subtitle')}</Text>

        <Pressable
          accessibilityRole="button"
          testID="capture-dropzone"
          disabled={anyBusy}
          onPress={() => void runCapture('library')}
          style={({ pressed }) => [styles.dropzone, pressed && styles.pressed, anyBusy && styles.disabled]}
        >
          {image ? (
            <>
              <Image source={{ uri: image.uri }} style={styles.dropThumb} resizeMode="cover" />
              <View style={styles.dropTextWrap}>
                <Text style={styles.dropTitle} numberOfLines={1}>{t('capture.ocr.pickedTitle')}</Text>
                <Text style={styles.dropHint} numberOfLines={1}>{t('capture.ocr.pickedHint')}</Text>
              </View>
            </>
          ) : (
            <>
              <Icon name="add-photo-alternate" size={34} color={colors.primary} />
              <View style={styles.dropTextWrap}>
                <Text style={styles.dropTitle} numberOfLines={1}>{t('capture.ocr.pickBoxTitle')}</Text>
                <Text style={styles.dropHint} numberOfLines={1}>{t('capture.ocr.pickBoxHint')}</Text>
              </View>
            </>
          )}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          testID="capture-pick-library"
          disabled={anyBusy}
          onPress={handlePrimaryPress}
          style={({ pressed }) => [styles.uploadBtn, pressed && styles.pressed, anyBusy && styles.disabled]}
        >
          {anyBusy ? (
            <>
              <ActivityIndicator size="small" color={colors.onPrimary} />
              <Text style={styles.uploadBtnText}>
                {t(deepBusy ? 'capture.ocr.deepScanning' : 'capture.ocr.analyzing')}
              </Text>
            </>
          ) : (
            <>
              <Icon name={canRetryCurrent ? 'refresh' : 'cloud-upload'} size={22} color={colors.onPrimary} />
              <Text style={styles.uploadBtnText}>
                {t(canRetryCurrent ? 'capture.ocr.retryAnalyze' : 'capture.ocr.uploadAction')}
              </Text>
            </>
          )}
        </Pressable>

        <View style={styles.cameraRow}>
          <View style={styles.dividerLine} />
          <Pressable
            accessibilityRole="button"
            testID="capture-take-photo"
            disabled={anyBusy}
            onPress={() => void runCapture('camera')}
            style={({ pressed }) => [styles.cameraTrigger, pressed && styles.pressed, anyBusy && styles.disabled]}
          >
            <Icon name="photo-camera" size={18} color={colors.muted} />
            <Text style={styles.cameraText}>{t('capture.ocr.cameraAlt')}</Text>
          </Pressable>
          <View style={styles.dividerLine} />
        </View>
      </View>

      {image ? (
        <Card testID="receipt-capture-preview">
          <Image source={{ uri: image.uri }} style={styles.previewImg} resizeMode="contain" />
          {busy ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.loadingText}>{t('capture.ocr.analyzing')}</Text>
            </View>
          ) : null}
        </Card>
      ) : null}

      {draft && !busy ? (
        <Card testID="receipt-capture-result">
          <View style={styles.resultHead}>
            <Text style={styles.resultTitle}>{t('capture.ocr.previewTitle')}</Text>
            <View
              style={[
                styles.engineBadge,
                draft.usedOfflineFallback
                  ? styles.engineBadgeOffline
                  : draft.ocrTier === 'deep'
                    ? styles.engineBadgeDeep
                    : null,
              ]}
            >
              {!draft.usedOfflineFallback && draft.ocrTier === 'deep' ? (
                <Icon name="auto-awesome" size={13} color={colors.onTertiaryFixed} />
              ) : null}
              <Text
                style={[
                  styles.engineBadgeText,
                  draft.usedOfflineFallback
                    ? styles.engineBadgeTextOffline
                    : draft.ocrTier === 'deep'
                      ? styles.engineBadgeTextDeep
                      : null,
                ]}
              >
                {t(
                  draft.usedOfflineFallback
                    ? 'capture.ocr.engineOffline'
                    : draft.ocrTier === 'deep'
                      ? 'capture.ocr.engineGeminiDeep'
                      : 'capture.ocr.engineGemini',
                )}
              </Text>
            </View>
          </View>

          {draft.usedOfflineFallback ? (
            <Banner tone="warning" text={t('capture.ocr.offlineHint')} />
          ) : draft.ocrTier === 'deep' ? (
            <Banner tone="info" icon="auto-awesome" text={t('capture.ocr.deepScanDoneBanner')} />
          ) : draft.lowConfidenceFields.length > 0 ? (
            <Banner tone="warning" text={t('capture.ocr.lowConfidenceBanner')} />
          ) : null}

          {deepErrorText ? <Banner tone="warning" text={deepErrorText} testID="capture-deep-error" /> : null}

          {!draft.usedOfflineFallback && draft.ocrTier === 'fast' && draft.needsDeepScan ? (
            <View style={styles.deepCallout} testID="capture-deep-callout">
              <View style={styles.deepCalloutHead}>
                <Icon name="auto-awesome" size={18} color={colors.tertiary} />
                <View style={styles.deepCalloutTexts}>
                  <Text style={styles.deepCalloutTitle}>{t('capture.ocr.deepScanSuggestedTitle')}</Text>
                  <Text style={styles.deepCalloutHint}>{t('capture.ocr.deepScanSuggestedHint')}</Text>
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                testID="capture-deep-scan"
                disabled={anyBusy}
                onPress={() => void runDeepScan()}
                style={({ pressed }) => [styles.deepScanBtn, pressed && styles.pressed, anyBusy && styles.disabled]}
              >
                {deepBusy ? (
                  <>
                    <ActivityIndicator size="small" color={colors.onPrimary} />
                    <Text style={styles.deepScanBtnText}>{t('capture.ocr.deepScanning')}</Text>
                  </>
                ) : (
                  <>
                    <Icon name="auto-awesome" size={18} color={colors.onPrimary} />
                    <Text style={styles.deepScanBtnText}>{t('capture.ocr.deepScanAction')}</Text>
                  </>
                )}
              </Pressable>
            </View>
          ) : null}

          <View style={styles.fieldsList}>
            <PreviewFieldRow
              label={t('tx.field.amountRequired')}
              value={draft.amount !== null ? formatVnd(draft.amount) : t('capture.ocr.missingValue')}
              warn={hasLowConf('amount')}
              tabularNums
            />
            <PreviewFieldRow
              label={t('tx.field.dateRequired')}
              value={formatDate(draft.occurredOn)}
              warn={hasLowConf('occurredOn')}
              warnText={draft.dateDefaultedToToday ? t('capture.ocr.dateDefaultedHint') : undefined}
              tabularNums
            />
            <PreviewFieldRow
              label={t('tx.field.categoryRequired')}
              value={matchedCat ? matchedCat.name : t('capture.ocr.missingValue')}
              warn={hasLowConf('categoryId')}
            />
            <PreviewFieldRow
              label={t('capture.ocr.merchantPrefix')}
              value={draft.merchantName ?? t('capture.ocr.missingValue')}
              warn={hasLowConf('note')}
            />
          </View>

          {draft.items.length > 0 ? (
            <View style={styles.itemsBox} testID="receipt-capture-items">
              <View style={styles.itemsHead}>
                <Text style={styles.itemsTitle}>
                  {tf('capture.ocr.itemsTitle', { count: draft.items.length })}
                </Text>
                {draft.itemsTotalVnd !== null ? (
                  <Text style={styles.itemsSum}>
                    {tf('capture.ocr.itemsSum', { amount: formatVnd(draft.itemsTotalVnd) })}
                  </Text>
                ) : null}
              </View>
              {draft.itemsMismatch && draft.itemsTotalVnd !== null && draft.amount !== null ? (
                <Banner
                  tone="warning"
                  text={tf('capture.ocr.itemsMismatch', {
                    sum: formatVnd(
                      draft.itemsTotalVnd -
                        (draft.discountVnd ?? 0) +
                        (draft.taxIncludedInItems ? 0 : (draft.taxOrFeeVnd ?? 0)),
                    ),
                    total: formatVnd(draft.amount),
                  })}
                />
              ) : null}
              <View style={styles.itemsList}>
                {draft.items.map((item, idx) => {
                  const qtyStr = formatReceiptQuantity(item.quantity);
                  const prefix = item.unit
                    ? `${qtyStr} ${item.unit} × `
                    : item.quantity !== 1
                      ? `${qtyStr} × `
                      : '';
                  return (
                    <View key={`${item.name}-${idx}`} style={[styles.itemRow, idx > 0 && styles.itemDivider]}>
                      <Text style={styles.itemName} numberOfLines={2}>
                        {`${prefix}${item.name}`}
                      </Text>
                      <Text style={styles.itemPrice}>
                        {item.lineTotalVnd !== null ? formatVnd(item.lineTotalVnd) : '—'}
                      </Text>
                    </View>
                  );
                })}
              </View>
              {draft.discountVnd !== null || draft.taxOrFeeVnd !== null ? (
                <View style={styles.summaryBox} testID="receipt-capture-adjustments">
                  {draft.itemsTotalVnd !== null ? (
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>{t('capture.ocr.subtotalLabel')}</Text>
                      <Text style={styles.summaryValue}>{formatVnd(draft.itemsTotalVnd)}</Text>
                    </View>
                  ) : null}
                  {draft.discountVnd !== null ? (
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryDiscountLabel}>{t('capture.ocr.discountLabel')}</Text>
                      <Text style={styles.summaryDiscountValue}>{`−${formatVnd(draft.discountVnd)}`}</Text>
                    </View>
                  ) : null}
                  {draft.taxOrFeeVnd !== null ? (
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>
                        {t(draft.taxIncludedInItems ? 'capture.ocr.taxIncludedLabel' : 'capture.ocr.taxFeeLabel')}
                      </Text>
                      <Text style={styles.summaryValue}>
                        {draft.taxIncludedInItems ? formatVnd(draft.taxOrFeeVnd) : `+${formatVnd(draft.taxOrFeeVnd)}`}
                      </Text>
                    </View>
                  ) : null}
                  {draft.amount !== null ? (
                    <View style={[styles.summaryRow, styles.summaryFinalRow]}>
                      <Text style={styles.summaryFinalLabel}>{t('capture.ocr.finalTotalLabel')}</Text>
                      <Text style={styles.summaryFinalValue}>{formatVnd(draft.amount)}</Text>
                    </View>
                  ) : null}
                </View>
              ) : null}
            </View>
          ) : null}

          <View style={styles.resultActions}>
            <Button
              testID="capture-apply-draft"
              label={t('capture.ocr.apply')}
              disabled={anyBusy}
              onPress={applyDraft}
            />
            {!draft.usedOfflineFallback && draft.ocrTier === 'fast' && !draft.needsDeepScan ? (
              <Pressable
                accessibilityRole="button"
                testID="capture-deep-scan"
                disabled={anyBusy}
                onPress={() => void runDeepScan()}
                style={({ pressed }) => [styles.deepSubtleBtn, pressed && styles.pressed, anyBusy && styles.disabled]}
              >
                {deepBusy ? (
                  <>
                    <ActivityIndicator size="small" color={colors.tertiary} />
                    <Text style={styles.deepSubtleBtnText}>{t('capture.ocr.deepScanning')}</Text>
                  </>
                ) : (
                  <>
                    <Icon name="auto-awesome" size={16} color={colors.tertiary} />
                    <Text style={styles.deepSubtleBtnText}>{t('capture.ocr.deepScanAction')}</Text>
                  </>
                )}
              </Pressable>
            ) : null}
            <Button
              testID="capture-retake"
              variant="secondary"
              disabled={anyBusy}
              label={t('capture.ocr.retake')}
              onPress={() => void runCapture('library')}
            />
          </View>
        </Card>
      ) : null}

      {errorText ? (
        <Pressable
          accessibilityRole="button"
          testID="capture-switch-manual"
          disabled={anyBusy}
          onPress={props.onSwitchManual}
          style={({ pressed }) => [styles.manualLink, pressed && styles.pressed]}
        >
          <Text style={styles.manualLinkText}>{t('capture.ocr.manualFallback')}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function PreviewFieldRow(props: { label: string; value: string; warn: boolean; warnText?: string; tabularNums?: boolean }) {
  return (
    <View style={[styles.fieldRow, props.warn && styles.fieldRowWarn]}>
      <View style={styles.fieldRowTop}>
        <Text style={styles.fieldLabel}>{props.label}</Text>
        {props.warn ? <Text style={styles.warnTag}>{props.warnText ?? t('capture.ocr.fieldHint')}</Text> : null}
      </View>
      <Text style={[styles.fieldValue, props.tabularNums && tabular]} numberOfLines={2}>
        {props.value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  scanCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.onPrimaryContainer,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 10,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.onSurface,
    letterSpacing: -0.2,
  },
  ocrBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.primaryFixed,
  },
  ocrBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primaryStrong,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 10,
    marginBottom: 14,
  },
  dropzone: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    backgroundColor: colors.secondaryContainer,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 16,
    minHeight: 84,
  },
  dropThumb: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.surface,
  },
  dropTextWrap: {
    flexShrink: 1,
  },
  dropTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.onSurface,
  },
  dropHint: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  uploadBtn: {
    marginTop: 14,
    minHeight: 52,
    borderRadius: 999,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    ...shadow,
  },
  uploadBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.onPrimary,
  },
  cameraRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.surfaceContainerHigh,
  },
  cameraTrigger: {
    minHeight: sizes.minTouch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 6,
  },
  cameraText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.muted,
  },
  manualLink: {
    minHeight: sizes.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  manualLinkText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primaryStrong,
  },
  pressed: { opacity: 0.84 },
  disabled: { opacity: 0.55 },
  previewImg: {
    width: '100%',
    height: 220,
    borderRadius: sizes.radius,
    backgroundColor: colors.surfaceContainerLow,
  },
  loadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingTop: 12,
  },
  loadingText: { fontSize: 14, fontWeight: '600', color: colors.primaryStrong },
  resultHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 10,
  },
  resultTitle: { fontSize: 16, fontWeight: '700', color: colors.onSurface },
  engineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.secondaryContainer,
  },
  engineBadgeDeep: { backgroundColor: colors.tertiaryFixed },
  engineBadgeOffline: { backgroundColor: colors.warningContainer },
  engineBadgeText: { fontSize: 11, fontWeight: '700', color: colors.onSecondaryContainer },
  engineBadgeTextDeep: { color: colors.onTertiaryFixed },
  engineBadgeTextOffline: { color: colors.onWarningContainer },
  deepCallout: {
    marginBottom: 12,
    padding: 12,
    borderRadius: sizes.radius,
    backgroundColor: colors.tertiaryFixed,
    borderWidth: 1,
    borderColor: colors.tertiary,
    gap: 10,
  },
  deepCalloutHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  deepCalloutTexts: { flex: 1, gap: 2 },
  deepCalloutTitle: { fontSize: 13, fontWeight: '700', color: colors.onTertiaryFixed },
  deepCalloutHint: { fontSize: 12, color: colors.onTertiaryFixed, lineHeight: 17 },
  deepScanBtn: {
    minHeight: 44,
    borderRadius: sizes.radius,
    backgroundColor: colors.tertiary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
  },
  deepScanBtnText: { fontSize: 14, fontWeight: '700', color: colors.onPrimary },
  deepSubtleBtn: {
    minHeight: 44,
    borderRadius: sizes.radius,
    backgroundColor: colors.tertiaryFixed,
    borderWidth: 1,
    borderColor: colors.tertiary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
  },
  deepSubtleBtnText: { fontSize: 14, fontWeight: '700', color: colors.onTertiaryFixed },
  fieldsList: { gap: 8, marginBottom: 14 },
  fieldRow: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: sizes.radius,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.surfaceContainerHigh,
  },
  fieldRowWarn: {
    backgroundColor: colors.warningContainer,
    borderColor: colors.warning,
  },
  fieldRowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: colors.muted },
  warnTag: { fontSize: 11, fontWeight: '700', color: colors.onWarningContainer },
  fieldValue: { fontSize: 15, fontWeight: '700', color: colors.onSurface, marginTop: 2 },
  itemsBox: {
    marginBottom: 14,
    padding: 12,
    borderRadius: sizes.radius,
    backgroundColor: colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: colors.surfaceContainerHigh,
  },
  itemsHead: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  itemsTitle: { fontSize: 13, fontWeight: '700', color: colors.onSurface },
  itemsSum: { fontSize: 12, fontWeight: '600', color: colors.muted, ...tabular },
  itemsList: { gap: 0 },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  itemDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.surfaceContainerHigh },
  itemName: { flex: 1, minWidth: 0, fontSize: 13, color: colors.onSurface, fontWeight: '500' },
  itemPrice: { flexShrink: 0, fontSize: 13, fontWeight: '700', color: colors.onSurface, ...tabular },
  summaryBox: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceContainerHigh,
    gap: 4,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  summaryLabel: { fontSize: 12, fontWeight: '600', color: colors.muted },
  summaryValue: { fontSize: 13, fontWeight: '600', color: colors.muted, ...tabular },
  summaryDiscountLabel: { fontSize: 12, fontWeight: '700', color: colors.primaryStrong },
  summaryDiscountValue: { fontSize: 13, fontWeight: '700', color: colors.income, ...tabular },
  summaryFinalRow: { marginTop: 4, paddingTop: 6, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.surfaceContainerHigh },
  summaryFinalLabel: { fontSize: 13, fontWeight: '700', color: colors.onSurface },
  summaryFinalValue: { fontSize: 14, fontWeight: '700', color: colors.onSurface, ...tabular },
  resultActions: { gap: 8 },
});
