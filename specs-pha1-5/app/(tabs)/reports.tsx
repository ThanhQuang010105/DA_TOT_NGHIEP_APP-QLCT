import React from 'react';
import { useReportUi } from '@/config/ServicesContext';
import { ReportScreen } from '@/modules/reports/ui';

/** SCR-50. */
export default function ReportsTab() {
  return <ReportScreen ui={useReportUi()} />;
}
