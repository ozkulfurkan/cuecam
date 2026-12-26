import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spacing, textStyles, touchTarget, useTheme } from '@/theme';

type Props = {
  title: string;
  /** Small line under the title, e.g. "3 scripts". */
  subtitle?: string;
  /** Optional trailing control, e.g. an IconButton. */
  action?: ReactNode;
};

/**
 * Large title row shared by every tab screen, so titles sit at the same height
 * and inset everywhere (with or without an action on the right).
 */
export function ScreenHeader({ title, subtitle, action }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.header}>
      <View style={styles.titles}>
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          style={[textStyles.title, { color: colors.accent }]}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text style={[textStyles.caption, { color: colors.textMuted }]}>{subtitle}</Text>
        ) : null}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    minHeight: touchTarget + spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  titles: { flex: 1 },
});
