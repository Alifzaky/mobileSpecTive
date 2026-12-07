import { Platform, type ViewStyle } from 'react-native';
import type { ResolvedTheme } from '../types/lapify';

export interface ThemeColors {
  mode: ResolvedTheme;
  statusBarStyle: 'light' | 'dark';

  bg: string;
  bgOuter: string;
  bgGlow: string;
  surface: string;
  surfaceMuted: string;
  surfaceElevated: string;
  surfaceInput: string;
  surfaceNav: string;
  backdrop: string;

  border: string;
  borderSoft: string;
  borderDashed: string;
  borderAccent: string;
  borderEmerald: string;
  borderAmber: string;

  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textEyebrow: string;
  textInverse: string;

  accent: string;
  accentSoftBg: string;
  accentNavBg: string;
  accentButtonBg: string;
  accentButtonText: string;

  emerald: string;
  emeraldText: string;
  emeraldSoftBg: string;
  emeraldRing: string;

  amber: string;
  amberText: string;
  amberSoftBg: string;

  danger: string;
  dangerSoftBg: string;

  quizGradient: readonly [string, string, string];
  quizBorder: string;
  quizIconBg: string;
  quizIconColor: string;
  quizTitle: string;
  quizSubtitle: string;
  quizButtonBg: string;
  quizButtonText: string;
  quizDecorOne: string;
  quizDecorTwo: string;

  thumbBlueBg: string;
  thumbPurpleBg: string;
  thumbEmeraldBg: string;
  thumbAmberBg: string;
  deviceScreenTop: string;
  deviceScreenBottom: string;
  deviceBorder: string;
  deviceScreenText: string;
  deviceBase: string;
}

export const darkColors: ThemeColors = {
  mode: 'dark',
  statusBarStyle: 'light',

  bg: '#0b1120',
  bgOuter: '#070c17',
  bgGlow: 'rgba(56, 189, 248, 0.11)',
  surface: '#1e293b',
  surfaceMuted: '#111a2b',
  surfaceElevated: '#162033',
  surfaceInput: '#111a2b',
  surfaceNav: 'rgba(15, 23, 42, 0.97)',
  backdrop: 'rgba(2, 6, 23, 0.72)',

  border: '#334155',
  borderSoft: '#273449',
  borderDashed: '#475569',
  borderAccent: 'rgba(56, 189, 248, 0.32)',
  borderEmerald: 'rgba(16, 185, 129, 0.28)',
  borderAmber: 'rgba(245, 158, 11, 0.30)',

  textPrimary: '#f8fafc',
  textSecondary: '#cbd5e1',
  textMuted: '#94a3b8',
  textEyebrow: '#64748b',
  textInverse: '#082f49',

  accent: '#38bdf8',
  accentSoftBg: 'rgba(56, 189, 248, 0.10)',
  accentNavBg: 'rgba(56, 189, 248, 0.12)',
  accentButtonBg: '#38bdf8',
  accentButtonText: '#082f49',

  emerald: '#10b981',
  emeraldText: '#6ee7b7',
  emeraldSoftBg: 'rgba(16, 185, 129, 0.12)',
  emeraldRing: 'rgba(16, 185, 129, 0.16)',

  amber: '#fbbf24',
  amberText: '#fbbf24',
  amberSoftBg: 'rgba(245, 158, 11, 0.12)',

  danger: '#f87171',
  dangerSoftBg: 'rgba(239, 68, 68, 0.12)',

  quizGradient: ['#17233a', '#164e63', '#0e7490'],
  quizBorder: 'rgba(56, 189, 248, 0.24)',
  quizIconBg: 'rgba(255, 255, 255, 0.12)',
  quizIconColor: '#e0f2fe',
  quizTitle: '#f8fafc',
  quizSubtitle: '#bae6fd',
  quizButtonBg: '#f0f9ff',
  quizButtonText: '#0c4a6e',
  quizDecorOne: 'rgba(56, 189, 248, 0.13)',
  quizDecorTwo: 'rgba(255, 255, 255, 0.05)',

  thumbBlueBg: '#151f31',
  thumbPurpleBg: '#191d36',
  thumbEmeraldBg: '#12262b',
  thumbAmberBg: '#24201b',
  deviceScreenTop: '#334155',
  deviceScreenBottom: '#0f172a',
  deviceBorder: '#64748b',
  deviceScreenText: '#cbd5e1',
  deviceBase: '#64748b',
};

export const lightColors: ThemeColors = {
  mode: 'light',
  statusBarStyle: 'dark',

  bg: '#f4f7fb',
  bgOuter: '#eaf0f7',
  bgGlow: 'rgba(14, 165, 233, 0.12)',
  surface: '#ffffff',
  surfaceMuted: '#f1f5f9',
  surfaceElevated: '#e8eff7',
  surfaceInput: '#ffffff',
  surfaceNav: 'rgba(255, 255, 255, 0.97)',
  backdrop: 'rgba(15, 23, 42, 0.42)',

  border: '#dbe4ef',
  borderSoft: '#e2e8f0',
  borderDashed: '#94a3b8',
  borderAccent: 'rgba(2, 132, 199, 0.28)',
  borderEmerald: 'rgba(16, 185, 129, 0.30)',
  borderAmber: 'rgba(217, 119, 6, 0.30)',

  textPrimary: '#0f172a',
  textSecondary: '#334155',
  textMuted: '#475569',
  textEyebrow: '#64748b',
  textInverse: '#ffffff',

  accent: '#0284c7',
  accentSoftBg: 'rgba(14, 165, 233, 0.10)',
  accentNavBg: 'rgba(14, 165, 233, 0.13)',
  accentButtonBg: '#0284c7',
  accentButtonText: '#ffffff',

  emerald: '#10b981',
  emeraldText: '#047857',
  emeraldSoftBg: 'rgba(16, 185, 129, 0.11)',
  emeraldRing: 'rgba(16, 185, 129, 0.18)',

  amber: '#d97706',
  amberText: '#b45309',
  amberSoftBg: 'rgba(245, 158, 11, 0.13)',

  danger: '#dc2626',
  dangerSoftBg: 'rgba(220, 38, 38, 0.10)',

  quizGradient: ['#0369a1', '#0284c7', '#0891b2'],
  quizBorder: 'rgba(2, 132, 199, 0.25)',
  quizIconBg: 'rgba(255, 255, 255, 0.18)',
  quizIconColor: '#ffffff',
  quizTitle: '#ffffff',
  quizSubtitle: '#e0f2fe',
  quizButtonBg: '#ffffff',
  quizButtonText: '#0369a1',
  quizDecorOne: 'rgba(255, 255, 255, 0.14)',
  quizDecorTwo: 'rgba(255, 255, 255, 0.08)',

  thumbBlueBg: '#e6effa',
  thumbPurpleBg: '#ece9fb',
  thumbEmeraldBg: '#e2f5ef',
  thumbAmberBg: '#fbf1e2',
  deviceScreenTop: '#334155',
  deviceScreenBottom: '#0f172a',
  deviceBorder: '#94a3b8',
  deviceScreenText: '#e2e8f0',
  deviceBase: '#94a3b8',
};

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
} as const;

export interface ThemeShadows {
  card: ViewStyle;
  accent: ViewStyle;
  soft: ViewStyle;
}

function createShadow(
  color: string,
  opacity: number,
  offsetY: number,
  radius: number,
  elevation: number,
): ViewStyle {
  return Platform.select({
    ios: {
      shadowColor: color,
      shadowOpacity: opacity,
      shadowOffset: { width: 0, height: offsetY },
      shadowRadius: radius,
    },
    android: {
      elevation,
      shadowColor: color,
    },
    default: {
      shadowColor: color,
      shadowOpacity: opacity,
      shadowOffset: { width: 0, height: offsetY },
      shadowRadius: radius,
    },
  }) as ViewStyle;
}

export function createThemeShadows(mode: ResolvedTheme): ThemeShadows {
  if (mode === 'dark') {
    return {
      card: createShadow('#020617', 0.32, 6, 14, 4),
      accent: createShadow('#38bdf8', 0.22, 6, 14, 4),
      soft: createShadow('#020617', 0.22, 4, 10, 2),
    };
  }
  return {
    card: createShadow('#0f172a', 0.07, 6, 14, 3),
    accent: createShadow('#0284c7', 0.18, 6, 14, 4),
    soft: createShadow('#0f172a', 0.05, 3, 8, 2),
  };
}
