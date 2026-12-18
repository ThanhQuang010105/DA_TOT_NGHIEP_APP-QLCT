import type { IsoDate } from '@/core/types';
import type { Category } from '@/modules/transactions';
import type { Wallet } from '@/modules/wallets';
import type { RecurringService } from '../types';

export interface RecurringUi {
  recurring: RecurringService;
  activeWallets: () => Promise<Wallet[]>;
  allWallets?: () => Promise<Wallet[]>;
  categoriesOf: (kind: 'expense' | 'income') => Promise<Category[]>;
  newId: () => string;
  today: () => IsoDate;
  onRemindRule?: () => Promise<void>;
}
