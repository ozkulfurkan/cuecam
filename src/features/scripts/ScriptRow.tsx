import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { formatDuration } from '@/features/camera/recording';
import { useI18n } from '@/i18n/I18nProvider';
import { opacity, radius, spacing, textStyles, useTheme } from '@/theme';

import { countWords, estimateReadingSeconds } from './readingTime';
import { displayTitle, preview, type Script } from './scripts';

type Props = {
  script: Script;
  /** Prompter speed used for the reading-time estimate. */
  speed: number;
  onOpen: () => void;
  onRecord: () => void;
};

export function ScriptRow({ script, speed, onOpen, onRecord }: Props) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const title = displayTitle(script, t('common.untitled'));
  const words = countWords(script.body);
  const seconds = estimateReadingSeconds(words, speed);

  return (
    <Card style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        onPress={onOpen}
        style={({ pressed }) => [styles.body, pressed && styles.pressed]}
      >
        <Text numberOfLines={1} style={[textStyles.label, { color: colors.text }]}>
          {title}
        </Text>
        {script.body.trim() ? (
          <Text numberOfLines={2} style={[textStyles.caption, { color: colors.textMuted }]}>
            {preview(script.body)}
          </Text>
        ) : null}
        {/* Word count and reading time as small chips. */}
        <View style={styles.chips}>
          <Text
            style={[
              textStyles.caption,
              styles.chip,
              { color: colors.textMuted, backgroundColor: colors.surfaceRaised },
            ]}
          >
            {t('scripts.words', { count: words })}
          </Text>
          <Text
            style={[
              textStyles.caption,
              styles.chip,
              { color: colors.accent, backgroundColor: colors.accentSoft },
            ]}
          >
            {t('scripts.readingTime', { time: formatDuration(seconds), speed })}
          </Text>
        </View>
      </Pressable>
      <IconButton
        icon={{ ios: 'video.fill', android: 'videocam' }}
        accessibilityLabel={t('scripts.recordThis', { title })}
        variant="accent"
        onPress={onRecord}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  body: { flex: 1, gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.xs },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  pressed: { opacity: opacity.pressed },
});
