import React, { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import type { ResolvedTheme, ThemePreference } from '../types/lapify';
import {
  createThemeShadows,
  darkColors,
  lightColors,
  type ThemeColors,
  type ThemeShadows,
} from './tokens';

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  colors: ThemeColors;
  shadows: ThemeShadows;
  setPreference: (next: ThemePreference) => void;
  toggleLightDark: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  preference: ThemePreference;
  onChangePreference: (next: ThemePreference) => void;
  children: ReactNode;
}

export function ThemeProvider({
  preference,
  onChangePreference,
  children,
}: ThemeProviderProps) {
  const systemScheme = useColorScheme();

  const value = useMemo<ThemeContextValue>(() => {
    const resolvedTheme: ResolvedTheme =
      preference === 'system'
        ? systemScheme === 'light'
          ? 'light'
          : 'dark'
        : preference;

    const colors = resolvedTheme === 'light' ? lightColors : darkColors;
    const shadows = createThemeShadows(resolvedTheme);

    const toggleLightDark = () => {
      onChangePreference(resolvedTheme === 'dark' ? 'light' : 'dark');
    };

    return {
      preference,
      resolvedTheme,
      colors,
      shadows,
      setPreference: onChangePreference,
      toggleLightDark,
    };
  }, [preference, systemScheme, onChangePreference]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme harus digunakan di dalam ThemeProvider');
  }
  return ctx;
}
