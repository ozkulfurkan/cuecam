import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { iconSize, opacity, spacing, textStyles, touchTarget, useTheme } from '@/theme';

type Props = {
  label: string;
  onPress: () => void;
  /** Leading icon (SF Symbol on iOS, Material Symbol on Android). */
  icon?: SymbolViewProps['name'];
  /** "external" shows an arrow for links that leave the app. */
  trailing?: 'chevron' | 'external';
  accessibilityHint?: string;
};

/** Tappable row inside a Card, e.g. the links in Settings → About. */
export function ListItem({ label, onPress, icon, trailing = 'chevron', accessibilityHint }: Props) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole={trailing === 'external' ? 'link' : 'button'}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {icon ? <SymbolView name={icon} tintColor={colors.accent} size={iconSize.md} /> : null}
      <Text style={[textStyles.body, styles.label, { color: colors.text }]}>{label}</Text>
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <SymbolView
          name={
            trailing === 'external'
              ? { ios: 'arrow.up.right', android: 'open_in_new' }
              : { ios: 'chevron.right', android: 'chevron_right' }
          }
          tintColor={colors.textMuted}
          size={iconSize.sm}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: touchTarget,
  },
  label: { flex: 1 },
  pressed: { opacity: opacity.pressed },
});
