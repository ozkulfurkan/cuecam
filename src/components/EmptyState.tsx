import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { iconSize, radius, spacing, textStyles, useTheme } from '@/theme';

type Props = {
  /** SF Symbol on iOS, Material Symbol on Android. */
  icon?: SymbolViewProps['name'];
  title?: string;
  body?: string;
  /** Buttons under the text, stretched to the full width. */
  children?: ReactNode;
};

/** Centered icon, title, explanation and actions for empty, permission and error states. */
export function EmptyState({ icon, title, body, children }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {icon ? (
        <View style={[styles.icon, { backgroundColor: colors.surfaceRaised }]}>
          <SymbolView name={icon} tintColor={colors.accent} size={iconSize.lg} />
        </View>
      ) : null}
      {title ? (
        <Text
          accessibilityRole="header"
          style={[textStyles.subtitle, styles.center, { color: colors.text }]}
        >
          {title}
        </Text>
      ) : null}
      {body ? (
        <Text style={[textStyles.body, styles.center, { color: colors.textMuted }]}>{body}</Text>
      ) : null}
      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
  },
  icon: {
    padding: spacing.md,
    borderRadius: radius.pill,
    marginBottom: spacing.sm,
  },
  center: { textAlign: 'center' },
  actions: { alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.md },
});
