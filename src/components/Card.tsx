import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { cardShadow, radius, spacing, useTheme } from '@/theme';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Borderless rounded surface. In dark mode the lighter surface separates it
 * from the background; in light mode (white on off-white) a soft shadow does.
 */
export function Card({ children, style }: Props) {
  const { colors, scheme } = useTheme();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface },
        scheme === 'light' && styles.lifted,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  // iOS uses the shadow props, Android the elevation.
  lifted: cardShadow,
});
