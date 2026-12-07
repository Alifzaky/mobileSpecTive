import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/tokens';
import type { IconName, NavTab } from '../types/lapify';
import { Icon } from './Icon';

const NAV_ITEMS: { label: NavTab; icon: IconName }[] = [
  { label: 'Eksplorasi', icon: 'compass' },
  { label: 'Laptopku', icon: 'laptop' },
  { label: 'Diagnosa', icon: 'stethoscope' },
  { label: 'Profil', icon: 'profile' },
];

interface BottomNavProps {
  activeNav: NavTab;
  onSelect: (tab: NavTab) => void;
  hapticsEnabled?: boolean;
}

export function BottomNav({
  activeNav,
  onSelect,
  hapticsEnabled = true,
}: BottomNavProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const handlePress = (tab: NavTab) => {
    if (tab !== activeNav && hapticsEnabled) {
      Haptics.selectionAsync().catch(() => {});
    }
    onSelect(tab);
  };

  return (
    <View
      style={[
        styles.container,
        {
          borderTopColor: colors.borderSoft,
          backgroundColor: colors.surfaceNav,
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      <View style={styles.row}>
        {NAV_ITEMS.map((item) => {
          const active = item.label === activeNav;
          return (
            <Pressable
              key={item.label}
              onPress={() => handlePress(item.label)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={styles.tabButton}
            >
              <View
                style={[
                  styles.iconPill,
                  active && { backgroundColor: colors.accentNavBg },
                ]}
              >
                <Icon
                  name={item.icon}
                  size={20}
                  color={active ? colors.accent : colors.textEyebrow}
                  strokeWidth={active ? 2.1 : 1.8}
                />
              </View>
              <Text
                style={[
                  styles.label,
                  {
                    color: active ? colors.accent : colors.textEyebrow,
                    fontFamily: active ? fonts.bold : fonts.semibold,
                  },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingHorizontal: 10,
    paddingTop: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  iconPill: {
    width: 42,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 10.5,
  },
});
