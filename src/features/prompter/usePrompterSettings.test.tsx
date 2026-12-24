import { act, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { loadPrompterSettings } from '@/storage/prompterSettings';
import { storage } from '@/storage/storage';

import { SPEED_RANGE } from './scroll';
import { prompterSettingsStore, usePrompterSettings } from './usePrompterSettings';

function Probe({ name }: { name: string }) {
  const { speed, fontSize } = usePrompterSettings();
  return <Text>{`${name} ${speed} ${fontSize}`}</Text>;
}

beforeEach(() => {
  storage.clearAll();
  prompterSettingsStore.resetForTests();
});

describe('usePrompterSettings', () => {
  it('shares one value between screens and saves it', async () => {
    await render(
      <>
        <Probe name="recorder" />
        <Probe name="settings" />
      </>,
    );
    const { fontSize } = prompterSettingsStore.get();

    await act(() => prompterSettingsStore.setSpeed(7));

    expect(screen.getByText(`recorder 7 ${fontSize}`)).toBeTruthy();
    expect(screen.getByText(`settings 7 ${fontSize}`)).toBeTruthy();
    expect(loadPrompterSettings().speed).toBe(7);
  });

  it('steps the speed from the latest value and stays in range', () => {
    prompterSettingsStore.setSpeed(SPEED_RANGE.max - 1);
    prompterSettingsStore.stepSpeed(1);
    prompterSettingsStore.stepSpeed(1);
    expect(prompterSettingsStore.get().speed).toBe(SPEED_RANGE.max);

    prompterSettingsStore.stepSpeed(-100);
    expect(prompterSettingsStore.get().speed).toBe(SPEED_RANGE.min);
  });

  it('does not notify when nothing changes', () => {
    const before = prompterSettingsStore.get();
    prompterSettingsStore.setSpeed(before.speed);
    expect(prompterSettingsStore.get()).toBe(before);
  });
});
