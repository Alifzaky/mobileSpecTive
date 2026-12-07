import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/tokens';
import type { AccentVariant } from '../types/lapify';

interface LaptopThumbProps {
  brand: string;
  variant: AccentVariant;
}

export function LaptopThumb({ brand, variant }: LaptopThumbProps) {
  const { colors } = useTheme();

  const containerBg =
    variant === 'purple'
      ? colors.thumbPurpleBg
      : variant === 'emerald'
        ? colors.thumbEmeraldBg
        : variant === 'amber'
          ? colors.thumbAmberBg
          : colors.thumbBlueBg;

  const glowColor =
    variant === 'purple'
      ? 'rgba(129, 140, 248, 0.20)'
      : variant === 'emerald'
        ? 'rgba(16, 185, 129, 0.20)'
        : variant === 'amber'
          ? 'rgba(245, 158, 11, 0.20)'
          : 'rgba(56, 189, 248, 0.20)';

  const screenGradient: readonly [string, string] =
    variant === 'purple'
      ? ['#373b58', '#111827']
      : variant === 'emerald'
        ? ['#1e3a3a', '#0f172a']
        : variant === 'amber'
          ? ['#3f3222', '#111827']
          : [colors.deviceScreenTop, colors.deviceScreenBottom];

  return (
    <View style={[styles.container, { backgroundColor: containerBg }]}>
      <View style={[styles.glow, { backgroundColor: glowColor }]} />
      <View style={styles.device}>
        <LinearGradient
          colors={screenGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.screen, { borderColor: colors.deviceBorder }]}
        >
          <Text style={[styles.brandText, { color: colors.deviceScreenText }]}>
            {brand}
          </Text>
        </LinearGradient>
        <View style={[styles.base, { backgroundColor: colors.deviceBase }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 106,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  glow: {
    position: 'absolute',
    width: 82,
    height: 82,
    borderRadius: 41,
  },
  device: {
    width: 78,
    alignItems: 'center',
    transform: [{ rotate: '-3deg' }],
  },
  screen: {
    width: 76,
    height: 49,
    borderWidth: 2.5,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    borderBottomLeftRadius: 1,
    borderBottomRightRadius: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontFamily: fonts.bold,
    fontSize: 8,
    letterSpacing: 1.4,
  },
  base: {
    width: 88,
    height: 5,
    borderTopLeftRadius: 1,
    borderTopRightRadius: 1,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },
});
