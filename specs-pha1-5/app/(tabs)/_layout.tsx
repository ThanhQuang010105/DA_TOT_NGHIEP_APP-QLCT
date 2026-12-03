import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { t, type ViKey } from '@/core/i18n/vi';
import { Icon, type IconName } from '@/shared/Icon';
import { colors } from '@/shared/theme';

/** 5 tab, thứ tự cố định (10 §2). Biểu tượng theo GUI.md: dashboard, receipt_long, bar_chart, account_balance_wallet, more_horiz. */
const TABS: { name: string; title: ViKey; icon: IconName }[] = [
  { name: 'index', title: 'nav.tab.home', icon: 'dashboard' },
  { name: 'transactions', title: 'nav.tab.transactions', icon: 'receipt-long' },
  { name: 'reports', title: 'nav.tab.reports', icon: 'bar-chart' },
  { name: 'budgets', title: 'nav.tab.budgets', icon: 'account-balance-wallet' },
  { name: 'more', title: 'nav.tab.more', icon: 'more-horiz' },
];

export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="initialRoute" // REQ-NAV-04: từ tab khác Back về tab 1, từ tab 1 thoát app
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true, // REQ-NAV-05
        tabBarActiveTintColor: colors.primaryStrong,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surface, height: 72, paddingTop: 6, paddingBottom: 8, borderTopWidth: 0, elevation: 12 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.title),
            tabBarButtonTestID: `tab-${tab.name}`,
            // Vòng nền dạng viên thuốc quanh biểu tượng của tab đang chọn (GUI.md)
            tabBarIcon: ({ color, focused }) => (
              <View style={[styles.pill, focused && { backgroundColor: colors.secondaryContainer }]}>
                <Icon name={tab.icon} size={24} color={color as string} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  pill: { width: 64, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
