import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { typography, type TextSizePreference } from '@/theme/tokens';

const STORAGE_KEY = 'fimh.accessibility.v1';

export interface AccessibilitySettings {
  textSize: TextSizePreference;
  highContrast: boolean;
  reducedMotion: boolean;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  textSize: 'default',
  highContrast: false,
  reducedMotion: false,
};

interface AccessibilityContextValue extends AccessibilitySettings {
  fontScale: number;
  setTextSize: (size: TextSizePreference) => void;
  setHighContrast: (value: boolean) => void;
  setReducedMotion: (value: boolean) => void;
  ready: boolean;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && !cancelled) {
          const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
          setSettings({ ...DEFAULT_SETTINGS, ...parsed });
        }
      } catch {
        // Keep defaults if storage unavailable (e.g. private mode quirks).
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback(async (next: AccessibilitySettings) => {
    setSettings(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Local preference write failed; UI still updates for the session.
    }
  }, []);

  const setTextSize = useCallback(
    (textSize: TextSizePreference) => {
      void persist({ ...settings, textSize });
    },
    [persist, settings],
  );

  const setHighContrast = useCallback(
    (highContrast: boolean) => {
      void persist({ ...settings, highContrast });
    },
    [persist, settings],
  );

  const setReducedMotion = useCallback(
    (reducedMotion: boolean) => {
      void persist({ ...settings, reducedMotion });
    },
    [persist, settings],
  );

  const value = useMemo<AccessibilityContextValue>(
    () => ({
      ...settings,
      fontScale: typography.textScale[settings.textSize],
      setTextSize,
      setHighContrast,
      setReducedMotion,
      ready,
    }),
    [settings, setTextSize, setHighContrast, setReducedMotion, ready],
  );

  return (
    <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return ctx;
}
