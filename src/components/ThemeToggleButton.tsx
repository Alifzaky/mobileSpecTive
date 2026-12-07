import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeContext';
import { Icon } from './Icon';

interface ThemeToggleButtonProps {
  hapticsEnabled?: boolean;
}

export function ThemeToggleButton({
  hapticsEnabled = true,
}: ThemeToggleButtonProps) {
  const { resolvedTheme, colors, toggleLightDark } = useTheme();

  const handlePress = () => {
    if (hapticsEnabled) {
      Haptics.selectionAsync().catch(() => {});
    }
    toggleLightDark();
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={
        resolvedTheme === 'dark' ? 'Ubah ke tema terang' : 'Ubah ke tema gelap'
      }
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.78 : 1,
        },
      ]}
    >
      <Icon
        name={resolvedTheme === 'dark' ? 'sun' : 'moon'}
        size={19}
        color={resolvedTheme === 'dark' ? colors.amber : colors.accent}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 42,
    height: 42,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
