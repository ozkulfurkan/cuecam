import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Safe-area insets with the same value on the left and right. In landscape iOS
 * can report the camera-side inset on one edge only (seen on a device with the
 * Dynamic Island on the left: left 0, right 62), which let controls slide next
 * to the island. The larger value on both sides is always clear of it.
 */
export function useScreenInsets() {
  const { top, bottom, left, right } = useSafeAreaInsets();
  return { top, bottom, side: Math.max(left, right) };
}
