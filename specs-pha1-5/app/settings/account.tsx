import { Stack, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { AuthSession, SyncStatus } from '@/config/composition';
import { useServices } from '@/config/ServicesContext';
import { notifyDataChanged } from '@/shared/dataEvents';
import { Icon, type IconName } from '@/shared/Icon';
import { colors, sizes, tabular } from '@/shared/theme';
import { Banner, Button, Card, ConfirmDialog, IconBadge, Screen, Skeleton, useSnackbar } from '@/shared/ui';

function formatSyncTimestamp(iso: string | null): string {
  if (!iso) return 'Chưa đồng bộ lần nào';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function getSyncBadge(status: SyncStatus | null): {
  label: string;
  bg: string;
  fg: string;
  icon: IconName;
} {
  switch (status?.state) {
    case 'syncing':
      return {
        label: 'Đang đồng bộ...',
        bg: colors.tertiaryFixed,
        fg: colors.onTertiaryFixed,
        icon: 'sync',
      };
    case 'offline':
      return {
        label: 'Ngoại tuyến — chờ có mạng để đồng bộ',
        bg: colors.warningContainer,
        fg: colors.onWarningContainer,
        icon: 'cloud-off',
      };
    case 'error':
      return {
        label: 'Lỗi đồng bộ',
        bg: colors.errorContainer,
        fg: colors.onErrorContainer,
        icon: 'error-outline',
      };
    default:
      return {
        label: 'Đã đồng bộ an toàn',
        bg: colors.secondaryContainer,
        fg: colors.primaryStrong,
        icon: 'cloud-done',
      };
  }
}

export default function AccountSyncRoute() {
  const s = useServices();
  const router = useRouter();
  const snackbar = useSnackbar();

  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerInfo, setBannerInfo] = useState<string | null>(null);

  const [authBusy, setAuthBusy] = useState<'login' | 'signup' | 'google' | 'signout' | null>(null);
  const [syncBusy, setSyncBusy] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  const refreshState = useCallback(async () => {
    const [curSession, curStatus] = await Promise.all([
      s.auth.getSession(),
      s.sync.getStatus(),
    ]);
    setSession(curSession);
    setSyncStatus(curStatus);
  }, [s]);

  useEffect(() => {
    let alive = true;
    void refreshState()
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });

    const unsubAuth = s.auth.onAuthStateChange((nextSession) => {
      if (!alive) return;
      setSession(nextSession);
      void s.sync.getStatus().then((st) => {
        if (alive) setSyncStatus(st);
      });
    });

    const unsubSync = s.sync.subscribe((nextStatus) => {
      if (!alive) return;
      setSyncStatus(nextStatus);
    });

    return () => {
      alive = false;
      unsubAuth();
      unsubSync();
    };
  }, [s, refreshState]);

  const clearErrors = () => {
    setEmailError(null);
    setPasswordError(null);
    setBannerError(null);
    setBannerInfo(null);
  };

  const applyAuthFailure = (error: { code: string; message: string; field?: string }) => {
    if (error.code === 'AUTH_CONFIRMATION_REQUIRED') {
      setBannerInfo(error.message);
      return;
    }
    if (error.field === 'email') {
      setEmailError(error.message);
    } else if (error.field === 'password') {
      setPasswordError(error.message);
    } else {
      setBannerError(error.message);
    }
  };

  const finalizeSignedIn = async (nextSession: AuthSession, successPrefix: string) => {
    setSession(nextSession);
    const syncRes = await s.sync.syncNow();
    await refreshState();
    notifyDataChanged();

    if (syncRes.ok) {
      snackbar.show({
        message: `${successPrefix} Đã đồng bộ (${syncRes.pushed} đẩy lên, ${syncRes.pulled} tải về).`,
      });
    } else if (syncRes.reason === 'offline') {
      snackbar.show({
        message: `${successPrefix} Đang ngoại tuyến — dữ liệu sẽ tự đồng bộ khi có mạng.`,
      });
    } else {
      snackbar.show({
        message: `${successPrefix} Đồng bộ tạm thời chưa hoàn tất: ${syncRes.error ?? 'Lỗi đồng bộ.'}`,
      });
    }

    const activeWallets = await s.wallets.listActiveWallets();
    if (activeWallets.length > 0) {
      await s.settings.set('onboarded', '1');
      const defaultId = await s.settings.get('default_wallet_id');
      if (!defaultId) {
        const fallbackId = await s.wallets.getDefaultWalletId();
        if (fallbackId) await s.settings.set('default_wallet_id', fallbackId);
      }
      if (router.canDismiss()) router.dismissAll();
      router.replace('/(tabs)');
      return;
    }

    const isOnboarded = await s.onboarding.isOnboarded();
    if (router.canDismiss()) router.dismissAll();
    router.replace(isOnboarded ? '/(tabs)' : '/onboarding');
  };

  const handleSignIn = async () => {
    clearErrors();
    setAuthBusy('login');
    try {
      const res = await s.auth.signInWithEmail(email, password);
      if (!res.ok) {
        applyAuthFailure(res.error);
        return;
      }
      setPassword('');
      await finalizeSignedIn(res.value, 'Đăng nhập thành công.');
    } finally {
      setAuthBusy(null);
    }
  };

  const handleSignUp = async () => {
    clearErrors();
    setAuthBusy('signup');
    try {
      const res = await s.auth.signUpWithEmail(email, password);
      if (!res.ok) {
        applyAuthFailure(res.error);
        return;
      }
      setPassword('');
      await finalizeSignedIn(res.value, 'Đăng ký tài khoản thành công.');
    } finally {
      setAuthBusy(null);
    }
  };

  const handleGoogleSignIn = async () => {
    clearErrors();
    setAuthBusy('google');
    try {
      const res = await s.auth.signInWithGoogle();
      if (!res.ok) {
        applyAuthFailure(res.error);
        return;
      }
      setBannerInfo(
        'Trình duyệt đang mở trang đăng nhập Google. Sau khi xác thực, hệ thống sẽ tự quay lại ứng dụng và đồng bộ dữ liệu.',
      );
    } finally {
      setAuthBusy(null);
    }
  };

  const handleSyncNow = async () => {
    setSyncBusy(true);
    try {
      const res = await s.sync.syncNow();
      await refreshState();
      if (res.ok) {
        if (res.pulled > 0) notifyDataChanged();
        snackbar.show({
          message: `Đã đồng bộ xong (${res.pushed} đẩy lên, ${res.pulled} tải về).`,
        });
      } else if (res.reason === 'offline') {
        snackbar.show({ message: 'Ngoại tuyến — chờ có mạng để đồng bộ.' });
      } else if (res.reason === 'unauthenticated') {
        snackbar.show({ message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' });
      } else {
        snackbar.show({ message: res.error ?? 'Lỗi đồng bộ dữ liệu.' });
      }
    } finally {
      setSyncBusy(false);
    }
  };

  const performSignOut = async () => {
    setConfirmSignOut(false);
    setAuthBusy('signout');
    try {
      const res = await s.auth.signOut({ clearLocalData: true });
      notifyDataChanged();
      const remainingSession = await s.auth.getSession();
      if (!remainingSession) {
        snackbar.show({ message: res.ok ? 'Đã đăng xuất.' : res.error.message });
        if (router.canDismiss()) router.dismissAll();
        router.replace('/auth');
        return;
      }
      await refreshState();
      if (!res.ok) {
        snackbar.show({ message: res.error.message });
      }
    } finally {
      setAuthBusy(null);
    }
  };

  const handleSignOutPress = async () => {
    setAuthBusy('signout');
    let remaining = 0;
    try {
      let latestStatus = await s.sync.getStatus();
      if (latestStatus.pendingCount > 0) {
        await s.sync.syncNow();
        latestStatus = await s.sync.getStatus();
      }
      setSyncStatus(latestStatus);
      remaining = latestStatus.pendingCount;
    } finally {
      setAuthBusy(null);
    }

    if (remaining > 0) {
      setConfirmSignOut(true);
      return;
    }
    await performSignOut();
  };

  const badge = getSyncBadge(syncStatus);
  const pendingCount = syncStatus?.pendingCount ?? 0;

  return (
    <Screen testID="screen-account">
      <Stack.Screen options={{ headerShown: true, title: 'Tài khoản & Đồng bộ' }} />

      {loading ? (
        <Skeleton lines={6} height={24} />
      ) : session ? (
        <View>
          <Card testID="account-signed-in-card">
            <View style={styles.headerRow}>
              <IconBadge icon="verified-user" color={colors.primary} size={48} />
              <View style={styles.headerText}>
                <Text style={styles.cardTitle} testID="account-email">
                  {session.email ?? 'Tài khoản đã đăng nhập'}
                </Text>
                <Text style={styles.cardSub}>
                  {session.provider === 'google'
                    ? 'Xác thực qua Google OAuth'
                    : 'Xác thực qua Email & mật khẩu'}
                </Text>
              </View>
            </View>
          </Card>

          <Card testID="account-sync-card">
            <Text style={styles.sectionTitle}>Trạng thái đồng bộ đám mây</Text>
            <View style={[styles.badge, { backgroundColor: badge.bg }]} testID="sync-status-badge">
              <Icon name={badge.icon} size={17} color={badge.fg} />
              <Text style={[styles.badgeText, { color: badge.fg }]}>{badge.label}</Text>
            </View>

            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Lần đồng bộ gần nhất</Text>
              <Text style={styles.metaValue} testID="sync-last-at">
                {formatSyncTimestamp(syncStatus?.lastSyncAt ?? null)}
              </Text>
            </View>

            <View style={[styles.metaRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
              <Text style={styles.metaLabel}>Thay đổi cục bộ chờ đẩy</Text>
              <Text style={styles.metaValue} testID="sync-pending-count">
                {pendingCount}
              </Text>
            </View>

            {syncStatus?.state === 'error' && syncStatus.lastError ? (
              <View style={{ marginTop: 12 }}>
                <Banner tone="danger" text={syncStatus.lastError} testID="sync-error-detail" />
              </View>
            ) : null}
          </Card>

          <View style={styles.actions}>
            <Button
              label={syncBusy || syncStatus?.state === 'syncing' ? 'Đang đồng bộ...' : 'Đồng bộ ngay'}
              onPress={() => void handleSyncNow()}
              disabled={syncBusy || syncStatus?.state === 'syncing' || authBusy !== null}
              testID="sync-now-button"
            />
            <Button
              label={authBusy === 'signout' ? 'Đang đăng xuất...' : 'Đăng xuất'}
              variant="danger"
              onPress={() => void handleSignOutPress()}
              disabled={authBusy !== null || syncBusy}
              testID="sign-out-button"
            />
          </View>
        </View>
      ) : (
        <View>
          <Card testID="account-offline-card">
            <View style={styles.headerRow}>
              <IconBadge icon="cloud-off" color={colors.transfer} size={48} />
              <View style={styles.headerText}>
                <Text style={styles.cardTitle} testID="offline-status-title">
                  Đang dùng ngoại tuyến (dữ liệu lưu trên máy)
                </Text>
                <Text style={styles.cardSub}>
                  Đăng nhập hoặc đăng ký để sao lưu lên đám mây và đồng bộ giữa nhiều thiết bị.
                </Text>
              </View>
            </View>
            {pendingCount > 0 ? (
              <Text style={styles.pendingNote} testID="offline-pending-note">
                Hiện có {pendingCount} thay đổi cục bộ sẽ tự động được gán vào tài khoản và đồng bộ sau khi đăng nhập.
              </Text>
            ) : null}
          </Card>

          <Card>
            <Text style={styles.sectionTitle}>Đăng nhập hoặc tạo tài khoản</Text>

            {bannerError ? <Banner tone="danger" text={bannerError} testID="auth-error-banner" /> : null}
            {bannerInfo ? <Banner tone="info" text={bannerInfo} testID="auth-info-banner" /> : null}

            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                testID="auth-email-input"
                value={email}
                onChangeText={(v) => {
                  setEmail(v);
                  if (emailError) setEmailError(null);
                }}
                placeholder="email@example.com"
                placeholderTextColor={colors.outline}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="emailAddress"
                editable={authBusy === null}
                style={[styles.input, emailError ? styles.inputError : null]}
                accessibilityLabel="Email"
              />
              {emailError ? (
                <Text style={styles.fieldError} testID="auth-email-error">
                  {emailError}
                </Text>
              ) : null}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Mật khẩu</Text>
              <View style={[styles.passwordWrap, passwordError ? styles.inputError : null]}>
                <TextInput
                  testID="auth-password-input"
                  value={password}
                  onChangeText={(v) => {
                    setPassword(v);
                    if (passwordError) setPasswordError(null);
                  }}
                  placeholder="Ít nhất 6 ký tự"
                  placeholderTextColor={colors.outline}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="password"
                  editable={authBusy === null}
                  style={styles.passwordInput}
                  accessibilityLabel="Mật khẩu"
                />
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setShowPassword((prev) => !prev)}
                  style={styles.togglePass}
                  testID="auth-toggle-password"
                >
                  <Text style={styles.togglePassText}>{showPassword ? 'Ẩn' : 'Hiện'}</Text>
                </Pressable>
              </View>
              {passwordError ? (
                <Text style={styles.fieldError} testID="auth-password-error">
                  {passwordError}
                </Text>
              ) : null}
            </View>

            <View style={styles.authButtons}>
              <Button
                label={authBusy === 'login' ? 'Đang đăng nhập...' : 'Đăng nhập'}
                onPress={() => void handleSignIn()}
                disabled={authBusy !== null}
                testID="auth-sign-in-button"
              />
              <Button
                label={authBusy === 'signup' ? 'Đang đăng ký...' : 'Đăng ký'}
                variant="secondary"
                onPress={() => void handleSignUp()}
                disabled={authBusy !== null}
                testID="auth-sign-up-button"
              />
            </View>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>hoặc</Text>
              <View style={styles.dividerLine} />
            </View>

            <Button
              label={authBusy === 'google' ? 'Đang mở Google...' : 'Đăng nhập bằng Google'}
              variant="secondary"
              onPress={() => void handleGoogleSignIn()}
              disabled={authBusy !== null}
              testID="auth-google-button"
            />
            {authBusy !== null ? (
              <View style={styles.busyRow}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.busyText}>Đang kết nối máy chủ xác thực...</Text>
              </View>
            ) : null}
            <Text style={styles.oauthHint}>
              Đăng nhập Google mở trình duyệt xác thực và quay lại ứng dụng qua chitieu://auth/callback.
            </Text>
          </Card>
        </View>
      )}

      <ConfirmDialog
        visible={confirmSignOut}
        title="Còn thay đổi chưa đồng bộ"
        body={`Hiện còn ${pendingCount} thay đổi cục bộ chưa được đồng bộ lên đám mây. Nếu đăng xuất ngay, các thay đổi chưa đồng bộ này sẽ bị xóa khỏi thiết bị để tránh lẫn dữ liệu tài khoản khác. Bạn có chắc muốn đăng xuất?`}
        confirmLabel="Đăng xuất"
        cancelLabel="Hủy"
        destructive
        onCancel={() => setConfirmSignOut(false)}
        onConfirm={() => void performSignOut()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerText: { flex: 1, gap: 3 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.onSurface },
  cardSub: { fontSize: 13, color: colors.muted, lineHeight: 19 },
  pendingNote: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.surfaceContainerHighest,
    fontSize: 13,
    color: colors.primaryStrong,
    lineHeight: 19,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.onSurface, marginBottom: 12 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    marginBottom: 12,
  },
  badgeText: { fontSize: 13, fontWeight: '700' },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.surfaceContainerHighest,
    gap: 12,
  },
  metaLabel: { fontSize: 14, color: colors.muted, flex: 1 },
  metaValue: { fontSize: 14, fontWeight: '700', color: colors.onSurface, ...tabular },
  actions: { gap: 12, marginTop: 4 },
  field: { gap: 6, marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '600', color: colors.muted },
  input: {
    minHeight: sizes.minTouch + 2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: sizes.radius,
    paddingHorizontal: 14,
    fontSize: 15,
    backgroundColor: colors.surface,
    color: colors.onSurface,
  },
  passwordWrap: {
    minHeight: sizes.minTouch + 2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: sizes.radius,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    minHeight: sizes.minTouch,
    paddingHorizontal: 14,
    fontSize: 15,
    color: colors.onSurface,
  },
  togglePass: {
    minHeight: sizes.minTouch,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  togglePassText: { fontSize: 13, fontWeight: '700', color: colors.primaryStrong },
  inputError: { borderColor: colors.error },
  fieldError: { fontSize: 12, fontWeight: '500', color: colors.error },
  authButtons: { gap: 10, marginTop: 4 },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 14,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.surfaceContainerHighest },
  dividerText: { fontSize: 13, color: colors.muted },
  busyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
  },
  busyText: { fontSize: 13, color: colors.muted },
  oauthHint: { fontSize: 12, color: colors.muted, lineHeight: 18, marginTop: 10 },
});
