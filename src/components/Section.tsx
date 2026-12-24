import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spacing, textStyles, useTheme } from '@/theme';

import { Card } from './Card';

type Props = {
  title: string;
  /** Small print under the card. */
  footer?: string;
  children: ReactNode;
};

/** A titled group of settings: small heading, card, optional footnote. */
export function Section({ title, footer, children }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.section}>
      <Text
        accessibilityRole="header"
        style={[textStyles.caption, styles.title, { color: colors.textMuted }]}
      >
        {title.toLocaleUpperCase()}
      </Text>
      <Card>{children}</Card>
      {footer ? (
        <Text style={[textStyles.caption, styles.footer, { color: colors.textMuted }]}>
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  title: { fontWeight: '600', paddingHorizontal: spacing.md },
  footer: { paddingHorizontal: spacing.md },
});
