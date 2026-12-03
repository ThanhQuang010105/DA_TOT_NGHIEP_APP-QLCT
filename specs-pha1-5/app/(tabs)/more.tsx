import { Icon, type IconName } from '@/shared/Icon';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, sizes } from '@/shared/theme';
import { IconBadge, ListRow, TabHeader } from '@/shared/ui';


/** SCR-03 Menu "Thêm": bảy mục theo thứ tự cố định (10 §2). Không có số đếm hay huy hiệu ở bản đầu. */
const ITEMS: { label: string; icon: IconName; href: string }[] = [
  { label: 'Ví', icon: 'account-balance-wallet', href: '/wallets' },
  { label: 'Chuyển tiền', icon: 'swap-horiz', href: '/transfer/new' },
  { label: 'Hạng mục', icon: 'category', href: '/settings/categories' },
  { label: 'Thẻ', icon: 'sell', href: '/settings/tags' },
  { label: 'Giao dịch định kỳ', icon: 'event-repeat', href: '/recurring' },
  { label: 'Mục tiêu tiết kiệm', icon: 'flag', href: '/goals' },
  { label: 'Cài đặt', icon: 'settings', href: '/settings' },
  { label: 'Tài khoản & Đồng bộ', icon: 'cloud-sync', href: '/settings/account' },
];

export default function MoreScreen() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} testID="screen-more">
    <TabHeader title="Thêm" />
    <ScrollView>
      <View style={styles.list}>
        {ITEMS.map((it) => (
          <ListRow key={it.href} testID={`more-${it.href}`} title={it.label} left={<IconBadge icon={it.icon} color={colors.primaryStrong} size={40} />} chevron onPress={() => router.push(it.href as never)} />
        ))}
      </View>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: sizes.title, fontWeight: '700', color: colors.onSurface, padding: 16 },
  list: { marginHorizontal: 16, marginTop: 8, borderRadius: sizes.radiusCard, overflow: 'hidden' },
});
