import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  AppState,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useCameraDevices, useVideoOutput } from 'react-native-vision-camera';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { Notice } from '@/components/Notice';
import { resolvePrompterBox, toFractions, type Bounds } from '@/features/prompter/boxEdit';
import { controlsArea, labelTop, prompterBox, type PrompterBox } from '@/features/prompter/layout';
import { HOLD_DELAY_MS, Prompter } from '@/features/prompter/Prompter';
import { PrompterBoxEditor } from '@/features/prompter/PrompterBoxEditor';
import { PrompterControls } from '@/features/prompter/PrompterControls';
import { JUMP_LINES, type KeyAction } from '@/features/prompter/keyBindings';
import { SCROLL_DELAY_MS } from '@/features/prompter/countdown';
import { useCountdown } from '@/features/prompter/useCountdown';
import { useDelayed } from '@/features/prompter/useDelayed';
import { useHardwareKeys } from '@/features/prompter/useHardwareKeys';
import { PerfPanel } from '@/features/perf/PerfPanel';
import { usePrompterSettings } from '@/features/prompter/usePrompterSettings';
import { useI18n } from '@/i18n/I18nProvider';
import { whenAppActive } from '@/lib/whenAppActive';
import { loadVideoQuality } from '@/storage/appSettings';
import { clearPrompterBox, loadPrompterBox, savePrompterBox } from '@/storage/prompterLayout';
import {
  clearPendingRecording,
  loadPendingRecording,
  savePendingRecording,
} from '@/storage/pendingRecording';
import {
  fontSize,
  radius,
  recordButtonSize,
  spacing,
  textStyles,
  touchTarget,
  useTheme,
} from '@/theme';

import { CameraPreview } from './CameraPreview';
import { saveNotice, type SaveStatus } from './gallery';
import { fileExists } from './fileExists';
import { readAvailableBytes } from './diskSpace';
import {
  causeFromAppState,
  causeFromCameraInterruption,
  type InterruptionCause,
} from './interruption';
import { preRecordMessage, preRecordWarnings } from './preRecordCheck';
import { maxFileSizeFor } from './storageSpace';
import { thermalWarning } from './thermal';
import { useThermalState } from './useThermalState';
import { cameraSideFor, type CameraSide } from './orientation';
import { canSwitchPosition, DEFAULT_POSITION, otherPosition, type LensPosition } from './preview';
import { RecordButton } from './RecordButton';
import { resolutionFor } from './videoQuality';
import { formatDuration, isRecordingBusy, type FinishedRecording } from './recording';
import { saveToGallery } from './saveToGallery';
import { useInterfaceOrientation } from './useInterfaceOrientation';
import { useScreenInsets } from './useScreenInsets';
import { useVideoRecording } from './useVideoRecording';

type Props = {
  /** The script shown in the prompter. */
  text: string;
  /** Reports when recording starts/ends so the screen can lock its own controls. */
  onBusyChange?: (busy: boolean) => void;
};

/** Live preview with the prompter, its controls, the record button and elapsed time. */
export function Recorder({ text, onBusyChange }: Props) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useScreenInsets();
  const window = useWindowDimensions();
  const orientation = useInterfaceOrientation();
  const [position, setPosition] = useState<LensPosition>(DEFAULT_POSITION);
  const canSwitch = canSwitchPosition(useCameraDevices().map((device) => device.position));

  // Video with audio in the same file; the recorder keeps them in sync. The
  // resolution comes from Settings (read once per visit to the recorder).
  const [quality] = useState(loadVideoQuality);
  const videoOutput = useVideoOutput({
    targetResolution: resolutionFor(quality),
    enableAudio: true,
  });
  // A stable array: a new one each render would reconfigure the camera session
  // on every timer tick while recording.
  const outputs = useMemo(() => [videoOutput], [videoOutput]);
  const [saveStatus, setSaveStatus] = useState<{
    status: SaveStatus;
    interruptedBy?: InterruptionCause;
  }>();
  const saveRecording = async (recording: FinishedRecording) => {
    const { interruptedBy } = recording;
    // Remembered until the save attempt is over: if the app is killed while
    // in the background, the next visit to the recorder saves it.
    savePendingRecording(recording);
    setSaveStatus({ status: { kind: 'saving' }, interruptedBy });
    // A take interrupted by backgrounding is saved once the user is back:
    // the photo library may refuse writes from a suspended app.
    await whenAppActive();
    const result = await saveToGallery(recording.path);
    clearPendingRecording();
    setSaveStatus({ status: result, interruptedBy });
  };
  const { state, elapsedSeconds, start, stop, interrupt } = useVideoRecording(videoOutput, {
    onFinished: saveRecording,
  });
  const isRecording = state.status === 'recording';

  const settings = usePrompterSettings();
  const countdown = useCountdown();
  const [paused, setPaused] = useState(false);
  const [restartKey, setRestartKey] = useState(0);
  const [jump, setJump] = useState<{ id: number; lines: number }>();
  // Press-and-hold doubles the scroll speed until released (PRM-35).
  const [boosted, setBoosted] = useState(false);
  // Recording starts when the countdown ends; the text waits a moment longer so
  // the reader can settle before the first line moves.
  const scrollReady = useDelayed(isRecording, SCROLL_DELAY_MS);
  const playing = scrollReady && !paused;
  const busy = isRecordingBusy(state) || countdown.isRunning;
  const boostActive = boosted && playing;

  useEffect(() => {
    onBusyChange?.(busy);
  }, [busy, onBusyChange]);

  // A take that finished while the app was away and never reached the gallery
  // (the app was killed in the background): save it now.
  useEffect(() => {
    const pending = loadPendingRecording();
    if (pending === undefined) return;
    if (!fileExists(pending.path)) {
      clearPendingRecording();
      return;
    }
    // Deferred out of the effect body: saving updates the on-screen notice.
    const recovered = { ...pending, interruptedBy: pending.interruptedBy ?? 'app-background' };
    const timer = setTimeout(() => void saveRecording(recovered), 0);
    return () => clearTimeout(timer);
    // Once per visit to the recorder.
  }, []);

  // Leaving the app ends the take cleanly (Android also lands here when a
  // full-screen incoming call takes over). A countdown in progress is
  // cancelled so a take never starts in the background.
  const { cancel: cancelCountdown } = countdown;
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      const cause = causeFromAppState(next);
      if (cause === undefined) return;
      cancelCountdown();
      void interrupt(cause);
    });
    return () => subscription.remove();
  }, [cancelCountdown, interrupt]);

  // The OS took the camera or microphone (iOS: phone/FaceTime call, Siri,
  // overheating; Android: another app opened the camera).
  const onCameraInterrupted = (reason: string) => {
    cancelCountdown();
    void interrupt(causeFromCameraInterruption(reason));
  };

  const thermal = useThermalState();
  const heat = thermalWarning(thermal);

  const beginTake = (availableBytes: number | undefined) => {
    setSaveStatus(undefined);
    setPaused(false);
    setBoosted(false);
    setRestartKey((key) => key + 1);
    countdown.start(() => start({ maxFileSize: maxFileSizeFor(availableBytes) }));
  };

  const onRecordPress = () => {
    if (countdown.isRunning) {
      countdown.cancel();
    } else if (isRecording) {
      stop();
    } else {
      // Checked on every take: free space changes between takes.
      const availableBytes = readAvailableBytes();
      const warnings = preRecordWarnings({ availableBytes, quality, thermal });
      if (warnings.length === 0) {
        beginTake(availableBytes);
        return;
      }
      Alert.alert(t('preRecord.title'), preRecordMessage(warnings, quality, t), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('preRecord.recordAnyway'), onPress: () => beginTake(availableBytes) },
      ]);
    }
  };

  // Bluetooth keyboards and remotes (bindings in keyBindings.ts).
  useHardwareKeys((action: KeyAction) => {
    switch (action) {
      case 'togglePause':
        // Like tapping the text: only meaningful while the text is moving.
        if (isRecording) setPaused((value) => !value);
        break;
      case 'speedUp':
      case 'speedDown':
        settings.stepSpeed(action === 'speedUp' ? 1 : -1);
        break;
      case 'jumpForward':
      case 'jumpBack':
        setJump((last) => ({
          id: (last?.id ?? 0) + 1,
          lines: action === 'jumpForward' ? JUMP_LINES : -JUMP_LINES,
        }));
        break;
      case 'toggleRecording':
        // Same as the record button: countdown, cancel, or stop.
        if (state.status === 'starting' || state.status === 'stopping') break;
        onRecordPress();
        break;
    }
  });

  // Next to the front lens: under the top row of buttons in portrait, against
  // the camera edge in landscape (see layout.ts).
  const cameraSide = cameraSideFor(orientation);
  const landscape = cameraSide !== 'top';
  const topOffset = insets.top + spacing.md + touchTarget + spacing.sm;
  const defaultBox = prompterBox({
    screenWidth: window.width,
    screenHeight: window.height,
    cameraSide,
    topOffset,
    bottomOffset: insets.bottom + spacing.lg,
    sideOffset: insets.side + spacing.md,
  });
  // The user may move and resize the box before a take (PRM-34) anywhere on the
  // screen; the buttons are drawn on top of it, so they always stay reachable.
  // One box is kept per camera side, as fractions of the screen.
  const screenSize = { width: window.width, height: window.height };
  const bounds: Bounds = { left: 0, top: 0, right: window.width, bottom: window.height };
  const [savedBoxes, setSavedBoxes] = useState<
    Record<CameraSide, ReturnType<typeof loadPrompterBox>>
  >(() => ({
    top: loadPrompterBox('top'),
    left: loadPrompterBox('left'),
    right: loadPrompterBox('right'),
  }));
  // The box while a drag is in progress (saved when the drag ends).
  const [draftBox, setDraftBox] = useState<PrompterBox>();
  const savedBox = savedBoxes[cameraSide];
  const box = draftBox ?? resolvePrompterBox(defaultBox, savedBox, screenSize, bounds);
  const commitBox = (next: PrompterBox) => {
    const fractions = toFractions(next, screenSize);
    savePrompterBox(cameraSide, fractions);
    setSavedBoxes((boxes) => ({ ...boxes, [cameraSide]: fractions }));
    setDraftBox(undefined);
  };
  const resetBox = () => {
    clearPrompterBox(cameraSide);
    setSavedBoxes((boxes) => ({ ...boxes, [cameraSide]: undefined }));
    setDraftBox(undefined);
  };
  // Landscape: the buttons form a rail on the edge away from the camera, and
  // sliders and notices use the column between it and the default text box.
  const railEdge = insets.side + spacing.md;
  const controls = controlsArea(
    defaultBox,
    cameraSide,
    window.width,
    spacing.md,
    railEdge + recordButtonSize.outer + spacing.md,
  );
  // Speed and size sliders: always at hand in portrait, tucked away in landscape
  // where the screen is short. The button next to Record toggles them.
  const [controlsOpen, setControlsOpen] = useState({ portrait: true, landscape: false });
  const layoutName = landscape ? 'landscape' : 'portrait';
  const showControls = controlsOpen[layoutName];
  // "Paused" / "2x speed": next to the text, never on top of it by default.
  const statusPosition = landscape
    ? {
        top: topOffset,
        left: controls.left,
        width: window.width - controls.left - controls.right,
      }
    : {
        top: labelTop(box, spacing.xl, spacing.sm, {
          top: topOffset,
          bottom: window.height - insets.bottom,
        }),
        left: box.left,
        width: box.width,
      };
  // Dev performance panel: under the status label.
  const perfPanelPosition = {
    top: statusPosition.top + spacing.xl + spacing.sm,
    left: statusPosition.left,
  };

  const recordButton = (
    <RecordButton
      isRecording={isRecording || countdown.isRunning}
      label={countdown.isRunning ? t('recorder.cancelCountdown') : undefined}
      disabled={state.status === 'starting' || state.status === 'stopping'}
      onPress={onRecordPress}
    />
  );
  const controlsToggle = (
    <IconButton
      icon={{ ios: 'slider.horizontal.3', android: 'tune' }}
      accessibilityLabel={t(showControls ? 'prompter.hideControls' : 'prompter.showControls')}
      variant={showControls ? 'accent' : 'overlay'}
      onPress={() => setControlsOpen((open) => ({ ...open, [layoutName]: !open[layoutName] }))}
    />
  );
  // Keeps its place while hidden, so the other buttons do not shift.
  const resetButton =
    savedBox !== undefined && !busy ? (
      <IconButton
        icon={{ ios: 'arrow.counterclockwise', android: 'restart_alt' }}
        accessibilityLabel={t('prompter.resetBox')}
        variant="overlay"
        onPress={resetBox}
      />
    ) : (
      <View style={styles.buttonSpace} />
    );

  return (
    <View style={StyleSheet.absoluteFill}>
      <CameraPreview
        position={position}
        outputs={outputs}
        // Keep the session up until an interrupted take is finalized.
        keepRunning={state.status === 'stopping'}
        onInterruptionStarted={onCameraInterrupted}
      />

      {isRecording ? (
        // Holding anywhere on the screen (not only on the text) speeds the
        // text up; it sits under the text box and the controls.
        <Pressable
          testID="boost-area"
          accessibilityLabel={t('prompter.boostHint')}
          style={StyleSheet.absoluteFill}
          onLongPress={() => setBoosted(true)}
          onPressOut={() => setBoosted(false)}
          delayLongPress={HOLD_DELAY_MS}
        />
      ) : null}

      <Prompter
        text={text}
        box={box}
        speed={settings.speed}
        fontSize={settings.fontSize}
        playing={playing}
        restartKey={restartKey}
        jump={jump}
        boosted={boostActive}
        onPress={() => setPaused((value) => !value)}
        onHoldStart={() => setBoosted(true)}
        onHoldEnd={() => setBoosted(false)}
      />
      {!busy ? (
        <PrompterBoxEditor box={box} bounds={bounds} onChange={setDraftBox} onCommit={commitBox} />
      ) : null}
      {boostActive ? (
        <Notice
          message={t('prompter.boost')}
          tone="warning"
          style={[styles.pausedLabel, statusPosition]}
        />
      ) : null}
      {isRecording && paused ? (
        <Notice message={t('recorder.paused')} style={[styles.pausedLabel, statusPosition]} />
      ) : null}

      {__DEV__ ? <PerfPanel resetKey={restartKey} style={perfPanelPosition} /> : null}

      {countdown.value !== undefined ? (
        <View style={styles.countdown} pointerEvents="none">
          <Text
            accessibilityLiveRegion="assertive"
            style={[styles.countdownText, { color: colors.onScrim }]}
          >
            {countdown.value}
          </Text>
        </View>
      ) : null}

      <View style={[styles.top, { top: insets.top }]} pointerEvents="box-none">
        {isRecordingBusy(state) ? (
          <View
            accessibilityRole="timer"
            accessibilityLabel={t('recorder.timer', { time: formatDuration(elapsedSeconds) })}
            style={[styles.timer, { backgroundColor: colors.record }]}
          >
            <Text style={[textStyles.label, { color: colors.onRecord }]}>
              {formatDuration(elapsedSeconds)}
            </Text>
          </View>
        ) : null}
      </View>

      <View
        style={[styles.topRight, { top: insets.top, right: insets.side }]}
        pointerEvents="box-none"
      >
        {canSwitch && !busy ? (
          <IconButton
            icon={{ ios: 'arrow.triangle.2.circlepath.camera', android: 'cameraswitch' }}
            accessibilityLabel={t(
              position === 'front' ? 'recorder.switchToBack' : 'recorder.switchToFront',
            )}
            variant="overlay"
            onPress={() => setPosition(otherPosition)}
          />
        ) : null}
      </View>

      <View
        testID="recorder-column"
        // Full width in portrait; the free column in landscape.
        style={[
          styles.bottom,
          landscape && styles.bottomLandscape,
          { left: controls.left, right: controls.right, bottom: insets.bottom },
        ]}
        pointerEvents="box-none"
      >
        {heat !== 'none' ? (
          <Notice
            message={t(heat === 'hot' ? 'recorder.hot' : 'recorder.warm')}
            tone={heat === 'hot' ? 'error' : 'warning'}
          />
        ) : null}
        {state.error ? (
          <Notice message={t('recorder.failed', { error: state.error })} tone="error" />
        ) : null}
        {saveStatus && !busy ? (
          <Notice
            message={saveNotice(saveStatus.status, saveStatus.interruptedBy, t)}
            tone={
              saveStatus.status.kind === 'saved' || saveStatus.status.kind === 'saving'
                ? 'info'
                : 'error'
            }
            live={saveStatus.interruptedBy ? 'assertive' : 'polite'}
          />
        ) : null}
        {saveStatus?.status.kind === 'permission-denied' &&
        saveStatus.status.canOpenSettings &&
        !busy ? (
          <Button
            label={t('common.openSettings')}
            variant="secondary"
            // Opens this app's page in system Settings on both iOS and Android.
            onPress={() => Linking.openSettings()}
          />
        ) : null}
        {showControls ? (
          <PrompterControls
            speed={settings.speed}
            fontSize={settings.fontSize}
            onSpeedChange={settings.setSpeed}
            onFontSizeChange={settings.setFontSize}
          />
        ) : null}
        {landscape ? null : (
          <View style={styles.buttonRow} pointerEvents="box-none">
            {resetButton}
            {recordButton}
            {controlsToggle}
          </View>
        )}
      </View>

      {landscape ? (
        <>
          <View
            testID="recorder-rail"
            style={[styles.rail, cameraSide === 'left' ? { right: railEdge } : { left: railEdge }]}
            pointerEvents="box-none"
          >
            {recordButton}
          </View>
          <View
            style={[
              styles.rail,
              styles.railBottom,
              { bottom: insets.bottom + spacing.sm },
              cameraSide === 'left' ? { right: railEdge } : { left: railEdge },
            ]}
            pointerEvents="box-none"
          >
            {resetButton}
            {controlsToggle}
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    padding: spacing.md,
  },
  timer: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    justifyContent: 'center',
  },
  topRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    padding: spacing.md,
  },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  // The notices column sits on the screen edge: small margins, no side padding.
  bottomLandscape: {
    paddingHorizontal: 0,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  buttonRow: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonSpace: { width: touchTarget, height: touchTarget },
  // Vertically centered on the edge, like the shutter of the system camera.
  rail: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: recordButtonSize.outer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  railBottom: { top: 'auto', gap: spacing.sm },
  pausedLabel: {
    position: 'absolute',
  },
  countdown: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownText: {
    fontSize: fontSize.display,
    fontWeight: '800',
  },
});
