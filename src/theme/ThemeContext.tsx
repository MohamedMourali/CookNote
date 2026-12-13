import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { useColorScheme } from 'react-native';
import type { Palette } from './colors';
import { darkPalette, lightPalette } from './colors';
import { mmkv } from '../store/storage';
import type { ThemeMode } from '../types';

type ThemeContextValue = {
  mode: ThemeMode;
  isDark: boolean;
  palette: Palette;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getStoredMode(): ThemeMode {
  const storedMode = mmkv.getString('cooknote.theme');
  return storedMode === 'light' || storedMode === 'dark' ? storedMode : 'system';
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [mode, updateMode] = useState<ThemeMode>(getStoredMode);
  const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';

  const setMode = useCallback((nextMode: ThemeMode) => {
    updateMode(nextMode);
    mmkv.set('cooknote.theme', nextMode);
  }, []);

  const value = useMemo(
    () => ({
      mode,
      isDark,
      palette: isDark ? darkPalette : lightPalette,
      setMode,
    }),
    [isDark, mode, setMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error('useTheme doit être utilisé dans un ThemeProvider.');
  }
  return value;
}
