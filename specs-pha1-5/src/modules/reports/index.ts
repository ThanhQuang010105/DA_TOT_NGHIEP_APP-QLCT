// Cửa chung của module `reports` (không có tầng data: số liệu lấy qua TransactionsApi).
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
export {
  MAX_DONUT_SLICES,
  buildDonutParts,
  buildDrilldownFilter,
  clampReportAnchor,
  formatBarAxisLabel,
  formatBarTooltipRange,
  formatPeriodRangeLabel,
  stepReportAnchor,
} from './logic/reportPresentation';
export type { DonutPart } from './logic/reportPresentation';
