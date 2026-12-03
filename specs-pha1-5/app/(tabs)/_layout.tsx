import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { t, type ViKey } from '@/core/i18n/vi';
import { Icon, type IconName } from '@/shared/Icon';
import { colors } from '@/shared/theme';

/** 5 tab, thứ tự cố định (10 §2). Biểu tượng Material: dashboard, receipt-long, bar-chart, account-balance-wallet, more-horiz. */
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
        tabBarStyle: {
          backgroundColor: colors.surface,
          height: 68,
          paddingTop: 6,
          paddingBottom: 8,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.surfaceContainerHigh,
          elevation: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', letterSpacing: 0.1 },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: t(tab.title),
            tabBarButtonTestID: `tab-${tab.name}`,
            tabBarIcon: ({ color, focused }) => (
              <View style={[styles.pill, focused && styles.pillFocused]}>
                <Icon name={tab.icon} size={22} color={color as string} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  pill: { width: 56, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  pillFocused: { backgroundColor: colors.secondaryContainer },
});
