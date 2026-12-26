import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { iconSize, radius, spacing, textStyles, touchTarget, useTheme } from '@/theme';

type Props = TextInputProps & {
  /** Leading icon, e.g. a magnifying glass for search. */
  icon?: SymbolViewProps['name'];
};

/** Single-line themed input on a filled, borderless field. */
export function TextField({ style, icon, ...props }: Props) {
  const { colors } = useTheme();

  return (
    <View style={[styles.field, { backgroundColor: colors.surfaceRaised }, style]}>
      {icon ? <SymbolView name={icon} tintColor={colors.textMuted} size={iconSize.sm} /> : null}
      <TextInput
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.accent}
        {...props}
        style={[textStyles.body, styles.input, { color: colors.text }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: touchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },
  input: { flex: 1, minHeight: touchTarget },
});
