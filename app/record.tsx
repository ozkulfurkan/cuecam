import { useLocalSearchParams, usePreventRemove, useRouter } from 'expo-router';
import { setStatusBarHidden, StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { SymbolView } from 'expo-symbols';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { CameraPermissionGate } from '@/features/camera/CameraPermissionGate';
import { Recorder } from '@/features/camera/Recorder';
import { useScreenInsets } from '@/features/camera/useScreenInsets';
import { useRecorderOrientationLock } from '@/features/camera/useRecorderOrientationLock';
import { prompterText, resolveRecorderScript } from '@/features/scripts/recorderScript';
import { usePrompterSettings } from '@/features/prompter/usePrompterSettings';
import { ScriptPicker } from '@/features/scripts/ScriptPicker';
import { displayTitle } from '@/features/scripts/scripts';
import { scriptStore, useScripts } from '@/features/scripts/scriptStore';
import { useI18n } from '@/i18n/I18nProvider';
import { loadLastScriptId, saveLastScriptId } from '@/storage/scripts';
import { iconSize, opacity, radius, spacing, textStyles, touchTarget, useTheme } from '@/theme';

// Full-screen recorder: the live camera fills the screen once permissions are
// granted; until then the permission prompt is shown. Opened with ?scriptId=…
// from the script list/editor, or without it from the Record tab.
export default function RecordScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useScreenInsets();
  const { scriptId } = useLocalSearchParams<{ scriptId?: string }>();
  const [lastUsedId] = useState(loadLastScriptId);
  // Picked in the script sheet; wins over the script the screen was opened with.
  const [chosenId, setChosenId] = useState<string>();
  const [picking, setPicking] = useState(false);
  const scripts = useScripts();
  const { speed } = usePrompterSettings();
  const script = resolveRecorderScript(scripts, chosenId ?? scriptId, lastUsedId);
  const scriptTitle = script
    ? displayTitle(script, t('common.untitled'))
    : t('recorder.sampleScript');

  // Remember it so the Record tab reopens the same script next time.
  useEffect(() => {
    if (script) saveLastScriptId(script.id);
  }, [script]);
  const [recording, setRecording] = useState(false);

  // Leaving mid-recording would unmount the camera before the file is written.
  // This blocks every way out — the Android back button, iOS swipe-down and
  // router calls — until the recording has stopped; the user stops it first.
  usePreventRemove(recording, () => {});

  // Follows the phone while idle; frozen from the countdown to the end of a recording.
  useRecorderOrientationLock(recording);

  // Android shows the status bar again after the app returns from the
  // background (or a system dialog); hide it again. iOS keeps it hidden.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setStatusBarHidden(true, 'none');
    });
    return () => subscription.remove();
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar hidden />
      <CameraPermissionGate>
        <Recorder text={prompterText(script, t('sample.script'))} onBusyChange={setRecording} />
        {recording ? null : (
          // Which script is in the prompter, between Close and the camera switch.
          <View
            style={[
              styles.scriptBar,
              {
                top: insets.top,
                // Clear of the Close and camera-switch buttons on either side.
                left: insets.side + touchTarget + spacing.md * 2,
                right: insets.side + touchTarget + spacing.md * 2,
              },
            ]}
            pointerEvents="box-none"
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('recorder.currentScript', { title: scriptTitle })}
              onPress={() => setPicking(true)}
              style={({ pressed }) => [
                styles.scriptChip,
                { backgroundColor: colors.scrim },
                pressed && styles.pressed,
              ]}
            >
              <SymbolView
                name={{ ios: 'doc.text', android: 'description' }}
                tintColor={colors.onScrim}
                size={iconSize.sm}
              />
              <Text
                numberOfLines={1}
                style={[textStyles.label, styles.scriptTitle, { color: colors.onScrim }]}
              >
                {scriptTitle}
              </Text>
              <SymbolView
                name={{ ios: 'chevron.down', android: 'expand_more' }}
                tintColor={colors.onScrim}
                size={iconSize.sm}
              />
            </Pressable>
          </View>
        )}
      </CameraPermissionGate>
      {recording ? null : (
        <View
          style={[styles.close, { top: insets.top, left: insets.side }]}
          pointerEvents="box-none"
        >
          <IconButton
            icon={{ ios: 'xmark', android: 'close' }}
            accessibilityLabel={t('common.close')}
            variant="overlay"
            onPress={() => router.back()}
          />
        </View>
      )}
      <ScriptPicker
        visible={picking}
        scripts={scripts}
        selectedId={script?.id}
        speed={speed}
        onSelect={(picked) => {
          setChosenId(picked.id);
          setPicking(false);
        }}
        onCreate={() => {
          setPicking(false);
          // Swap the recorder for the editor; its Record button comes back here.
          router.replace({ pathname: '/script/[id]', params: { id: scriptStore.create().id } });
        }}
        onClose={() => setPicking(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  close: {
    position: 'absolute',
    padding: spacing.md,
  },
  scriptBar: {
    position: 'absolute',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  scriptChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    maxWidth: '100%',
    minHeight: touchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  scriptTitle: { flexShrink: 1 },
  pressed: { opacity: opacity.pressed },
});
