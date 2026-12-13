import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { AppText } from '../atoms/AppText';

type HeaderProps = {
  title?: string;
  subtitle?: string;
  onProfilePress?: () => void;
  onBackPress?: () => void;
  rightLabel?: string;
  onRightPress?: () => void;
};

export function Header({
  title = 'CookNote',
  subtitle,
  onProfilePress,
  onBackPress,
  rightLabel,
  onRightPress,
}: HeaderProps) {
  const { palette } = useTheme();

  return (
    <View style={styles.container}>
      {onBackPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retour"
          onPress={onBackPress}
          style={[styles.iconButton, { backgroundColor: palette.surface }]}
        >
          <AppText style={styles.icon}>‹</AppText>
        </Pressable>
      ) : null}
      <View style={styles.titles}>
        <AppText variant="title">{title}</AppText>
        {subtitle ? <AppText variant="caption" muted>{subtitle}</AppText> : null}
      </View>
      {rightLabel && onRightPress ? (
        <Pressable onPress={onRightPress} style={styles.action}>
          <AppText weight="700" style={{ color: palette.primary }}>
            {rightLabel}
          </AppText>
        </Pressable>
      ) : onProfilePress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ouvrir le profil"
          onPress={onProfilePress}
          style={[styles.iconButton, { backgroundColor: palette.surface }]}
        >
          <AppText style={styles.icon}>☺</AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  titles: {
    flex: 1,
    gap: 2,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 26,
    lineHeight: 30,
    fontWeight: '700',
  },
  action: {
    padding: 8,
  },
});
