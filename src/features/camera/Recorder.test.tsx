import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as mediaLibraryModule from 'expo-media-library';
import * as fileSystemModule from 'expo-file-system';
import * as screenOrientationModule from 'expo-screen-orientation';
import { Alert, AppState, Dimensions, StyleSheet, type AppStateStatus } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as reanimatedModule from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as visionCameraModule from 'react-native-vision-camera';

import { prompterSettingsStore } from '@/features/prompter/usePrompterSettings';
import { savePendingRecording } from '@/storage/pendingRecording';
import { storage } from '@/storage/storage';

import { Recorder } from './Recorder';

type MockRecorder = {
  settings: Record<string, unknown>;
  recordedDuration: number;
  filePath: string;
  finishNow: (reason?: string) => void;
  failNow: (message: string) => void;
};

// Helpers from __mocks__/react-native-vision-camera.ts (same import path as the
// component, so both share one mock instance).
const visionCamera = visionCameraModule as unknown as {
  setMockDevices: (positions: ('front' | 'back' | 'external')[]) => void;
  mockRecorders: MockRecorder[];
};

// Helpers from __mocks__/expo-media-library.ts.
const mediaLibrary = mediaLibraryModule as unknown as {
  setMockGalleryPermission: (current: { granted: boolean; canAskAgain: boolean }) => void;
  mockGallery: { albums: Map<string, string[]> };
};

// Helper from __mocks__/expo-file-system.ts.
const fileSystem = fileSystemModule as unknown as {
  mockFiles: { existing: Set<string> };
  mockDisk: { availableBytes: number };
};

// Helper from __mocks__/expo-screen-orientation.ts.
const { Orientation, setMockOrientation } = screenOrientationModule as unknown as {
  Orientation: typeof screenOrientationModule.Orientation;
  setMockOrientation: (orientation: screenOrientationModule.Orientation) => void;
};

// The native ThermalState module, driven by tests through mockThermal.set().
jest.mock('../../../modules/thermal-state', () => {
  let mockState = 'nominal';
  const mockListeners = new Set<(mockNext: string) => void>();
  return {
    getThermalState: () => mockState,
    addThermalStateListener: (mockListener: (mockNext: string) => void) => {
      mockListeners.add(mockListener);
      return { remove: () => mockListeners.delete(mockListener) };
    },
    mockThermal: {
      set: (mockNext: string) => {
        mockState = mockNext;
        mockListeners.forEach((mockListener) => mockListener(mockNext));
      },
    },
  };
});
// Hardware keys: tests press bound actions through mockKeys.press().
const mockKeys: { handler?: (action: string) => void } = {};
jest.mock('@/features/prompter/useHardwareKeys', () => ({
  useHardwareKeys: (handler: (action: string) => void) => {
    mockKeys.handler = handler;
  },
}));
const pressKey = (action: string) => act(async () => mockKeys.handler!(action));

const { mockThermal } = jest.requireMock('../../../modules/thermal-state') as {
  mockThermal: { set: (state: string) => void };
};

// Helper from __mocks__/react-native-reanimated.ts.
const reanimated = reanimatedModule as unknown as {
  mockRunFrames: (count: number, frameMs?: number) => void;
};

jest.mock('expo-router', () => ({ useIsFocused: () => true }));
jest.mock('@sentry/react-native', () => ({ captureException: jest.fn() }));

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

function renderRecorder(onBusyChange?: (busy: boolean) => void) {
  return render(
    <GestureHandlerRootView>
      <SafeAreaProvider initialMetrics={METRICS}>
        <Recorder text="Test script text" onBusyChange={onBusyChange} />
      </SafeAreaProvider>
    </GestureHandlerRootView>,
  );
}

const cameraProps = () => screen.getByTestId('camera').props;
const latestRecorder = () => visionCamera.mockRecorders[visionCamera.mockRecorders.length - 1];
const pressButton = (name: string | RegExp) =>
  fireEvent.press(screen.getByRole('button', { name }));

/** Presses record and lets the 3-2-1 countdown run out. */
async function startRecording() {
  await pressButton('Start recording');
  await act(() => jest.advanceTimersByTime(3200));
}

/** Current prompter scroll offset (the text moves up as it scrolls). */
function prompterOffset() {
  const scroller = screen.getByTestId('prompter-text').parent!;
  const { transform } = StyleSheet.flatten(scroller.props.style) as {
    transform: { translateY: number }[];
  };
  return -transform[0].translateY;
}

beforeEach(() => {
  jest.useFakeTimers();
  storage.clearAll();
  prompterSettingsStore.resetForTests();
});

afterEach(() => {
  visionCamera.setMockDevices(['front', 'back']);
  visionCamera.mockRecorders.length = 0;
  mediaLibrary.mockGallery.albums.clear();
  mediaLibrary.setMockGalleryPermission({ granted: true, canAskAgain: true });
  jest.useRealTimers();
});

describe('preview', () => {
  it('starts on the mirrored front camera at 30 fps', async () => {
    await renderRecorder();

    expect(cameraProps().device.position).toBe('front');
    expect(cameraProps().mirrorMode).toBe('auto');
    expect(cameraProps().constraints).toEqual([{ fps: 30 }]);
    expect(cameraProps().isActive).toBe(true);
  });

  it('switches between front and back cameras', async () => {
    await renderRecorder();

    await pressButton('Switch to back camera');
    expect(cameraProps().device.position).toBe('back');

    await pressButton('Switch to front camera');
    expect(cameraProps().device.position).toBe('front');
  });

  it('hides the switch button and uses the only lens on single-camera devices', async () => {
    visionCamera.setMockDevices(['back']);
    await renderRecorder();

    expect(cameraProps().device.position).toBe('back');
    expect(screen.queryByRole('button', { name: /Switch to/ })).toBeNull();
  });

  it('explains when there is no usable camera', async () => {
    visionCamera.setMockDevices([]);
    await renderRecorder();

    expect(screen.getByText('No camera available')).toBeTruthy();
    expect(screen.queryByTestId('camera')).toBeNull();
  });
});

describe('recording', () => {
  it('records 1080p video with audio on the camera session', async () => {
    await renderRecorder();

    const [videoOutput] = cameraProps().outputs;
    expect(videoOutput.options).toEqual({
      targetResolution: { width: 1080, height: 1920 },
      enableAudio: true,
    });
  });

  it('counts down 3-2-1 before recording starts', async () => {
    const onBusyChange = jest.fn();
    await renderRecorder(onBusyChange);

    await pressButton('Start recording');
    expect(screen.getByText('3')).toBeTruthy();
    expect(onBusyChange).toHaveBeenLastCalledWith(true);
    expect(visionCamera.mockRecorders).toHaveLength(0);

    await act(() => jest.advanceTimersByTime(1000));
    expect(screen.getByText('2')).toBeTruthy();
    await act(() => jest.advanceTimersByTime(1000));
    expect(screen.getByText('1')).toBeTruthy();
    await act(() => jest.advanceTimersByTime(1100));

    expect(visionCamera.mockRecorders).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Stop recording' })).toBeTruthy();
  });

  it('can cancel the countdown without recording', async () => {
    const onBusyChange = jest.fn();
    await renderRecorder(onBusyChange);

    await pressButton('Start recording');
    await pressButton('Cancel countdown');
    await act(() => jest.advanceTimersByTime(4000));

    expect(visionCamera.mockRecorders).toHaveLength(0);
    expect(onBusyChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole('button', { name: 'Start recording' })).toBeTruthy();
  });

  it('counts elapsed time and stops', async () => {
    const onBusyChange = jest.fn();
    await renderRecorder(onBusyChange);

    await startRecording();
    // Lens switch is locked while recording.
    expect(screen.queryByRole('button', { name: /Switch to/ })).toBeNull();

    latestRecorder().recordedDuration = 65.4;
    await act(() => jest.advanceTimersByTime(300));
    expect(screen.getByText('01:05')).toBeTruthy();

    await pressButton('Stop recording');
    await act(() => latestRecorder().finishNow());

    expect(screen.getByRole('button', { name: 'Start recording' })).toBeTruthy();
    expect(onBusyChange).toHaveBeenLastCalledWith(false);
  });

  it('saves the finished recording to the Prompter album', async () => {
    await renderRecorder();

    await startRecording();
    const recorder = latestRecorder();
    await pressButton('Stop recording');
    await act(() => recorder.finishNow());

    expect(await screen.findByText('Saved to the "Prompter" album')).toBeTruthy();
    expect(mediaLibrary.mockGallery.albums.get('Prompter')).toEqual([
      `file://${recorder.filePath}`,
    ]);
  });

  it('offers Settings when gallery access is blocked', async () => {
    mediaLibrary.setMockGalleryPermission({ granted: false, canAskAgain: false });
    await renderRecorder();

    await startRecording();
    await pressButton('Stop recording');
    await act(() => latestRecorder().finishNow());

    expect(await screen.findByText(/allow Photos access in Settings/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Open Settings' })).toBeTruthy();
  });

  it('uses a new recorder (and file) for each recording', async () => {
    await renderRecorder();

    await startRecording();
    await pressButton('Stop recording');
    await act(() => latestRecorder().finishNow());
    await startRecording();

    expect(visionCamera.mockRecorders).toHaveLength(2);
  });

  it('shows the error and allows a retry when recording fails', async () => {
    await renderRecorder();

    await startRecording();
    await act(() => latestRecorder().failNow('Camera is in use'));

    expect(screen.getByText('Recording failed: Camera is in use')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Start recording' })).toBeTruthy();
  });
});

describe('prompter', () => {
  async function layoutScript() {
    const scroller = screen.getByTestId('prompter-text').parent!;
    await fireEvent(scroller, 'layout', { nativeEvent: { layout: { height: 5000 } } });
  }

  async function runFramesAndRender() {
    await act(() => reanimated.mockRunFrames(10, 100));
    // The mocked animated style is only computed on render; nudge the recorded
    // duration so the elapsed-time poll re-renders the screen.
    const recorder = latestRecorder();
    if (recorder) recorder.recordedDuration += 1;
    await act(() => jest.advanceTimersByTime(300));
  }

  it('does not scroll before or during the countdown', async () => {
    await renderRecorder();
    await layoutScript();

    await runFramesAndRender();
    await pressButton('Start recording');
    await runFramesAndRender();

    expect(prompterOffset()).toBe(0);
  });

  it('scrolls once recording starts and pauses on tap', async () => {
    await renderRecorder();
    await layoutScript();
    await startRecording();

    // The first two seconds of the take: recording, but the text holds still.
    await runFramesAndRender();
    expect(prompterOffset()).toBe(0);
    await act(() => jest.advanceTimersByTime(2000));

    await runFramesAndRender();
    const scrolled = prompterOffset();
    expect(scrolled).toBeGreaterThan(0);

    await pressButton('Script');
    expect(screen.getByText('Paused · tap the text to continue')).toBeTruthy();
    await runFramesAndRender();
    expect(prompterOffset()).toBe(scrolled);

    await pressButton('Script');
    await runFramesAndRender();
    expect(prompterOffset()).toBeGreaterThan(scrolled);
  });

  it('remembers speed and text size across launches', async () => {
    const first = await renderRecorder();
    await fireEvent(
      screen.getByRole('adjustable', { name: 'Scroll speed' }),
      'accessibilityAction',
      {
        nativeEvent: { actionName: 'increment' },
      },
    );
    await fireEvent(screen.getByRole('adjustable', { name: 'Text size' }), 'accessibilityAction', {
      nativeEvent: { actionName: 'decrement' },
    });
    expect(screen.getByText('Speed 5')).toBeTruthy();
    expect(screen.getByText('Size 34')).toBeTruthy();
    await first.unmount();

    await renderRecorder();
    expect(screen.getByText('Speed 5')).toBeTruthy();
    expect(screen.getByText('Size 34')).toBeTruthy();
  });
});

describe('interruptions', () => {
  let appStateListeners: ((state: AppStateStatus) => void)[] = [];
  const appState = AppState as { currentState: AppStateStatus };
  const initialState = appState.currentState;

  beforeEach(() => {
    appStateListeners = [];
    appState.currentState = 'active';
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
      appStateListeners.push(listener);
      return {
        remove: () => {
          appStateListeners = appStateListeners.filter((l) => l !== listener);
        },
      } as ReturnType<typeof AppState.addEventListener>;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    appState.currentState = initialState;
    fileSystem.mockFiles.existing.clear();
  });

  async function moveAppTo(state: AppStateStatus) {
    appState.currentState = state;
    await act(async () => appStateListeners.forEach((listener) => listener(state)));
  }

  it('stops the take when the app goes to the background and saves it on return', async () => {
    await renderRecorder();
    await startRecording();
    const recorder = latestRecorder();
    const stopSpy = jest.spyOn(
      recorder as unknown as { stopRecording: () => Promise<void> },
      'stopRecording',
    );

    await moveAppTo('background');
    expect(stopSpy).toHaveBeenCalledTimes(1);
    // The session stays up until the file is finalized.
    expect(cameraProps().isActive).toBe(true);

    await act(() => recorder.finishNow());
    // Nothing is written to the gallery while the app is in the background.
    expect(mediaLibrary.mockGallery.albums.get('Prompter')).toBeUndefined();
    expect(storage.getString('recorder.pendingRecording.v1')).toContain(recorder.filePath);

    await moveAppTo('active');
    expect(
      await screen.findByText('Recording was interrupted — video saved to the "Prompter" album'),
    ).toBeTruthy();
    expect(mediaLibrary.mockGallery.albums.get('Prompter')).toEqual([
      `file://${recorder.filePath}`,
    ]);
    expect(storage.getString('recorder.pendingRecording.v1')).toBeUndefined();
  });

  it('keeps recording through iOS inactive (Control Center, call banner)', async () => {
    await renderRecorder();
    await startRecording();
    const stopSpy = jest.spyOn(
      latestRecorder() as unknown as { stopRecording: () => Promise<void> },
      'stopRecording',
    );

    await moveAppTo('inactive');
    expect(stopSpy).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Stop recording' })).toBeTruthy();
  });

  it('cancels a countdown when the app goes to the background', async () => {
    await renderRecorder();
    await pressButton('Start recording');
    await moveAppTo('background');
    await act(() => jest.advanceTimersByTime(4000));

    expect(visionCamera.mockRecorders).toHaveLength(0);
  });

  it('rescues the file when a call interrupts the camera and the recorder errors', async () => {
    await renderRecorder();
    await startRecording();
    const recorder = latestRecorder();
    fileSystem.mockFiles.existing.add(`file://${recorder.filePath}`);

    await act(async () =>
      cameraProps().onInterruptionStarted('audio-device-in-use-by-another-client'),
    );
    // iOS ends an interrupted movie with an error although the file is usable.
    await act(() => recorder.failNow('Session was interrupted'));

    expect(
      await screen.findByText('Recording was interrupted — video saved to the "Prompter" album'),
    ).toBeTruthy();
    expect(screen.queryByText(/Recording failed/)).toBeNull();
  });

  it('still reports a failure when nothing was written', async () => {
    await renderRecorder();
    await startRecording();
    await act(() => latestRecorder().failNow('Camera is in use'));

    expect(screen.getByText('Recording failed: Camera is in use')).toBeTruthy();
  });

  it('saves a take left over from a previous visit', async () => {
    savePendingRecording({ path: '/tmp/left-over.mp4', durationSeconds: 9 });
    fileSystem.mockFiles.existing.add('file:///tmp/left-over.mp4');

    await renderRecorder();
    await act(() => jest.advanceTimersByTime(10));

    expect(
      await screen.findByText('Recording was interrupted — video saved to the "Prompter" album'),
    ).toBeTruthy();
    expect(mediaLibrary.mockGallery.albums.get('Prompter')).toEqual(['file:///tmp/left-over.mp4']);
  });

  it('forgets a left-over take whose file is gone', async () => {
    savePendingRecording({ path: '/tmp/gone.mp4', durationSeconds: 9 });
    await renderRecorder();

    expect(storage.getString('recorder.pendingRecording.v1')).toBeUndefined();
  });
});

describe('storage and heat', () => {
  const MB = 1024 * 1024;
  const plentyOfSpace = fileSystem.mockDisk.availableBytes;

  afterEach(() => {
    fileSystem.mockDisk.availableBytes = plentyOfSpace;
    mockThermal.set('nominal');
    jest.restoreAllMocks();
  });

  type AlertButton = { text: string; onPress?: () => void };
  const alertButtons = (spy: jest.SpyInstance) => spy.mock.calls[0][2] as AlertButton[];

  it('limits each take to the free space without asking when there is plenty', async () => {
    const alert = jest.spyOn(Alert, 'alert');
    await renderRecorder();
    await startRecording();

    expect(alert).not.toHaveBeenCalled();
    expect(latestRecorder().settings.maxFileSize).toBeGreaterThan(1000 * MB);
  });

  it('warns about low storage and records only when asked to', async () => {
    // About 5 minutes of 1080p after the reserve and the gallery copy.
    fileSystem.mockDisk.availableBytes = 300 * MB + 2 * 5 * 150 * MB;
    const alert = jest.spyOn(Alert, 'alert');
    await renderRecorder();

    await pressButton('Start recording');
    expect(alert).toHaveBeenCalledWith(
      'Before you record',
      'Storage is running low: about 5 min of 1080p video fits.',
      expect.any(Array),
    );
    expect(screen.queryByText('3')).toBeNull();

    // Cancel: nothing happens.
    alertButtons(alert)[0].onPress?.();
    await act(() => jest.advanceTimersByTime(4000));
    expect(visionCamera.mockRecorders).toHaveLength(0);

    await pressButton('Start recording');
    await act(async () => alertButtons(alert).find((b) => b.text === 'Record anyway')!.onPress!());
    await act(() => jest.advanceTimersByTime(3200));

    expect(visionCamera.mockRecorders).toHaveLength(1);
    expect(latestRecorder().settings.maxFileSize).toBe(5 * 150 * MB);
  });

  it('says why a take stopped when storage ran out', async () => {
    await renderRecorder();
    await startRecording();
    await act(() => latestRecorder().finishNow('max-file-size-reached'));

    expect(
      await screen.findByText(
        'Recording stopped: storage is almost full — video saved to the "Prompter" album',
      ),
    ).toBeTruthy();
  });

  it('shows heat notices as the phone warms up', async () => {
    await renderRecorder();
    expect(screen.queryByText(/Phone is/)).toBeNull();

    await act(async () => mockThermal.set('serious'));
    expect(screen.getByText('Phone is getting warm — long takes may drop frames')).toBeTruthy();

    await act(async () => mockThermal.set('critical'));
    expect(screen.getByText('Phone is very hot — the camera may stop soon')).toBeTruthy();

    await act(async () => mockThermal.set('fair'));
    expect(screen.queryByText(/Phone is/)).toBeNull();
  });

  it('asks before recording on a very hot phone', async () => {
    mockThermal.set('critical');
    const alert = jest.spyOn(Alert, 'alert');
    await renderRecorder();

    await pressButton('Start recording');
    expect(alert.mock.calls[0][1]).toMatch(/very hot/);
  });
});

describe('keyboard and remote', () => {
  async function layoutScript() {
    const scroller = screen.getByTestId('prompter-text').parent!;
    await fireEvent(scroller, 'layout', { nativeEvent: { layout: { height: 5000 } } });
  }

  async function renderFrames() {
    await act(() => reanimated.mockRunFrames(2, 16));
    const recorder = latestRecorder();
    if (recorder) recorder.recordedDuration += 1;
    await act(() => jest.advanceTimersByTime(300));
  }

  it('starts and stops recording with the record key', async () => {
    await renderRecorder();

    await pressKey('toggleRecording');
    expect(screen.getByText('3')).toBeTruthy();
    await act(() => jest.advanceTimersByTime(3200));
    expect(visionCamera.mockRecorders).toHaveLength(1);

    const stopSpy = jest.spyOn(
      latestRecorder() as unknown as { stopRecording: () => Promise<void> },
      'stopRecording',
    );
    await pressKey('toggleRecording');
    expect(stopSpy).toHaveBeenCalledTimes(1);
  });

  it('cancels the countdown with the record key', async () => {
    await renderRecorder();
    await pressKey('toggleRecording');
    await pressKey('toggleRecording');
    await act(() => jest.advanceTimersByTime(4000));

    expect(visionCamera.mockRecorders).toHaveLength(0);
  });

  it('pauses and resumes the text while recording', async () => {
    await renderRecorder();
    await pressKey('togglePause');
    // Not recording yet: nothing to pause.
    expect(screen.queryByText('Paused · tap the text to continue')).toBeNull();

    await startRecording();
    await pressKey('togglePause');
    expect(screen.getByText('Paused · tap the text to continue')).toBeTruthy();
    await pressKey('togglePause');
    expect(screen.queryByText('Paused · tap the text to continue')).toBeNull();
  });

  it('changes speed within its range', async () => {
    await renderRecorder();
    expect(screen.getByText('Speed 4')).toBeTruthy();

    await pressKey('speedUp');
    await pressKey('speedUp');
    expect(screen.getByText('Speed 6')).toBeTruthy();
    await pressKey('speedDown');
    expect(screen.getByText('Speed 5')).toBeTruthy();

    for (let i = 0; i < 12; i += 1) await pressKey('speedUp');
    expect(screen.getByText('Speed 10')).toBeTruthy();
  });

  it('jumps the text forward and back, even while paused', async () => {
    await renderRecorder();
    await layoutScript();
    await startRecording();
    // Paused: only the jumps move the text. (Recording keeps the elapsed-time
    // poll re-rendering, which the mocked animated style needs.)
    await pressKey('togglePause');
    await renderFrames();
    expect(prompterOffset()).toBe(0);

    await pressKey('jumpForward');
    await renderFrames();
    await pressKey('jumpForward');
    await renderFrames();
    const twoJumps = prompterOffset();
    expect(twoJumps).toBeGreaterThan(0);

    await pressKey('jumpBack');
    await renderFrames();
    expect(prompterOffset()).toBeCloseTo(twoJumps / 2);

    await pressKey('jumpBack');
    await pressKey('jumpBack');
    await renderFrames();
    expect(prompterOffset()).toBe(0);
  });
});

describe('text box layout', () => {
  const boxStyle = () =>
    StyleSheet.flatten(screen.getByRole('button', { name: 'Script' }).props.style) as {
      top: number;
      left: number;
      width: number;
      height: number;
    };

  it('lets the box be moved and resized only before a take', async () => {
    await renderRecorder();
    expect(screen.getByTestId('prompter-box-move')).toBeTruthy();
    expect(screen.getByTestId('prompter-box-resize')).toBeTruthy();

    await startRecording();
    expect(screen.queryByTestId('prompter-box-move')).toBeNull();
    expect(screen.queryByTestId('prompter-box-resize')).toBeNull();
  });

  it('has no background, so the camera image stays visible behind the text', async () => {
    await renderRecorder();
    expect(boxStyle()).not.toHaveProperty('backgroundColor');
  });

  it('uses the saved box for this camera side and can reset it', async () => {
    storage.set('prompter.box.top', JSON.stringify({ x: 0.1, y: 0.25, width: 0.5, height: 0.2 }));
    await renderRecorder();
    const { width, height } = Dimensions.get('window');
    expect(boxStyle()).toEqual(
      expect.objectContaining({
        left: 0.1 * width,
        top: 0.25 * height,
        width: 0.5 * width,
        height: 0.2 * height,
      }),
    );

    await pressButton('Reset text box position and size');
    expect(boxStyle().width).not.toBe(0.5 * width);
    expect(storage.getString('prompter.box.top')).toBeUndefined();
    expect(screen.queryByRole('button', { name: 'Reset text box position and size' })).toBeNull();
  });
});

describe('landscape layout', () => {
  const portraitWindow = Dimensions.get('window');
  const LANDSCAPE = { width: 874, height: 402 };
  type Rect = { left: number; right: number };

  beforeEach(() => {
    Dimensions.set({ window: { ...portraitWindow, ...LANDSCAPE } });
  });
  afterEach(() => {
    setMockOrientation(Orientation.PORTRAIT_UP);
    Dimensions.set({ window: portraitWindow });
  });

  const styleOf = (element: { props: { style?: unknown } }) =>
    StyleSheet.flatten(element.props.style as object) as Record<string, number>;

  /** Horizontal extent of an absolutely placed element. */
  function extent(style: Record<string, number>): Rect {
    const left = style.left ?? LANDSCAPE.width - style.right - style.width;
    const right = style.width === undefined ? LANDSCAPE.width - style.right : left + style.width;
    return { left, right };
  }

  it.each([
    ['left', Orientation.LANDSCAPE_RIGHT],
    ['right', Orientation.LANDSCAPE_LEFT],
  ])('keeps text, sliders and buttons apart with the camera on the %s', async (side, value) => {
    setMockOrientation(value);
    await renderRecorder();

    // Tucked away until asked for.
    expect(screen.queryByText('Speed 4')).toBeNull();
    await pressButton('Show speed and text size');
    expect(screen.getByText('Speed 4')).toBeTruthy();

    const text = extent(styleOf(screen.getByRole('button', { name: 'Script' })));
    const column = extent(styleOf(screen.getByTestId('recorder-column')));
    const rail = extent(styleOf(screen.getByTestId('recorder-rail')));
    const order = side === 'left' ? [text, column, rail] : [rail, column, text];
    expect(order[0].right).toBeLessThan(order[1].left + 1);
    expect(order[1].right).toBeLessThan(order[2].left + 1);

    await pressButton('Hide speed and text size');
    expect(screen.queryByText('Speed 4')).toBeNull();
  });
});

describe('hold to speed up', () => {
  it('shows the 2× badge only while the screen is held during a take', async () => {
    await renderRecorder();
    expect(screen.queryByTestId('boost-area')).toBeNull();
    await startRecording();
    await act(() => jest.advanceTimersByTime(2000));

    await fireEvent(screen.getByTestId('boost-area'), 'longPress');
    expect(screen.getByText('2× speed')).toBeTruthy();
    await fireEvent(screen.getByTestId('boost-area'), 'pressOut');
    expect(screen.queryByText('2× speed')).toBeNull();

    await fireEvent(screen.getByRole('button', { name: 'Script' }), 'longPress');
    expect(screen.getByText('2× speed')).toBeTruthy();
  });
});
