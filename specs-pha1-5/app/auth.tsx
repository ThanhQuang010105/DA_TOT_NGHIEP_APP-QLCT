import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useServices } from '@/config/ServicesContext';
import { notifyDataChanged } from '@/shared/dataEvents';
import { colors, sizes } from '@/shared/theme';
import { Button, Card, IconBadge, Screen, Segmented, useSnackbar } from '@/shared/ui';

type AuthMode = 'login' | 'signup';

export default function AuthGateRoute() {
  const s = useServices();
  const router = useRouter();
  const snackbar = useSnackbar();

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
      router.replace('/(tabs)');
      return;
    }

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
        <IconBadge icon="account-balance-wallet" color={colors.primaryStrong} size={64} />
        <Text style={styles.title}>Quản lý chi tiêu</Text>
        <Text style={styles.subtitle}>
          Đăng nhập để đồng bộ và bảo vệ dữ liệu tài chính cá nhân của bạn trên mọi thiết bị.
        </Text>
      </View>

      <Card>
        <Segmented
          testID="auth-gate-mode"
          options={[
            { value: 'login', label: 'Đăng nhập' },
            { value: 'signup', label: 'Đăng ký' },
          ]}
          value={mode}
          onChange={(next) => {
            if (busy !== null) return;
            setMode(next);
            clearFeedback();
          }}
          disabled={busy !== null}
        />

        {bannerError ? (
          <View style={styles.errorBox} testID="auth-gate-error">
            <Text style={styles.errorBoxText}>{bannerError}</Text>
          </View>
        ) : null}

        {bannerInfo ? (
          <View style={styles.infoBox} testID="auth-gate-info">
            <Text style={styles.infoBoxText}>{bannerInfo}</Text>
          </View>
        ) : null}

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
                : 'Đăng ký'
          }
          onPress={() => void handleSubmit()}
          disabled={busy !== null}
          testID="auth-gate-submit"
        />

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>hoặc</Text>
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
          Đăng nhập Google mở trình duyệt và quay lại qua liên kết chitieu://auth/callback.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 20,
    gap: 10,
  },
  title: { fontSize: 24, fontWeight: '700', color: colors.onSurface },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 12,
  },
  field: { gap: 6, marginBottom: 12 },
  label: { fontSize: 14, fontWeight: '600', color: colors.muted },
  input: {
    minHeight: sizes.minTouch + 4,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: sizes.radius,
    paddingHorizontal: 14,
    fontSize: 16,
    backgroundColor: colors.surface,
    color: colors.onSurface,
  },
  passwordWrap: {
    minHeight: sizes.minTouch + 4,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: sizes.radius,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    minHeight: sizes.minTouch + 2,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.onSurface,
  },
  togglePass: {
    minHeight: sizes.minTouch,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  togglePassText: { fontSize: 13, fontWeight: '600', color: colors.primaryStrong },
  inputError: { borderColor: colors.error },
  fieldError: { fontSize: 13, color: colors.error },
  errorBox: {
    backgroundColor: colors.errorContainer,
    borderRadius: sizes.radius,
    padding: 12,
    marginBottom: 12,
  },
  errorBoxText: { fontSize: 13, color: colors.onErrorContainer, lineHeight: 19 },
  infoBox: {
    backgroundColor: colors.secondaryContainer,
    borderRadius: sizes.radius,
    padding: 12,
    marginBottom: 12,
  },
  infoBoxText: { fontSize: 13, color: colors.primaryStrong, lineHeight: 19 },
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
