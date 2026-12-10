import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, KeyboardAvoidingView, StyleSheet, View } from 'react-native';

import { ChildSwitcher, useSelectWatch, useSelectedWatch, type Watch } from '@/features/watches';
import { useErrorText, useTimeText } from '@/shared/i18n';
import { isSameLocalDay } from '@/shared/lib/dates';
import { formatDuration, formatPercent } from '@/shared/lib/formatting';
import { colors, radius, spacing, usePlatformTokens } from '@/shared/theme';
import {
  AppText,
  Avatar,
  EmptyState,
  ErrorState,
  Field,
  FormError,
  IconButton,
  LoadingState,
  StatusBanner,
  TabScreen,
} from '@/shared/ui';

import { useMarkVoiceListened, useMessages, useSendTextMessage } from '../hooks';
import type { Message } from '../types';

export interface ConversationViewProps {
  onCall: (watchId: string) => void;
  onVideoCall: (watchId: string) => void;
  onAddWatch: () => void;
}

/** Messages tab: the family conversation with the selected child's watch. */
export function ConversationView({ onCall, onVideoCall, onAddWatch }: ConversationViewProps) {
  const { t } = useTranslation();
  const selected = useSelectedWatch();
  const selectWatch = useSelectWatch();
  const watch = selected.watch;

  let body;
  if (selected.isPending) body = <LoadingState />;
  else if (selected.isError) body = <ErrorState onRetry={() => void selected.refetch()} />;
  else if (!watch) {
    body = (
      <EmptyState
        title={t('map.noWatchTitle')}
        message={t('map.noWatchMessage')}
        icon="chatbubbles-outline"
        action={{ label: t('myWatches.add'), onPress: onAddWatch }}
      />
    );
  } else {
    body = (
      <>
        {selected.watches.length > 1 ? (
          <View style={styles.switcher}>
            <ChildSwitcher watches={selected.watches} selectedId={watch.id} onSelect={selectWatch} />
          </View>
        ) : null}
        <Conversation key={watch.id} watch={watch} />
      </>
    );
  }

  return (
    <TabScreen
      title={t('tabs.messages')}
      scroll={false}
      actions={
        watch ? (
          <>
            <IconButton icon="call-outline" accessibilityLabel={t('chat.call')} onPress={() => onCall(watch.id)} disabled={!watch.online} />
            <IconButton
              icon="videocam-outline"
              accessibilityLabel={t('chat.videoCall')}
              onPress={() => onVideoCall(watch.id)}
              disabled={!watch.online || !watch.capabilities.videoCall}
            />
          </>
        ) : null
      }
    >
      {body}
    </TabScreen>
  );
}

function Conversation({ watch }: { watch: Watch }) {
  const { t, i18n } = useTranslation();
  const { clock } = useTimeText();
  const { fieldError, serverError } = useErrorText();
  const messages = useMessages(watch.id);
  const send = useSendTextMessage();
  const [text, setText] = useState('');
  const [micHint, setMicHint] = useState(false);
  const max = watch.capabilities.textMaxChars;
  const length = Array.from(text).length;
  const tooLong = length > max;
  const status = watch.online
    ? t('chat.online', { battery: formatPercent(watch.battery, i18n.language) })
    : t('chat.offline', { time: clock(watch.lastSeenAt) });

  const submit = () => {
    if (!text.trim() || tooLong) return;
    send.mutate({ watchId: watch.id, text: text.trim() }, { onSuccess: () => setText('') });
  };

  // Newest first: the list is inverted, so the latest message sits at the bottom, next to the composer.
  const newestFirst = [...(messages.data ?? [])].sort((a, b) => Date.parse(b.sentAt) - Date.parse(a.sentAt));

  let placeholder = null;
  if (messages.isPending) placeholder = <LoadingState />;
  else if (messages.isError) placeholder = <ErrorState onRetry={() => void messages.refetch()} />;
  else if (newestFirst.length === 0) {
    placeholder = (
      <EmptyState title={t('chat.emptyTitle')} message={t('chat.emptyMessage', { name: watch.childName })} icon="chatbubble-ellipses-outline" />
    );
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior="padding">
      <View style={styles.childBar}>
        <Avatar name={watch.childName} size={40} tone={watch.online ? 'primary' : 'neutral'} decorative />
        <View style={styles.flex}>
          <AppText variant="bodyStrong" color="text">
            {watch.childName}
          </AppText>
          <AppText variant="small" color={watch.online ? 'safeText' : 'textSecondary'}>
            {status}
          </AppText>
        </View>
      </View>
      {/* Virtualised list: a long conversation only renders the visible bubbles. */}
      {placeholder ? (
        <View style={[styles.flex, styles.placeholder]}>{placeholder}</View>
      ) : (
        <FlatList
          inverted
          style={styles.flex}
          contentContainerStyle={styles.list}
          data={newestFirst}
          keyExtractor={(message) => message.id}
          renderItem={({ item: message, index }) => {
            const previous = newestFirst[index + 1];
            const newDay = !previous || !isSameLocalDay(new Date(previous.sentAt), new Date(message.sentAt));
            return (
              <View style={styles.item}>
                {newDay ? <DayLabel iso={message.sentAt} /> : null}
                <Bubble message={message} />
              </View>
            );
          }}
          keyboardShouldPersistTaps="handled"
        />
      )}
      <View style={styles.composer}>
        {!watch.online ? <StatusBanner tone="info" message={t('chat.queued', { name: watch.childName })} /> : null}
        {micHint ? <StatusBanner tone="info" message={t('chat.voiceSoon')} /> : null}
        <FormError message={serverError(send.error)} />
        <View style={styles.inputRow}>
          <View style={styles.flex}>
            <Field
              label={t('chat.textLabel')}
              placeholder={t('chat.placeholder')}
              value={text}
              onChangeText={setText}
              maxLength={max}
              returnKeyType="send"
              onSubmitEditing={submit}
              error={tooLong ? fieldError('validation.messageTooLong') : undefined}
              trailing={
                <AppText variant="small" color={length >= max ? 'warning' : 'textSecondary'} accessibilityLabel={t('chat.counterA11y', { count: length, max })}>
                  {`${length}/${max}`}
                </AppText>
              }
            />
          </View>
          {text.trim() ? (
            <IconButton icon="send" variant="tonal" accessibilityLabel={t('chat.send')} onPress={submit} disabled={send.isPending || tooLong} />
          ) : (
            <IconButton icon="mic-outline" variant="tonal" accessibilityLabel={t('chat.micA11y')} onPress={() => setMicHint(true)} />
          )}
        </View>
        <AppText variant="small" color="textSecondary">
          {t('chat.micHint', { seconds: watch.capabilities.voiceMaxSeconds })}
        </AppText>
      </View>
    </KeyboardAvoidingView>
  );
}

function DayLabel({ iso }: { iso: string }) {
  const { t, i18n } = useTranslation();
  const date = new Date(iso);
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const label = isSameLocalDay(date, now)
    ? t('chat.today')
    : isSameLocalDay(date, yesterday)
      ? t('chat.yesterday')
      : date.toLocaleDateString(i18n.language, { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <AppText variant="caption" color="textSecondary" align="center" accessibilityRole="header">
      {label}
    </AppText>
  );
}

/** Status words under a bubble, as on the mockups. */
function useStatusText() {
  const { t } = useTranslation();
  return (message: Message): string => {
    if (message.from === 'child') {
      if (message.kind === 'voice') return message.status === 'listened' ? t('chat.status.listened') : t('chat.status.new');
      return message.status === 'read' ? t('chat.status.read') : t('chat.status.new');
    }
    switch (message.status) {
      case 'sent':
        return t('chat.status.sent');
      case 'delivered':
        return t('chat.status.delivered');
      case 'read':
        return t('chat.status.readOnWatch');
      case 'listened':
        return t('chat.status.listenedOnWatch');
    }
  };
}

function Bubble({ message }: { message: Message }) {
  const { clock } = useTimeText();
  const tokens = usePlatformTokens();
  const statusText = useStatusText();
  const mine = message.from === 'adult';
  const fresh = message.from === 'child' && message.status !== 'listened' && message.status !== 'read';
  const corner = tokens.isAndroid ? 6 : 4;

  return (
    <View style={[styles.bubbleColumn, mine ? styles.right : styles.left]}>
      <View
        style={[
          styles.bubble,
          mine
            ? { backgroundColor: colors.primary, borderBottomRightRadius: corner }
            : { backgroundColor: colors.surface, borderBottomLeftRadius: corner, borderWidth: 1, borderColor: colors.border },
        ]}
      >
        {message.kind === 'voice' ? (
          <VoiceContent message={message} mine={mine} />
        ) : (
          <AppText variant="body" color={mine ? 'onPrimary' : 'text'}>
            {message.text}
          </AppText>
        )}
      </View>
      <AppText variant="small" color={fresh ? 'primary' : 'textSecondary'}>
        {`${message.authorName} · ${clock(message.sentAt)} · ${statusText(message)}`}
      </AppText>
    </View>
  );
}

const WAVE = [6, 12, 18, 10, 22, 14, 8, 16, 20, 12, 6, 14, 18, 10];

function VoiceContent({ message, mine }: { message: Extract<Message, { kind: 'voice' }>; mine: boolean }) {
  const { t } = useTranslation();
  const listened = useMarkVoiceListened();
  const isNew = message.from === 'child' && message.status !== 'listened';
  const label = isNew
    ? t('chat.playNewA11y', { count: message.durationS })
    : t('chat.playA11y', { count: message.durationS });

  return (
    <View style={styles.voice}>
      <IconButton
        icon="play"
        variant={mine ? 'onDark' : 'tonal'}
        accessibilityLabel={label}
        onPress={() => {
          // Simulated playback: the message counts as listened.
          if (isNew) listened.mutate(message.id);
        }}
      />
      <View style={styles.wave} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {WAVE.map((height, index) => (
          <View
            key={index}
            style={[styles.waveBar, { height, backgroundColor: mine ? colors.onPrimarySoft : colors.chartBarMuted }]}
          />
        ))}
      </View>
      <AppText variant="caption" color={mine ? 'onPrimary' : 'textStrong'}>
        {formatDuration(message.durationS)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  switcher: { paddingHorizontal: spacing.lg },
  childBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  list: { padding: spacing.lg, gap: spacing.md },
  placeholder: { flexGrow: 1, padding: spacing.lg },
  item: { gap: spacing.md },
  bubbleColumn: { gap: spacing.xs, maxWidth: '82%' },
  left: { alignSelf: 'flex-start' },
  right: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  bubble: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.lg },
  voice: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  wave: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  waveBar: { width: 3, borderRadius: 2 },
  composer: {
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
});
