import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spacing, textStyles, touchTarget, useTheme } from '@/theme';

type Props = {
  title: string;
  /** Optional trailing control, e.g. an IconButton. */
  action?: ReactNode;
};

/**
 * Large title row shared by every tab screen, so titles sit at the same height
 * and inset everywhere (with or without an action on the right).
 */
export function ScreenHeader({ title, action }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.header}>
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        style={[textStyles.title, styles.title, { color: colors.text }]}
      >
        {title}
      </Text>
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
    paddingVertical: spacing.sm,
  },
  title: { flex: 1 },
});
