import { validateIsoDateForEntry } from '@/core/date';
import { t, type ViKey } from '@/core/i18n/vi';
import { validateAmount } from '@/core/money';
import type { FieldError } from '@/core/types';
import type { CreateTransferInput, TransferFieldErrors, TransferValidationContext } from '../types';
import { NOTE_MAX, normalizeNote } from './validateDraft';

const fe = (code: string, messageKey: ViKey = `error.${code}` as ViKey): FieldError => ({
  code,
  message: t(messageKey),
});

export function validateTransferDraft(
  d: Omit<CreateTransferInput, 'id'>,
  ctx: TransferValidationContext,
): TransferFieldErrors {
  const errors: TransferFieldErrors = {};

  const side = (
    key: 'fromWalletId' | 'toWalletId',
    ctxWallet: { archived: boolean } | null,
    requiredKey: ViKey,
  ) => {
    const id = d[key];
    if (id === null) errors[key] = fe('WALLET_REQUIRED', requiredKey);
    else if (ctxWallet === null) errors[key] = fe('WALLET_NOT_FOUND');
    else if (ctxWallet.archived && ctx.existing?.[key] !== id) errors[key] = fe('WALLET_ARCHIVED');
  };
  side('fromWalletId', ctx.from, 'error.WALLET_REQUIRED_FROM');
  side('toWalletId', ctx.to, 'error.WALLET_REQUIRED_TO');

  // BR-F03-15: ví nguồn khác ví đích, lỗi gắn vào ví đích.
  if (!errors.toWalletId && d.fromWalletId !== null && d.fromWalletId === d.toWalletId) {
    errors.toWalletId = fe('TRANSFER_SAME_WALLET');
  }

  const amountErr = validateAmount(d.amount);
  if (amountErr) errors.amount = amountErr;

  const dateCode = validateIsoDateForEntry(d.occurredOn, ctx.today);
  if (dateCode) errors.occurredOn = fe(dateCode);

  const note = normalizeNote(d.note);
  if (note !== null && [...note].length > NOTE_MAX) errors.note = fe('NOTE_TOO_LONG');

  return errors;
}
