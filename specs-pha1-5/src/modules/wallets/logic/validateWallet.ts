import { t, type ViKey } from '@/core/i18n/vi';
import { validateInitialBalance } from '@/core/money';
import { normalizeColor } from '@/core/palette';
import { normalizeDisplayName, normalizeNameKey } from '@/core/text';
import { vnd, type FieldError } from '@/core/types';
import { WALLET_NAME_MAX, WALLET_TYPES } from '@/core/wallet';
import type { CreateWalletInput, ValidWalletValue, WalletFieldErrors } from '../types';

const fe = (code: string): FieldError => ({ code, message: t(`error.${code}` as ViKey) });

export function validateWalletDraft(d: Omit<CreateWalletInput, 'id'>): {
  errors: WalletFieldErrors;
  value: ValidWalletValue | null;
} {
  const errors: WalletFieldErrors = {};

  const name = normalizeDisplayName(d.name);
  if (name === '') errors.name = fe('WALLET_NAME_REQUIRED');
  else if ([...name].length > WALLET_NAME_MAX) errors.name = fe('WALLET_NAME_TOO_LONG');

  if (!(WALLET_TYPES as readonly string[]).includes(d.type)) errors.type = fe('WALLET_TYPE_INVALID');

  const balanceCode = validateInitialBalance(d.initialBalance);
  if (balanceCode) errors.initialBalance = fe(balanceCode);

  const color = normalizeColor(d.color);
  if (color === null) errors.color = fe('WALLET_COLOR_INVALID');

  if (Object.keys(errors).length > 0 || color === null) return { errors, value: null };
  return {
    errors,
    value: {
      name,
      nameKey: normalizeNameKey(name),
      type: d.type,
      initialBalance: vnd(d.initialBalance ?? 0),
      color,
    },
  };
}
