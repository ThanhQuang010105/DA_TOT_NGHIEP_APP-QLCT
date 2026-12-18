import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { formatVnd } from '@/core/money';
import { Chip } from '@/shared/ui';
import { colors } from '@/shared/theme';
import type { Wallet } from '../types';

/**
 * Chọn ví bằng hàng chip cuộn ngang (10 §8). Mặc định chỉ nhận ví đang dùng; màn hình gọi cấp danh sách.
 * `balances` tùy chọn: có thì hiện số dư dưới tên và cảnh báo "Số dư đang âm" (không chặn).
 */
export function WalletPicker(props: {
  wallets: Wallet[];
  value: string | null;
  onChange: (id: string) => void;
  exclude?: string[];
  balances?: Record<string, number>;
  testID?: string;
}) {
  const list = props.wallets.filter((w) => !(props.exclude ?? []).includes(w.id));
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }} testID={props.testID ?? 'wallet-picker-root'}>
      {list.map((w) => {
        const bal = props.balances?.[w.id];
        return (
          <View key={w.id} style={{ alignItems: 'center' }}>
            <Chip testID={`wallet-picker-${w.id}`} label={w.name} selected={w.id === props.value} onPress={() => props.onChange(w.id)} />
            {bal !== undefined ? (
              <Text style={[styles.bal, bal < 0 && { color: colors.warning }]}>{bal < 0 ? 'Số dư đang âm' : formatVnd(bal)}</Text>
            ) : null}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({ bal: { fontSize: 12, color: colors.muted, marginTop: 2 } });
