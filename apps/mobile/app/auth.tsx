import { Stack, useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useServices } from '@/config/ServicesContext';
import { notifyDataChanged } from '@/shared/dataEvents';
import { Icon } from '@/shared/Icon';
import { colors, sizes } from '@/shared/theme';
import { Banner, Button, Card, Screen, Segmented, useSnackbar } from '@/shared/ui';

type AuthMode = 'login' | 'signup';

export default function AuthGateRoute() {
  const s = useServices();
  const router = useRouter();
  const snackbar = useSnackbar();

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
      return () => sub.remove();
    }, []),
  );

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerInfo, setBannerInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState<'submit' | 'google' | null>(null);

  const clearFeedback = () => {
    setEmailError(null);
    setPasswordError(null);
    setBannerError(null);
    setBannerInfo(null);
  };

  const applyAuthFailure = (error: { code: string; message: string; field?: string }) => {
    if (error.code === 'AUTH_CONFIRMATION_REQUIRED') {
      setBannerInfo(error.message);
      setMode('login');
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

  const routeAfterSignedIn = async () => {
    const syncRes = await s.sync.syncNow();
    notifyDataChanged();

    const activeWallets = await s.wallets.listActiveWallets();
    if (activeWallets.length > 0) {
      await s.settings.set('onboarded', '1');
      const defaultId = await s.settings.get('default_wallet_id');
      if (!defaultId) {
        const fallbackId = await s.wallets.getDefaultWalletId();
        if (fallbackId) await s.settings.set('default_wallet_id', fallbackId);
      }
      if (!syncRes.ok && syncRes.reason === 'offline') {
        snackbar.show({ message: 'Đang ngoại tuyến — dữ liệu sẽ đồng bộ khi có mạng.' });
      }
      if (router.canDismiss()) router.dismissAll();
      router.replace('/(tabs)');
      return;
    }

    if (router.canDismiss()) router.dismissAll();
    router.replace('/onboarding');
  };

  const handleSubmit = async () => {
    clearFeedback();
    setBusy('submit');
    try {
      const res =
        mode === 'login'
          ? await s.auth.signInWithEmail(email, password)
          : await s.auth.signUpWithEmail(email, password);
      if (!res.ok) {
        applyAuthFailure(res.error);
        return;
      }
      setPassword('');
      await routeAfterSignedIn();
    } finally {
      setBusy(null);
    }
  };

  const handleGoogle = async () => {
    clearFeedback();
    setBusy('google');
    try {
      const res = await s.auth.signInWithGoogle();
      if (!res.ok) {
        applyAuthFailure(res.error);
        return;
      }
      setBannerInfo(
        'Trình duyệt đang mở trang đăng nhập Google. Sau khi xác thực, ứng dụng sẽ tự động quay lại và đồng bộ dữ liệu.',
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen testID="screen-auth-gate">
      <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />

      <View style={styles.hero}>
        <View style={styles.emblem}>
          <Icon name="account-balance-wallet" size={32} color={colors.onPrimary} />
        </View>
        <Text style={styles.title}>Sổ Thu Chi Thông Minh</Text>
        <Text style={styles.subtitle}>
          Ghi chép chuẩn từng đồng, kiểm soát ngân sách và đồng bộ an toàn trên mọi thiết bị.
        </Text>
      </View>

      <Card>
        <Segmented
          testID="auth-gate-mode"
          options={[
            { value: 'login', label: 'Đăng nhập' },
            { value: 'signup', label: 'Tạo tài khoản' },
          ]}
          value={mode}
          onChange={(next) => {
            if (busy !== null) return;
            setMode(next);
            clearFeedback();
          }}
          disabled={busy !== null}
        />

        {bannerError ? <Banner tone="danger" text={bannerError} testID="auth-gate-error" /> : null}
        {bannerInfo ? <Banner tone="info" text={bannerInfo} testID="auth-gate-info" /> : null}

        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            testID="auth-gate-email"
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
            editable={busy === null}
            style={[styles.input, emailError ? styles.inputError : null]}
            accessibilityLabel="Email"
          />
          {emailError ? (
            <Text style={styles.fieldError} testID="auth-gate-email-error">
              {emailError}
            </Text>
          ) : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Mật khẩu</Text>
          <View style={[styles.passwordWrap, passwordError ? styles.inputError : null]}>
            <TextInput
              testID="auth-gate-password"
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
              editable={busy === null}
              style={styles.passwordInput}
              accessibilityLabel="Mật khẩu"
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => setShowPassword((prev) => !prev)}
              style={styles.togglePass}
              testID="auth-gate-toggle-password"
            >
              <Text style={styles.togglePassText}>{showPassword ? 'Ẩn' : 'Hiện'}</Text>
            </Pressable>
          </View>
          {passwordError ? (
            <Text style={styles.fieldError} testID="auth-gate-password-error">
              {passwordError}
            </Text>
          ) : null}
        </View>

        <Button
          label={
            busy === 'submit'
              ? mode === 'login'
                ? 'Đang đăng nhập...'
                : 'Đang đăng ký...'
              : mode === 'login'
                ? 'Đăng nhập'
                : 'Đăng ký tài khoản'
          }
          onPress={() => void handleSubmit()}
          disabled={busy !== null}
          testID="auth-gate-submit"
        />

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>hoặc tiếp tục với</Text>
          <View style={styles.dividerLine} />
        </View>

        <Button
          label={busy === 'google' ? 'Đang mở Google...' : 'Đăng nhập bằng Google'}
          variant="secondary"
          onPress={() => void handleGoogle()}
          disabled={busy !== null}
          testID="auth-gate-google"
        />

        {busy !== null ? (
          <View style={styles.busyRow}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.busyText}>Đang xác thực và đồng bộ dữ liệu...</Text>
          </View>
        ) : null}

        <Text style={styles.oauthHint}>
          Bảo mật cô lập theo tài khoản (RLS) · Hoạt động mượt mà ngay cả khi ngoại tuyến.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingTop: 32,
    paddingBottom: 22,
    gap: 10,
  },
  emblem: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.primaryHero,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    shadowColor: colors.primaryStrong,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.onSurface, letterSpacing: -0.4 },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 16,
  },
  field: { gap: 6, marginBottom: 14 },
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
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 14,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.surfaceContainerHighest },
  dividerText: { fontSize: 12, fontWeight: '500', color: colors.muted },
  busyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
  },
  busyText: { fontSize: 13, color: colors.muted },
  oauthHint: { fontSize: 12, color: colors.muted, textAlign: 'center', lineHeight: 18, marginTop: 12 },
});
