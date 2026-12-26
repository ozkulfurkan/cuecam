import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import {
  buttonHeight,
  iconSize,
  opacity,
  radius,
  spacing,
  textStyles,
  useTheme,
  type Palette,
} from '@/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'record';

type Props = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  /** Leading icon (SF Symbol on iOS, Material Symbol on Android). */
  icon?: SymbolViewProps['name'];
  disabled?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

function variantColors(variant: ButtonVariant, colors: Palette) {
  switch (variant) {
    case 'primary':
      return { background: colors.accent, text: colors.onAccent };
    case 'record':
      return { background: colors.record, text: colors.onRecord };
    case 'secondary':
      return { background: colors.surfaceRaised, text: colors.text };
    case 'ghost':
      return { background: 'transparent', text: colors.text };
  }
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  accessibilityHint,
  style,
}: Props) {
  const { colors } = useTheme();
  const tone = variantColors(variant, colors);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: tone.background },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon ? <SymbolView name={icon} tintColor={tone.text} size={iconSize.sm} /> : null}
      <Text numberOfLines={1} style={[textStyles.label, { color: tone.text }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: buttonHeight,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: opacity.pressed, transform: [{ scale: 0.98 }] },
  disabled: { opacity: opacity.disabled },
});
