import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { IconName } from '@/shared/Icon';
import { colors, shadow, sizes } from '@/shared/theme';
import { IconBadge, ListRow, TabHeader } from '@/shared/ui';

interface MenuItem {
  label: string;
  sub: string;
  icon: IconName;
  color: string;
  href: string;
}

/**
 * SCR-03 Menu "Thêm": chia thành 3 nhóm có chủ đích theo phong cách Super-App,
 * giữ nguyên đầy đủ các mục và `testID="more-<href>"` (10 §2).
 */
const GROUPS: { title: string; items: MenuItem[] }[] = [
  {
    title: 'Tài sản & Kế hoạch tài chính',
    items: [
      { label: 'Giao dịch chờ xác nhận', sub: 'Khoản nhập từ chat và ảnh hóa đơn', icon: 'inbox', color: colors.warning, href: '/drafts' },
      { label: 'Ví', sub: 'Tiền mặt, ngân hàng & ví điện tử', icon: 'account-balance-wallet', color: colors.primary, href: '/wallets' },
      { label: 'Chuyển tiền', sub: 'Điều chuyển số dư nội bộ giữa các ví', icon: 'swap-horiz', color: colors.transfer, href: '/transfer/new' },
      { label: 'Giao dịch định kỳ', sub: 'Hóa đơn hàng tháng & khoản thu lặp lại', icon: 'event-repeat', color: colors.warning, href: '/recurring' },
      { label: 'Mục tiêu tiết kiệm', sub: 'Theo dõi tích lũy cho kế hoạch lớn', icon: 'flag', color: colors.success, href: '/goals' },
    ],
  },
  {
    title: 'Phân loại sổ thu chi',
    items: [
      { label: 'Danh mục', sub: 'Tuỳ chỉnh nhóm chi tiêu & thu nhập', icon: 'category', color: colors.primaryStrong, href: '/settings/categories' },
      { label: 'Nhãn', sub: 'Gom giao dịch theo sự kiện, chuyến đi', icon: 'sell', color: colors.tertiaryContainer, href: '/settings/tags' },
    ],
  },
  {
    title: 'Hệ thống & Đám mây',
    items: [
      { label: 'Tài khoản & Đồng bộ', sub: 'Sao lưu đám mây & đồng bộ đa thiết bị', icon: 'cloud-sync', color: colors.transfer, href: '/settings/account' },
      { label: 'Cài đặt', sub: 'Thông báo ngân sách, giờ nhắc & thông tin', icon: 'settings', color: colors.secondary, href: '/settings' },
    ],
  },
];

export default function MoreScreen() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }} testID="screen-more">
      <TabHeader title="Tiện ích" subtitle="Quản lý ví, kế hoạch & cài đặt" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, gap: 18 }}>
        {GROUPS.map((g) => (
          <View key={g.title} style={{ gap: 8 }}>
            <Text style={styles.groupTitle}>{g.title}</Text>
            <View style={styles.listCard}>
              {g.items.map((it) => (
                <ListRow
                  key={it.href}
                  testID={`more-${it.href}`}
                  title={it.label}
                  subtitle={it.sub}
                  left={<IconBadge icon={it.icon} color={it.color} size={42} />}
                  chevron
                  onPress={() => router.push(it.href as never)}
                />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  groupTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.muted,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    paddingHorizontal: 4,
  },
  listCard: {
    borderRadius: sizes.radiusCard,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
});
