import { SymbolView } from 'expo-symbols';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { formatDuration } from '@/features/camera/recording';
import { useI18n } from '@/i18n/I18nProvider';
import { iconSize, opacity, radius, spacing, textStyles, useTheme } from '@/theme';

import { countWords, estimateReadingSeconds } from './readingTime';
import { displayTitle, type Script } from './scripts';

type Props = {
  visible: boolean;
  scripts: readonly Script[];
  /** Id of the script in the prompter; undefined while the sample is shown. */
  selectedId: string | undefined;
  speed: number;
  onSelect: (script: Script) => void;
  onCreate: () => void;
  onClose: () => void;
};

/** Sheet for switching the recorder's script without leaving the camera. */
export function ScriptPicker({
  visible,
  scripts,
  selectedId,
  speed,
  onSelect,
  onCreate,
  onClose,
}: Props) {
  const { colors } = useTheme();
  const { t } = useI18n();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      // iOS: card sheet over the camera. Android ignores this and shows a
      // full-screen modal; the back button closes it (onRequestClose).
      presentationStyle="pageSheet"
      supportedOrientations={['portrait', 'landscape-left', 'landscape-right']}
      onRequestClose={onClose}
    >
      <SafeAreaView
        edges={['top', 'bottom', 'left', 'right']}
        style={[styles.sheet, { backgroundColor: colors.background }]}
      >
        <View style={styles.header}>
          <Text
            accessibilityRole="header"
            style={[textStyles.subtitle, styles.title, { color: colors.text }]}
          >
            {t('recorder.chooseScript')}
          </Text>
          <IconButton
            icon={{ ios: 'xmark', android: 'close' }}
            accessibilityLabel={t('common.close')}
            onPress={onClose}
          />
        </View>
        <FlatList
          data={scripts}
          keyExtractor={(script) => script.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const selected = item.id === selectedId;
            const words = countWords(item.body);
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => onSelect(item)}
                style={({ pressed }) => [
                  styles.row,
                  {
                    backgroundColor: colors.surface,
                    borderColor: selected ? colors.accent : colors.border,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.meta}>
                  <Text numberOfLines={1} style={[textStyles.label, { color: colors.text }]}>
                    {displayTitle(item, t('common.untitled'))}
                  </Text>
                  <Text style={[textStyles.caption, { color: colors.textMuted }]}>
                    {`${t('scripts.words', { count: words })} · ${t('scripts.readingTime', {
                      time: formatDuration(estimateReadingSeconds(words, speed)),
                      speed,
                    })}`}
                  </Text>
                </View>
                {selected ? (
                  <SymbolView
                    name={{ ios: 'checkmark.circle.fill', android: 'check_circle' }}
                    tintColor={colors.accent}
                    size={iconSize.md}
                  />
                ) : null}
              </Pressable>
            );
          }}
          ListFooterComponent={
            <Button label={t('recorder.newScript')} variant="secondary" onPress={onCreate} />
          }
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: { flex: 1 },
  list: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  meta: { flex: 1, gap: spacing.xs },
  pressed: { opacity: opacity.pressed },
});
