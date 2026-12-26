import { deleteMessage, getEvent, listMessages, sendMessage, watchMessages } from '@minglevipe/api';
import {
  deviceTimeZone,
  formatWeekdayTime,
  MAX_MESSAGE,
  type EventView,
  type Message,
} from '@minglevipe/core';
import { t, type MessageKey } from '@minglevipe/i18n';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Comb } from '@/components/comb';
import { IconButton, TextButton } from '@/components/controls';
import { Paper } from '@/components/paper';
import { PersonSheet } from '@/components/person-sheet';
import { Press } from '@/components/press';
import { RemoteState } from '@/components/remote-state';
import { ReportSheet } from '@/components/report-sheet';
import { Body, Display, ErrorText } from '@/components/text';
import { font, useTheme } from '@/components/theme';
import { confirm } from '@/lib/confirm';
import { haptic } from '@/lib/haptics';
import { supabase } from '@/lib/supabase';
import { useRemote } from '@/lib/use-remote';

const PAGE = 50;

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const event = useRemote(useCallback(() => getEvent(supabase, id), [id]));
  const chat = useMessages(id);
  const [selected, setSelected] = useState<Message | null>(null);
  const [reporting, setReporting] = useState<Message | null>(null);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingTop: insets.top + 4,
          paddingBottom: 6,
          paddingHorizontal: 10,
          backgroundColor: theme.primary,
        }}
      >
        <IconButton
          icon="back"
          label={t('common.back')}
          color={theme.onPrimary}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
        <Display
          header
          size={34}
          color={theme.onPrimary}
          numberOfLines={1}
          style={{ flex: 1 }}
          accessibilityLabel={`${t('chat.title')}: ${event.data?.title ?? ''}`}
        >
          {event.data?.title ?? t('chat.title')}
        </Display>
      </View>
      <View style={{ zIndex: 1, marginBottom: -20 }}>
        <Comb free={null} />
      </View>
      {chat.messages === null ? (
        <View style={{ flex: 1, padding: 22, paddingTop: 44 }}>
          <RemoteState data={null} error={chat.error} reload={chat.reload} />
        </View>
      ) : (
        <FlatList
          inverted={chat.messages.length > 0}
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16, paddingTop: 12, paddingBottom: 36 }}
          keyboardShouldPersistTaps="handled"
          data={chat.messages}
          keyExtractor={(m) => m.id}
          renderItem={({ item, index }) => (
            <Bubble
              message={item}
              // Liste terstir: bir önce yazılan mesaj bir sonraki sıradadır.
              showName={!item.mine && chat.messages?.[index + 1]?.userId !== item.userId}
              onPress={() => setSelected(item)}
            />
          )}
          ListEmptyComponent={
            <View style={{ padding: 6, paddingTop: 24 }}>
              <Display header size={40}>
                {t('chat.empty')}
              </Display>
              <Body>{t('chat.emptyIntro')}</Body>
            </View>
          }
          ListFooterComponent={
            chat.hasOlder ? (
              <TextButton label={t('chat.older')} onPress={() => void chat.loadOlder()} />
            ) : undefined
          }
        />
      )}
      <Composer event={event.data} error={chat.error} onSend={chat.send} />

      {selected && !selected.mine && (
        <PersonSheet
          name={selected.name}
          userId={selected.userId}
          onClose={() => setSelected(null)}
          onChanged={chat.reload}
          extra={(run) => (
            <>
              <TextButton
                label={t('report.message')}
                onPress={() => {
                  setReporting(selected);
                  setSelected(null);
                }}
              />
              {event.data?.isHost && (
                <DeleteButton onDelete={() => run(deleteMessage(supabase, selected.id))} />
              )}
            </>
          )}
        />
      )}
      {selected?.mine && (
        <PersonSheet
          name={t('chat.title')}
          userId={null}
          onClose={() => setSelected(null)}
          onChanged={chat.reload}
          extra={(run) => (
            <DeleteButton onDelete={() => run(deleteMessage(supabase, selected.id))} />
          )}
        />
      )}
      {reporting && (
        <ReportSheet
          title={t('report.message')}
          target={{ type: 'message', id: reporting.id }}
          onClose={() => setReporting(null)}
        />
      )}
    </KeyboardAvoidingView>
  );
}

/** Mesajlar yeniden eskiye durur; ters çevrilmiş liste en yenisini altta gösterir. */
function useMessages(eventId: string) {
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [hasOlder, setHasOlder] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);
  const older = useRef<Message[]>([]);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++latest.current;
    const result = await listMessages(supabase, eventId);
    if (request !== latest.current) return; // daha yeni bir istek var
    setError(result.ok ? null : result.error);
    if (!result.ok) return;
    const page = result.data.toReversed();
    const ids = new Set(page.map((m) => m.id));
    setMessages([...page, ...older.current.filter((m) => !ids.has(m.id))]);
    if (older.current.length === 0) setHasOlder(page.length === PAGE);
  }, [eventId]);

  useEffect(() => {
    void reload();
    return watchMessages(supabase, eventId, () => void reload());
  }, [eventId, reload]);

  async function loadOlder() {
    const oldest = messages?.at(-1);
    if (!oldest) return;
    const result = await listMessages(supabase, eventId, oldest.createdAt);
    setError(result.ok ? null : result.error);
    if (!result.ok) return;
    const page = result.data.toReversed();
    older.current = [...older.current, ...page];
    setMessages((now) => [...(now ?? []), ...page]);
    setHasOlder(page.length === PAGE);
  }

  async function send(body: string): Promise<boolean> {
    const result = await sendMessage(supabase, eventId, body);
    setError(result.ok ? null : result.error);
    if (result.ok) await reload();
    return result.ok;
  }

  return { messages, hasOlder, error, reload, loadOlder, send };
}

function Bubble(props: { message: Message; showName: boolean; onPress: () => void }) {
  const theme = useTheme();
  const { message } = props;
  const time = formatWeekdayTime(message.createdAt, deviceTimeZone());
  const ink = message.mine ? theme.onPrimary : theme.text;
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={`${message.name}: ${message.body}. ${time}`}
      onPress={props.onPress}
      style={{
        alignSelf: message.mine ? 'flex-end' : 'flex-start',
        maxWidth: '84%',
        marginTop: props.showName ? 14 : 4,
        paddingHorizontal: 14,
        paddingTop: 8,
        paddingBottom: 12,
      }}
    >
      <Paper
        color={message.mine ? theme.primary : theme.surface}
        cut={message.mine ? 'left' : 'right'}
      />
      {props.showName && (
        <Display size={21} color={ink}>
          {message.name}
        </Display>
      )}
      <Body color={ink}>{message.body}</Body>
      <Body
        color={message.mine ? theme.onPrimary : theme.textMuted}
        style={{ fontSize: 12, lineHeight: 16, textAlign: message.mine ? 'right' : 'left' }}
      >
        {time}
      </Body>
    </Press>
  );
}

function DeleteButton({ onDelete }: { onDelete: () => Promise<void> }) {
  return (
    <TextButton
      danger
      label={t('chat.delete')}
      onPress={async () => {
        if (await confirm(t('chat.deleteConfirm'), t('chat.delete'))) await onDelete();
      }}
    />
  );
}

function Composer(props: {
  event: EventView | null;
  error: MessageKey | null;
  onSend: (body: string) => Promise<boolean>;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  if (props.event && !props.event.canChat) {
    return (
      <View style={{ padding: 22, paddingBottom: insets.bottom + 22 }}>
        <Body>{t('error.chatNotAllowed')}</Body>
      </View>
    );
  }

  async function send() {
    const body = text.trim();
    if (!body || busy) return;
    haptic.press();
    setBusy(true);
    if (await props.onSend(body)) setText(''); // Gönderilemeyen mesaj kutuda kalır.
    setBusy(false);
  }

  return (
    <View style={{ backgroundColor: theme.surface, paddingBottom: insets.bottom }}>
      {props.error && (
        <View style={{ paddingHorizontal: 18, paddingTop: 10 }}>
          <ErrorText>{t(props.error)}</ErrorText>
        </View>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
        <TextInput
          accessibilityLabel={t('chat.placeholder')}
          placeholder={t('chat.placeholder')}
          placeholderTextColor={theme.textMuted}
          selectionColor={theme.link}
          value={text}
          onChangeText={setText}
          maxLength={MAX_MESSAGE}
          multiline
          style={{
            flex: 1,
            minHeight: 58,
            maxHeight: 140,
            paddingHorizontal: 18,
            paddingVertical: 17,
            color: theme.text,
            fontFamily: font.text,
            fontSize: 17,
          }}
        />
        <View style={{ padding: 5, opacity: text.trim() && !busy ? 1 : 0.45 }}>
          <IconButton
            icon="send"
            label={t('chat.send')}
            color={theme.link}
            onPress={() => void send()}
          />
        </View>
      </View>
    </View>
  );
}
