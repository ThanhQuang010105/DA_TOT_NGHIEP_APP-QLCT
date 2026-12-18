import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppError, Result } from '@/core/types';
import { fieldMsg, topMsg } from '@/shared/errors';
import { Icon } from '@/shared/Icon';
import { colors } from '@/shared/theme';
import { Banner, Button, Card, MoneyInput, Screen, TextField } from '@/shared/ui';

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
    <Screen footer={<Button testID="onboarding-start" label={busy ? 'Đang khởi tạo...' : 'Bắt đầu quản lý chi tiêu'} onPress={start} disabled={busy} />}>
      <View style={[styles.hero, { paddingTop: insets.top + 20 }]}>
        <View style={styles.badgeIcon}>
          <Icon name="account-balance-wallet" size={32} color={colors.onPrimary} />
        </View>
        <Text style={styles.stepPill}>THIẾT LẬP NHANH · 20 GIÂY</Text>
        <Text style={styles.title}>Tạo ví đầu tiên của bạn</Text>
        <Text style={styles.body}>
          Mọi khoản thu chi hàng ngày đều gắn với một ví. Bạn có thể thêm ví ngân hàng hoặc ví điện tử bất cứ lúc nào.
        </Text>
      </View>

      {topMsg(error) ? <Banner tone="danger" text={topMsg(error)!} /> : null}

      <Card>
        <TextField
          testID="onboarding-name"
          label="Tên ví"
          value={name}
          onChangeText={setName}
          maxLength={40}
          counterFrom={25}
          error={fieldMsg(error, 'name')}
        />
        <MoneyInput
          testID="onboarding-balance"
          label="Số dư hiện tại trong ví"
          value={balance}
          onChange={setBalance}
          error={fieldMsg(error, 'initialBalance')}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { paddingBottom: 20, alignItems: 'center', gap: 8 },
  badgeIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.primaryHero,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  stepPill: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: colors.primaryStrong,
    backgroundColor: colors.secondaryContainer,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.onSurface, textAlign: 'center', letterSpacing: -0.4 },
  body: { fontSize: 14, color: colors.muted, lineHeight: 21, textAlign: 'center', paddingHorizontal: 8 },
});
