import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatDate } from '@/core/date';
import { t, tf } from '@/core/i18n/vi';
import type { Id, IsoDate } from '@/core/types';
import type { Category } from '@/modules/transactions';
import type { Wallet } from '@/modules/wallets';
import { notifyDataChanged } from '@/shared/dataEvents';
import { useLoad } from '@/shared/hooks';
import { Icon } from '@/shared/Icon';
import { colors, shadow, sizes, space } from '@/shared/theme';
import { Async, Banner, Button, useSnackbar } from '@/shared/ui';
import {
  TEXT_ENTRY_MAX_LENGTH,
  type CategoryAverageStats,
  type ChatInboxPort,
  type ClarificationSession,
  type TextCaptureService,
  type TextDraftItem,
  type TextExistingCandidate,
} from '../types';
import { DraftTransactionCard } from './DraftTransactionCard';

export interface AiConnectivityPort {
  isOnline(): boolean;
  checkNow(): Promise<boolean>;
  subscribe(listener: (online: boolean) => void): () => void;
}

export interface AiAssistantContextData {
  wallets: Wallet[];
  defaultWalletId: Id | null;
  categories: Category[];
}

export interface AiAssistantUi {
  textCapture: TextCaptureService;
  /** Mọi khoản đọc được đều vào đây; màn chat không tự tạo giao dịch. */
  inbox: ChatInboxPort;
  connectivity: AiConnectivityPort;
  loadContext(): Promise<AiAssistantContextData>;
  loadExistingCandidates(anchor: IsoDate): Promise<TextExistingCandidate[]>;
  loadCategoryStats(categoryIds: readonly Id[]): Promise<Record<Id, CategoryAverageStats>>;
  today(): IsoDate;
  newId(): Id;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  drafts?: TextDraftItem[];
  redactionCount?: number;
}

/**
 * Màn hình Trợ thủ AI dùng chung cho nhập giao dịch bằng văn bản (và mở rộng giọng nói sau này).
 * Thiết kế sạch theo Ảnh 2 đã loại bỏ: icon sao/home/headphone, menu 3 gạch góc trái, mascot tròn, cụm Like/Dislike.
 * Nút góc dưới phải tự chuyển giữa `Nói` (icon Mic) khi ô trống và `Gửi` khi có văn bản.
 */
export function AiAssistantScreen(props: { ui: AiAssistantUi }) {
  const { ui } = props;
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const snackbar = useSnackbar();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const { state, reload } = useLoad(() => ui.loadContext());

  const [online, setOnline] = useState<boolean>(() => ui.connectivity.isOnline());
  const [inputText, setInputText] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [clarificationSession, setClarificationSession] = useState<ClarificationSession | null>(null);

  useEffect(() => {
    const unsub = ui.connectivity.subscribe(setOnline);
    void ui.connectivity.checkNow().then(setOnline);
    return unsub;
  }, [ui.connectivity]);

  // Trạng thái thẻ lấy từ hộp nháp: người dùng xác nhận, sửa hoặc bỏ ở đó, quay lại chat là thấy đúng.
  const draftIds = useMemo(() => messages.flatMap((m) => (m.drafts ?? []).map((d) => d.draftId)), [messages]);
  const { state: inboxState } = useLoad(() => ui.inbox.snapshots(draftIds), [draftIds]);
  const snapshots = useMemo(
    () => new Map((inboxState.status === 'ready' ? inboxState.data : []).map((s) => [s.draftId, s])),
    [inboxState],
  );
  const current = (d: TextDraftItem): TextDraftItem => {
    const snap = snapshots.get(d.draftId);
    if (!snap) return d;
    return {
      ...d,
      status: snap.status,
      kind: snap.kind,
      amount: snap.amount,
      occurredOn: snap.occurredOn,
      walletId: snap.walletId ?? d.walletId,
      categoryId: snap.categoryId ?? d.categoryId,
      note: snap.note,
    };
  };
  const pendingDrafts = messages.flatMap((m) => (m.drafts ?? []).map(current).filter((d) => d.status === 'pending'));

  useEffect(() => {
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(timer);
  }, [messages.length, analyzing]);

  const trimmedLen = [...inputText.trim()].length;
  const rawLen = [...inputText].length;
  const isOversized = rawLen > TEXT_ENTRY_MAX_LENGTH;
  const hasText = trimmedLen > 0;

  const handleSend = async (ctx: AiAssistantContextData) => {
    if (analyzing) return;
    if (!online) {
      setInputError(t('error.TEXT_OFFLINE'));
      return;
    }
    const text = inputText.trim();
    if (!text) return;
    if ([...text].length > TEXT_ENTRY_MAX_LENGTH) {
      setInputError(t('error.TEXT_ENTRY_TOO_LONG'));
      return;
    }

    setInputError(null);
    setInputText('');
    setAnalyzing(true);

    const userMsgId = ui.newId();
    setMessages((prev) => [...prev, { id: userMsgId, role: 'user', text }]);

    try {
      const today = ui.today();
      const [existingCandidates, categoryStatsById] = await Promise.all([
        ui.loadExistingCandidates(today),
        ui.loadCategoryStats(ctx.categories.map((c) => c.id)),
      ]);

      const res = await ui.textCapture.analyzeMessage({
        text,
        wallets: ctx.wallets.map((w) => ({ id: w.id, name: w.name, type: w.type })),
        defaultWalletId: ctx.defaultWalletId,
        categories: ctx.categories.map((c) => ({ id: c.id, code: c.code, name: c.name, kind: c.kind })),
        clarificationSession,
        existingCandidates,
        pendingSessionDrafts: pendingDrafts,
        categoryStatsById,
      });

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { id: ui.newId(), role: 'assistant', text: res.error.message },
        ]);
        return;
      }

      const outcome = res.value;
      setClarificationSession(outcome.nextClarificationSession);

      if (outcome.kind === 'drafts') {
        const added = await ui.inbox.add(outcome.drafts);
        if (!added.ok) {
          setMessages((prev) => [...prev, { id: ui.newId(), role: 'assistant', text: added.error.message }]);
          return;
        }
        notifyDataChanged();
        setMessages((prev) => [
          ...prev,
          {
            id: ui.newId(),
            role: 'assistant',
            text: outcome.assistantMessage,
            drafts: outcome.drafts,
            redactionCount: outcome.redactionCount,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: ui.newId(),
            role: 'assistant',
            text: outcome.assistantMessage,
            redactionCount: outcome.redactionCount,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: ui.newId(), role: 'assistant', text: t('error.TEXT_NETWORK_ERROR') },
      ]);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDiscard = async (draftId: Id) => {
    const res = await ui.inbox.discard(draftId);
    if (!res.ok) {
      snackbar.show({ message: res.error.message });
      return;
    }
    notifyDataChanged();
  };

  const openDraft = (draftId: Id) =>
    router.push({ pathname: '/drafts/[id]', params: { id: draftId } } as never);

  return (
    <Async state={state} onRetry={reload} errorMessage={t('common.loadError')} skeletonLines={6}>
      {(ctx) => (
        <KeyboardAvoidingView
          style={styles.root}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 92 : 0}
          testID="screen-ai-assistant"
        >
          <ScrollView
            ref={scrollRef}
            style={styles.timeline}
            contentContainerStyle={styles.timelineContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.topMeta}>
              <Text style={styles.datePill}>{formatDate(ui.today())}</Text>
              <Text style={styles.disclaimer}>{t('capture.text.disclaimer')}</Text>
            </View>

            {!online ? (
              <View style={styles.offlineWrap}>
                <Banner tone="warning" icon="wifi-off" text={t('capture.text.offlineBanner')} testID="ai-offline-banner" />
                <Button
                  label={t('capture.text.openManual')}
                  variant="secondary"
                  onPress={() => router.push('/transactions/new')}
                />
              </View>
            ) : null}

            {messages.length === 0 ? (
              <View style={styles.welcomeCard}>
                <Text style={styles.welcomeTitle}>{t('capture.text.welcomeTitle')}</Text>
                <Text style={styles.welcomeExamples}>{t('capture.text.welcomeExamples')}</Text>
              </View>
            ) : null}

            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <View key={msg.id} style={styles.userBubbleWrap}>
                    <View style={styles.userBubble}>
                      <Text style={styles.userBubbleText}>{msg.text}</Text>
                    </View>
                  </View>
                );
              }
              return (
                <View key={msg.id} style={styles.assistantBlock}>
                  <View style={styles.assistantBubble}>
                    <Text style={styles.assistantText}>{msg.text}</Text>
                    {msg.redactionCount && msg.redactionCount > 0 ? (
                      <View style={styles.maskedPill}>
                        <Icon name="shield" size={12} color={colors.primaryStrong} />
                        <Text style={styles.maskedText}>
                          {tf('capture.text.maskedHint', { count: msg.redactionCount })}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  {msg.drafts && msg.drafts.length > 0 ? (
                    <View style={{ gap: 10 }}>
                      {msg.drafts.map((draft) => (
                        <DraftTransactionCard
                          key={draft.draftId}
                          draft={current(draft)}
                          wallets={ctx.wallets}
                          categories={ctx.categories}
                          onOpen={openDraft}
                          onDiscard={(id) => void handleDiscard(id)}
                        />
                      ))}
                      <Button
                        testID={`draft-inbox-${msg.id}`}
                        variant="secondary"
                        label={t('draft.openInbox')}
                        onPress={() => router.push('/drafts' as never)}
                      />
                    </View>
                  ) : null}
                </View>
              );
            })}

            {analyzing ? (
              <View style={styles.analyzingRow}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.analyzingText}>{t('capture.text.analyzing')}</Text>
              </View>
            ) : null}
          </ScrollView>

          <View style={[styles.composerWrap, { paddingBottom: Math.max(10, insets.bottom) }]}>
            {inputError ? (
              <Text style={styles.inputError} testID="ai-input-error">
                {inputError}
              </Text>
            ) : isOversized ? (
              <Text style={styles.inputError}>
                {tf('capture.text.charLimitHint', { count: rawLen, max: TEXT_ENTRY_MAX_LENGTH })}
              </Text>
            ) : rawLen >= 800 ? (
              <Text style={styles.charCounter}>
                {tf('capture.text.charLimitHint', { count: rawLen, max: TEXT_ENTRY_MAX_LENGTH })}
              </Text>
            ) : null}

            <View style={styles.composerBar}>
              <TextInput
                testID="ai-chat-input"
                value={inputText}
                onChangeText={(next) => {
                  setInputText(next);
                  if (inputError) setInputError(null);
                }}
                placeholder={t('capture.text.inputPlaceholder')}
                placeholderTextColor={colors.outline}
                multiline
                maxLength={TEXT_ENTRY_MAX_LENGTH + 200}
                editable={!analyzing}
                style={styles.input}
              />

              {hasText ? (
                <Pressable
                  testID="ai-send-btn"
                  accessibilityRole="button"
                  accessibilityLabel={t('capture.text.sendLabel')}
                  disabled={!online || analyzing || isOversized}
                  onPress={() => void handleSend(ctx)}
                  style={({ pressed }) => [
                    styles.sendBtn,
                    (!online || analyzing || isOversized) && styles.btnDisabled,
                    pressed && styles.pressed,
                  ]}
                >
                  <Icon name="send" size={20} color={colors.onPrimary} />
                </Pressable>
              ) : (
                <Pressable
                  testID="ai-voice-btn"
                  accessibilityRole="button"
                  accessibilityLabel={t('capture.text.voiceLabel')}
                  onPress={() => snackbar.show({ message: t('capture.text.voiceComingSoon') })}
                  style={({ pressed }) => [styles.voiceBtn, pressed && styles.pressed]}
                >
                  <Text style={styles.voiceLabel}>{t('capture.text.voiceLabel')}</Text>
                  <Icon name="mic" size={19} color={colors.primaryStrong} />
                </Pressable>
              )}
            </View>
          </View>
        </KeyboardAvoidingView>
      )}
    </Async>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  timeline: {
    flex: 1,
  },
  timelineContent: {
    paddingHorizontal: space.md,
    paddingTop: 12,
    paddingBottom: 20,
    gap: 14,
  },
  topMeta: {
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  datePill: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  disclaimer: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 17,
    paddingHorizontal: 12,
  },
  offlineWrap: {
    gap: 6,
  },
  welcomeCard: {
    backgroundColor: colors.surface,
    borderRadius: sizes.radiusCard,
    padding: 16,
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    ...shadow,
  },
  welcomeTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.onSurface,
    lineHeight: 22,
  },
  welcomeExamples: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 21,
  },
  userBubbleWrap: {
    alignItems: 'flex-end',
  },
  userBubble: {
    maxWidth: '84%',
    backgroundColor: colors.primary,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  userBubbleText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.onPrimary,
    lineHeight: 20,
  },
  assistantBlock: {
    gap: 8,
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    maxWidth: '94%',
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.surfaceContainerHigh,
    gap: 6,
  },
  assistantText: {
    fontSize: 14,
    color: colors.onSurface,
    lineHeight: 20,
  },
  maskedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: colors.secondaryContainer,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  maskedText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primaryStrong,
  },
  analyzingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  analyzingText: {
    fontSize: 13,
    color: colors.muted,
  },
  composerWrap: {
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.surfaceContainerHigh,
    paddingHorizontal: space.md,
    paddingTop: 10,
    gap: 6,
  },
  inputError: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.danger,
  },
  charCounter: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'right',
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
  },
  input: {
    flex: 1,
    minHeight: 36,
    maxHeight: 110,
    fontSize: 15,
    color: colors.onSurface,
    paddingVertical: 6,
  },
  voiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: colors.secondaryContainer,
  },
  voiceLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryStrong,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.85,
  },
});
