import type { Clock, DateRange, Id, IsoDate, ReportPeriod, Result, Vnd } from '@/core/types';
import type { TransactionsApi } from '@/modules/transactions';

export type { ReportPeriod, DateRange };

export interface Totals {
  income: Vnd;
  expense: Vnd;
  net: number; // income - expense, có thể âm
}
export interface Change {
  expense: { diff: number; percent: number | null }; // percent null khi kỳ trước = 0
  income: { diff: number; percent: number | null };
}
export interface CategorySlice {
  categoryId: Id;
  name: string;
  icon: string;
  color: string;
  archived: boolean;
  total: Vnd;
  count: number;
  percentTenths: number; // phần mười của phần trăm: 615 = 61,5%
}
export interface Bar {
  from: IsoDate;
  to: IsoDate;
  income: Vnd;
  expense: Vnd;
}
export interface Report {
  period: ReportPeriod;
  range: DateRange;
  previousRange: DateRange;
  totals: Totals;
  previousTotals: Totals;
  change: Change;
  expenseSlices: CategorySlice[];
  incomeSlices: CategorySlice[]; // đã sắp theo BR-F05-06
  bars: Bar[]; // đã đủ mọi đoạn, kể cả đoạn 0
  isEmpty: boolean;
  canGoNext: boolean;
  canGoPrevious: boolean;
}

export interface ReportServiceDeps {
  transactions: Pick<TransactionsApi, 'sumByKind' | 'sumByCategory' | 'sumByDay' | 'listCategories'>;
  clock: Clock;
}
export interface ReportService {
  getReport(p: { period: ReportPeriod; anchor: IsoDate }): Promise<Result<Report>>;
  shiftAnchor(period: ReportPeriod, anchor: IsoDate, delta: -1 | 1): IsoDate;
}
