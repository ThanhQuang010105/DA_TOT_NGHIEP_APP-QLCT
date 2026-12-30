import { Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { useCaptureUi, useTransactionUi } from '@/config/ServicesContext';
import { t } from '@/core/i18n/vi';
import { ReceiptCapturePanel } from '@/modules/capture/ui';
import { TransactionForm } from '@/modules/transactions/ui';

/** SCR-10: thêm giao dịch (hỗ trợ cả Nhập thủ công lẫn Nhập bằng ảnh OCR). */
export default function NewTransactionRoute() {
  const ui = useTransactionUi();
  const captureUi = useCaptureUi();
  const { kind } = useLocalSearchParams<{ kind?: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: t('nav.fab.addTransaction') }} />
      <TransactionForm
        ui={ui}
        defaultKind={kind === 'income' ? 'income' : 'expense'}
        renderImageEntry={({ categories, onApplyDraft, onSwitchManual }) => (
          <ReceiptCapturePanel
            ui={captureUi}
            categories={categories.map((c) => ({ id: c.id, code: c.code, name: c.name, kind: c.kind }))}
            onApplyDraft={onApplyDraft}
            onSwitchManual={onSwitchManual}
          />
        )}
      />
    </>
  );
}
