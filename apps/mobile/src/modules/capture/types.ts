import type { CategoryKind, Clock, Id, IdGenerator, IsoDate, Result, Vnd, WalletType } from '@/core/types';

/** Nguồn thu nhận giao dịch tự động cho cả luồng Ảnh (Vinh) và Thông báo (Ý). */
export type CaptureSource = 'receipt_image' | 'screenshot_image' | 'bank_notification' | 'simulated_notification';

/** Bộ máy đã tạo ra kết quả tách trường. */
export type CaptureEngineKind = 'gemini' | 'mlkit_regex' | 'notification_regex';

/** Tầng suy luận AI: `fast` (nhanh, mặc định) hoặc `deep` (quét kỹ cho hóa đơn khó/lệch tổng). */
export type CaptureOcrTier = 'fast' | 'deep';

/** Các trường có thể bị gắn cờ độ tin cậy thấp để tô viền cam trên màn hình kiểm duyệt. */
export type CaptureFieldKey = 'amount' | 'categoryId' | 'occurredOn' | 'note';

/** Danh mục hoạt động hiện có trong DB được truyền cho AI / bộ khớp từ khóa. */
export interface CaptureCategoryOption {
  id: Id;
  code: string | null;
  name: string;
  kind: CategoryKind;
}

/** Ảnh đã chuẩn hóa kích thước & xoay EXIF sẵn sàng gửi OCR. */
export interface PreparedReceiptImage {
  uri: string;
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  width: number;
  height: number;
}

/** Một dòng hàng thô trả về từ OCR hóa đơn (trước hậu kiểm). */
export interface RawReceiptItem {
  name?: string | null;
  quantity?: number | string | null;
  unit?: string | null;
  lineTotalVnd?: number | string | null;
}

/** Một dòng hàng đã chuẩn hóa để hiển thị đối chiếu trên màn hình kiểm duyệt. */
export interface ReceiptLineItem {
  name: string;
  quantity: number;
  unit: string | null;
  lineTotalVnd: Vnd | null;
}

/** Dữ liệu thô trả về từ bộ máy OCR (Gemini Structured JSON hoặc ML Kit + Regex) trước khi hậu kiểm. */
export interface RawReceiptExtraction {
  source?: 'receipt_image' | 'screenshot_image';
  kind?: string | null;
  amountVnd?: number | string | null;
  occurredOn?: string | null;
  merchantName?: string | null;
  categoryId?: string | null;
  bankRefCode?: string | null;
  rawText?: string | null;
  items?: RawReceiptItem[] | null;
  discountVnd?: number | string | null;
  taxOrFeeVnd?: number | string | null;
  confidence?: number | null;
  fieldConfidence?: {
    amount?: number | null;
    occurredOn?: number | null;
    merchantName?: number | null;
    categoryId?: number | null;
  } | null;
}

/** Kết quả cuối cùng sau hậu kiểm nghiệp vụ, sẵn sàng điền vào biểu mẫu giao dịch. */
export interface ReceiptDraft {
  source: 'receipt_image' | 'screenshot_image';
  engine: CaptureEngineKind;
  ocrTier: CaptureOcrTier;
  /** `true` khi kết quả tầng nhanh có dấu hiệu hóa đơn khó (lệch tổng, thiếu tiền, độ tin cậy thấp) nên gợi ý Quét kỹ hơn. */
  needsDeepScan: boolean;
  kind: CategoryKind;
  amount: Vnd | null;
  occurredOn: IsoDate;
  /** `true` khi ảnh không có ngày nên hệ thống tự gán mặc định ngày hiện tại. */
  dateDefaultedToToday: boolean;
  merchantName: string | null;
  suggestedNote: string | null;
  categoryId: Id | null;
  bankRefCode: string | null;
  rawText: string | null;
  items: ReceiptLineItem[];
  itemsTotalVnd: Vnd | null;
  discountVnd: Vnd | null;
  taxOrFeeVnd: Vnd | null;
  /** `true` khi thành tiền từng dòng đã bao gồm VAT (hóa đơn GTGT cột sau thuế), tránh cộng thuế hai lần. */
  taxIncludedInItems: boolean;
  itemsMismatch: boolean;
  imageUri: string;
  confidence: number;
  lowConfidenceFields: CaptureFieldKey[];
  usedOfflineFallback: boolean;
}

export interface AnalyzeReceiptRequest {
  image: PreparedReceiptImage;
  categories: CaptureCategoryOption[];
  today: IsoDate;
  tier?: CaptureOcrTier;
}

/** Cổng hạ tầng OCR (do `src/infra/receiptOcr.ts` cài đặt; logic không gọi fetch/native trực tiếp). */
export interface ReceiptOcrEngine {
  analyzeImage(req: AnalyzeReceiptRequest): Promise<
    Result<{
      raw: RawReceiptExtraction;
      engine: CaptureEngineKind;
      usedOfflineFallback: boolean;
      tier?: CaptureOcrTier;
    }>
  >;
}

/** Cổng nhận diện văn bản ngoại tuyến trên thiết bị (ML Kit v2 bundled, cài đặt ở `src/infra/mlkitOcr.ts`). */
export interface OfflineTextRecognizerPort {
  isAvailable(): boolean;
  recognizeText(imageUri: string): Promise<Result<string>>;
}

/** Cổng chọn / chụp & chuẩn hóa ảnh (do `src/infra/receiptImage.ts` cài đặt). */
export interface ReceiptImagePickerPort {
  captureFromCamera(): Promise<Result<PreparedReceiptImage | null>>;
  pickFromLibrary(): Promise<Result<PreparedReceiptImage | null>>;
}

export interface CaptureServiceDeps {
  ocr: ReceiptOcrEngine;
  offlineRecognizer?: OfflineTextRecognizerPort;
  clock: Clock;
}

export interface CaptureService {
  analyzeReceiptImage(input: {
    image: PreparedReceiptImage;
    categories: CaptureCategoryOption[];
    tier?: CaptureOcrTier;
    /** Tự động leo thang sang tầng `deep` nếu tầng `fast` phát hiện dấu hiệu hóa đơn khó. */
    autoEscalate?: boolean;
  }): Promise<Result<ReceiptDraft>>;
}

// --- F08: Nhập giao dịch bằng văn bản (M2 chat & M3 dán SMS/email ngân hàng) ---

export const TEXT_ENTRY_MAX_LENGTH = 1_000;
export const MAX_CLARIFICATION_TURNS = 3;

export interface TextWalletOption {
  id: Id;
  name: string;
  type: WalletType;
}

export interface ClarificationTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface ClarificationSession {
  turns: ClarificationTurn[];
  followUpCount: number;
}

export interface RedactionSummary {
  masked: string;
  hadRedactions: boolean;
  maskedAccounts: number;
  strippedBalances: number;
  strippedPhones: number;
}

export type TextParseStatus = 'extracted' | 'needs_clarification' | 'not_transaction';

export interface RawTextTransactionItem {
  kind?: string | null;
  amountVnd?: number | string | null;
  occurredOn?: string | null;
  note?: string | null;
  categoryId?: string | null;
  walletId?: string | null;
  suspectedTransfer?: boolean | null;
  transferToWalletId?: string | null;
  bankRefCode?: string | null;
  confidence?: number | null;
  fieldConfidence?: {
    amount?: number | null;
    occurredOn?: number | null;
    categoryId?: number | null;
    walletId?: number | null;
    note?: number | null;
  } | null;
}

export interface RawTextParseResponse {
  status?: TextParseStatus | null;
  assistantMessage?: string | null;
  clarificationQuestion?: string | null;
  items?: RawTextTransactionItem[] | null;
}

export interface TextParseRequest {
  maskedText: string;
  clarificationTurns: ClarificationTurn[];
  wallets: TextWalletOption[];
  categories: CaptureCategoryOption[];
  today: IsoDate;
}

/** Cổng hạ tầng phân tích văn bản bằng AI (cài đặt tại `src/infra/textTransactionParser.ts`). */
export interface TextParserEngine {
  parseText(req: TextParseRequest): Promise<Result<RawTextParseResponse>>;
}

export interface CategoryAverageStats {
  categoryId: Id;
  count: number;
  totalAmount: Vnd;
  avgAmount: Vnd;
}

export interface TransferSuggestion {
  canTransfer: boolean;
  suggestedFromWalletId: Id | null;
  suggestedToWalletId: Id | null;
}

export interface UnusualAmountWarning {
  count: number;
  avgAmount: Vnd;
  ratio: number;
}

export interface DuplicateWarningInfo {
  existingId: Id;
  amount: Vnd;
  occurredOn: IsoDate;
  note: string | null;
  isSessionDraft: boolean;
}

export type TextDraftStatus = 'pending' | 'saved' | 'discarded';

export interface TextDraftItem {
  draftId: Id;
  transactionId: Id;
  kind: 'expense' | 'income';
  amount: Vnd;
  occurredOn: IsoDate;
  dateDefaultedToToday: boolean;
  dateClampedFromFuture: boolean;
  note: string | null;
  categoryId: Id;
  walletId: Id;
  bankRefCode: string | null;
  confidence: number;
  lowConfidence: boolean;
  usedFallback: boolean;
  duplicateWarning: DuplicateWarningInfo | null;
  transferSuggestion: TransferSuggestion | null;
  unusualAmount: UnusualAmountWarning | null;
  status: TextDraftStatus;
}

export interface TextExistingCandidate {
  id: Id;
  kind: 'expense' | 'income';
  amount: Vnd;
  occurredOn: IsoDate;
  note: string | null;
}

export interface TextAnalyzeInput {
  text: string;
  wallets: readonly TextWalletOption[];
  defaultWalletId: Id | null;
  categories: readonly CaptureCategoryOption[];
  clarificationSession: ClarificationSession | null;
  existingCandidates: readonly TextExistingCandidate[];
  pendingSessionDrafts: readonly TextDraftItem[];
  categoryStatsById: Readonly<Record<Id, CategoryAverageStats>>;
}

export type TextAnalyzeOutcome =
  | {
      kind: 'drafts';
      assistantMessage: string;
      drafts: TextDraftItem[];
      usedFallback: boolean;
      fallbackErrorCode: string | null;
      redactionCount: number;
      nextClarificationSession: null;
    }
  | {
      kind: 'clarification';
      assistantMessage: string;
      redactionCount: number;
      nextClarificationSession: ClarificationSession;
    }
  | {
      kind: 'clarification_limit_reached';
      assistantMessage: string;
      redactionCount: number;
      nextClarificationSession: null;
    }
  | {
      kind: 'not_transaction';
      assistantMessage: string;
      redactionCount: number;
      nextClarificationSession: null;
    }
  | {
      kind: 'fallback_empty';
      assistantMessage: string;
      errorCode: string;
      redactionCount: number;
      nextClarificationSession: null;
    }
  | {
      kind: 'quota_exceeded';
      assistantMessage: string;
      redactionCount: number;
      nextClarificationSession: ClarificationSession | null;
    };

/** Trạng thái hiện tại của một khoản đã đưa vào Hộp giao dịch nháp (người dùng có thể đã sửa ở đó). */
export interface ChatDraftSnapshot {
  draftId: Id;
  status: TextDraftStatus;
  kind: 'expense' | 'income';
  amount: Vnd;
  occurredOn: IsoDate;
  walletId: Id | null;
  categoryId: Id | null;
  note: string | null;
}

/** Cổng Hộp giao dịch nháp mà màn hình chat dùng; cài đặt ở `config` để `capture` không phụ thuộc `drafts`. */
export interface ChatInboxPort {
  add(drafts: readonly TextDraftItem[]): Promise<Result<void>>;
  snapshots(draftIds: readonly Id[]): Promise<ChatDraftSnapshot[]>;
  discard(draftId: Id): Promise<Result<unknown>>;
}

export interface TextCaptureServiceDeps {
  parser: TextParserEngine;
  clock: Clock;
  ids: IdGenerator;
}

export interface TextCaptureService {
  analyzeMessage(input: TextAnalyzeInput): Promise<Result<TextAnalyzeOutcome>>;
}
