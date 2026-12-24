import { useSyncExternalStore } from 'react';

import { clamp } from '@/lib/clamp';

import {
  loadPrompterSettings,
  savePrompterSettings,
  type PrompterSettings,
} from '@/storage/prompterSettings';

import { SPEED_RANGE } from './scroll';

/**
 * Speed and text size, shared by every screen and remembered across launches
 * (MMKV). A change in the recorder shows up at once in Settings and in the
 * reading-time estimates of the script list and editor, which stay mounted.
 */
let settings: PrompterSettings | undefined;
const listeners = new Set<() => void>();

function current(): PrompterSettings {
  settings ??= loadPrompterSettings();
  return settings;
}

function update(change: Partial<PrompterSettings>) {
  const next = { ...current(), ...change };
  if (next.speed === current().speed && next.fontSize === current().fontSize) return;
  settings = next;
  savePrompterSettings(change);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const prompterSettingsStore = {
  get: current,
  setSpeed: (speed: number) => update({ speed }),
  setFontSize: (fontSize: number) => update({ fontSize }),
  /**
   * Speed up/down by `steps` from the latest value (not the value of the last
   * render), so several key presses in one frame all count.
   */
  stepSpeed: (steps: number) =>
    update({
      speed: clamp(current().speed + steps * SPEED_RANGE.step, SPEED_RANGE.min, SPEED_RANGE.max),
    }),
  /** Test helper: forget the cache so the next read comes from storage. */
  resetForTests() {
    settings = undefined;
    listeners.clear();
  },
};

/** Speed and text size; re-renders whenever any screen changes them. */
export function usePrompterSettings() {
  const value = useSyncExternalStore(subscribe, current);
  return {
    ...value,
    setSpeed: prompterSettingsStore.setSpeed,
    setFontSize: prompterSettingsStore.setFontSize,
    stepSpeed: prompterSettingsStore.stepSpeed,
  };
}
