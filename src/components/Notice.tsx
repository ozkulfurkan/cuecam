import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { radius, spacing, textStyles, useTheme, type Palette } from '@/theme';

export type NoticeTone = 'info' | 'warning' | 'error';

type Props = {
  message: string;
  tone?: NoticeTone;
  /** How screen readers announce it when it appears. */
  live?: 'polite' | 'assertive';
  style?: StyleProp<TextStyle>;
};

export function noticeColors(tone: NoticeTone, colors: Palette) {
  switch (tone) {
    case 'info':
      return { color: colors.onScrim, backgroundColor: colors.scrim };
    case 'warning':
      return { color: colors.onAccent, backgroundColor: colors.accent };
    case 'error':
      return { color: colors.onRecord, backgroundColor: colors.record };
  }
}

/** Small pill of status text drawn over the camera (recorder banners and labels). */
export function Notice({ message, tone = 'info', live = 'polite', style }: Props) {
  const { colors } = useTheme();

  return (
    <Text
      accessibilityLiveRegion={live}
      style={[textStyles.caption, styles.notice, noticeColors(tone, colors), style]}
    >
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  notice: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    overflow: 'hidden',
    textAlign: 'center',
  },
});
