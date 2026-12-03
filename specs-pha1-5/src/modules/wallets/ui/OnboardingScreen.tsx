import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { AppError, Result } from '@/core/types';
import { fieldMsg, topMsg } from '@/shared/errors';
import { colors, sizes } from '@/shared/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, MoneyInput, Screen, TextField } from '@/shared/ui';

/**
 * SCR-01: chào mừng và tạo ví đầu tiên. Không có nút "Bỏ qua" (cần ít nhất một ví).
 * `onSubmit` ghi ví + ví mặc định + `onboarded` trong MỘT giao dịch SQL (do chỗ ghép cấp) rồi chuyển vào app.
 */
export function OnboardingScreen(props: {
  onSubmit: (v: { name: string; initialBalance: number | null }) => Promise<Result<void>>;
}) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('Tiền mặt');
  const [balance, setBalance] = useState<number | null>(0);
  const [error, setError] = useState<AppError | null>(null);
  const [busy, setBusy] = useState(false);

  const start = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = await props.onSubmit({ name, initialBalance: balance });
      if (!r.ok) setError(r.error);
    } catch {
      setError({ code: 'SAVE_ERROR', message: 'Không lưu được. Hãy thử lại.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen footer={<Button testID="onboarding-start" label="Bắt đầu" onPress={start} disabled={busy} />}>
      <View style={{ paddingTop: insets.top + 24, paddingBottom: 24 }}>
        <Text style={styles.title}>Chào mừng</Text>
        <Text style={styles.body}>Ghi lại thu chi hằng ngày, theo dõi ngân sách và mục tiêu tiết kiệm của bạn. Hãy tạo ví đầu tiên để bắt đầu.</Text>
      </View>
      {topMsg(error) ? <Text style={styles.top}>{topMsg(error)}</Text> : null}
      <TextField testID="onboarding-name" label="Tên ví" value={name} onChangeText={setName} maxLength={40} counterFrom={0} error={fieldMsg(error, 'name')} />
      <MoneyInput testID="onboarding-balance" label="Số dư ban đầu" value={balance} onChange={setBalance} error={fieldMsg(error, 'initialBalance')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '700', color: colors.onSurface, marginBottom: 8 },
  body: { fontSize: sizes.body + 1, color: colors.muted, lineHeight: 22 },
  top: { color: colors.danger, backgroundColor: '#FDECEA', padding: 12, borderRadius: 8, marginBottom: 12, fontSize: 14 },
});
