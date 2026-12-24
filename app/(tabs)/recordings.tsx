import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { ALBUM_NAME } from '@/features/camera/gallery';
import { formatDuration } from '@/features/camera/recording';
import { formatRecordingDate, type Recording } from '@/features/recordings/recordings';
import { shareRecording } from '@/features/recordings/shareRecording';
import { useRecordings } from '@/features/recordings/useRecordings';
import { useI18n } from '@/i18n/I18nProvider';
import { iconSize, opacity, radius, spacing, textStyles, touchTarget, useTheme } from '@/theme';

export default function RecordingsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { t, language } = useI18n();
  const { state, requestAccess, reload, remove } = useRecordings();

  const play = (recording: Recording) =>
    router.push({
      pathname: '/recording/[id]',
      params: { id: recording.id, uri: recording.uri },
    });

  const confirmDelete = (recording: Recording, date: string) => {
    Alert.alert(t('recordings.deleteTitle'), t('recordings.deleteBody', { date }), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => remove(recording) },
    ]);
  };

  return (
    <Screen padded={false}>
      <ScreenHeader title={t('recordings.title')} />

      {state.kind === 'loading' ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} accessibilityLabel={t('common.loading')} />
        </View>
      ) : null}

      {state.kind === 'needs-permission' ? (
        <EmptyState
          icon={{ ios: 'photo.on.rectangle', android: 'photo_library' }}
          title={t('recordings.permissionTitle')}
          body={t('recordings.permission')}
        >
          <Button label={t('recordings.allow')} onPress={requestAccess} />
        </EmptyState>
      ) : null}

      {state.kind === 'error' ? (
        <EmptyState
          icon={{ ios: 'exclamationmark.triangle', android: 'error' }}
          body={t('recordings.loadFailed', { error: state.message })}
        >
          <Button label={t('common.retry')} variant="secondary" onPress={reload} />
        </EmptyState>
      ) : null}

      {state.kind === 'ready' ? (
        <FlatList
          data={state.recordings}
          keyExtractor={(recording) => recording.id}
          contentContainerStyle={[styles.list, state.recordings.length === 0 && styles.grow]}
          ListEmptyComponent={
            <EmptyState
              icon={{ ios: 'film.stack', android: 'video_library' }}
              title={t('recordings.emptyTitle')}
              body={t('recordings.emptyBody', { album: ALBUM_NAME })}
            >
              <Button label={t('recordings.recordFirst')} onPress={() => router.push('/record')} />
            </EmptyState>
          }
          renderItem={({ item }) => {
            const date = formatRecordingDate(item.createdAt, language);
            return (
              <View
                style={[
                  styles.row,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('recordings.play', { date })}
                  accessibilityHint={t('recordings.longPressHint')}
                  onPress={() => play(item)}
                  onLongPress={() => confirmDelete(item, date)}
                  style={({ pressed }) => [styles.rowBody, pressed && styles.pressed]}
                >
                  <View style={[styles.thumb, { backgroundColor: colors.surfaceRaised }]}>
                    <SymbolView
                      name={{ ios: 'play.fill', android: 'play_arrow' }}
                      tintColor={colors.accent}
                      size={iconSize.md}
                    />
                  </View>
                  <View style={styles.meta}>
                    <Text style={[textStyles.label, { color: colors.text }]}>{date}</Text>
                    <Text style={[textStyles.caption, { color: colors.textMuted }]}>
                      {formatDuration(item.durationSeconds)}
                    </Text>
                  </View>
                </Pressable>
                <IconButton
                  icon={{ ios: 'square.and.arrow.up', android: 'share' }}
                  accessibilityLabel={t('recordings.share')}
                  variant="plain"
                  onPress={() => shareRecording(item.uri)}
                />
                <IconButton
                  icon={{ ios: 'trash', android: 'delete' }}
                  accessibilityLabel={t('recordings.delete', { date })}
                  variant="plain"
                  onPress={() => confirmDelete(item, date)}
                />
              </View>
            );
          }}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  grow: { flexGrow: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  rowBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
  },
  thumb: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: { flex: 1, gap: spacing.xs },
  pressed: { opacity: opacity.pressed },
});
