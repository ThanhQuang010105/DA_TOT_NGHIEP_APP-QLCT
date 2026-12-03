// Cửa chung của module `reports` (không có tầng data: số liệu lấy qua TransactionsApi). `ui` thêm ở T31.
export type {
  Bar,
  CategorySlice,
  Change,
  Report,
  ReportService,
  ReportServiceDeps,
  Totals,
} from './types';
export { createReportService } from './logic/reportService';
export { buildBars, segmentsOf } from './logic/buildBars';
export { buildSlices } from './logic/buildSlices';
