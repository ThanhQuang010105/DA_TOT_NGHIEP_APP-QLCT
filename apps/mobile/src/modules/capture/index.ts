// Cửa chung của module `capture` (tách khỏi ui/index.ts để test Node không nạp react-native).
export type {
  AnalyzeReceiptRequest,
  CaptureCategoryOption,
  CaptureEngineKind,
  CaptureFieldKey,
  CaptureOcrTier,
  CaptureService,
  CaptureServiceDeps,
  CaptureSource,
  OfflineTextRecognizerPort,
  PreparedReceiptImage,
  RawReceiptExtraction,
  RawReceiptItem,
  ReceiptDraft,
  ReceiptImagePickerPort,
  ReceiptLineItem,
  ReceiptOcrEngine,
} from './types';
export { createCaptureService, noopOfflineTextRecognizer, noopReceiptOcrEngine } from './logic/captureService';
export { inferCategoryIdFromText, stripVietnameseDiacritics } from './logic/categoryKeywords';
export {
  DEDUP_MATCH_THRESHOLD,
  extractBankRefFromText,
  findBestDuplicateMatch,
  planDuplicateMerge,
  scoreDuplicateCandidate,
  type DedupCandidate,
  type DedupIncoming,
  type DedupMatch,
  type DedupMatchReason,
  type PlannedDuplicateMerge,
} from './logic/dedupEngine';
export { parseReceiptRawText } from './logic/parseReceiptRegex';
export {
  buildReceiptNote,
  formatReceiptQuantity,
  isBetterReceiptDraft,
  isReceiptImageLargeEnough,
  LOW_CONFIDENCE_THRESHOLD,
  MAX_RECEIPT_AMOUNT_VND,
  MIN_RECEIPT_AMOUNT_VND,
  MIN_RECEIPT_IMAGE_PX,
  normalizeMerchantName,
  normalizeReceiptDate,
  parseReceiptAdjustmentVnd,
  parseReceiptAmountVnd,
  resolveReceiptCategoryId,
  sanitizeReceiptDraft,
  sanitizeReceiptItems,
  shouldSuggestDeepScan,
} from './logic/sanitizeReceipt';
