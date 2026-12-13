import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { AppText } from './AppText';

export function Badge({ label }: { label: string }) {
  const { palette } = useTheme();

  return (
    <View style={[styles.badge, { backgroundColor: palette.surfaceMuted }]}>
      <AppText variant="caption" weight="700" style={{ color: palette.primary }}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
});
