import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

export function HeaderGlow() {
  const { colors } = useTheme();
  return (
    <View pointerEvents="none" style={styles.container}>
      <View
        style={[
          styles.orbLarge,
          { backgroundColor: colors.bgGlow },
        ]}
      />
      <View
        style={[
          styles.orbSmall,
          { backgroundColor: colors.accentSoftBg },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: -70,
    right: -65,
    width: 240,
    height: 240,
    zIndex: 0,
  },
  orbLarge: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    opacity: 0.9,
  },
  orbSmall: {
    position: 'absolute',
    top: 30,
    left: 30,
    width: 140,
    height: 140,
    borderRadius: 70,
  },
});
