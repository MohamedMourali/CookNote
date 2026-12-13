import React from 'react';
import {
  Text,
  StyleSheet,
  type TextProps,
  type TextStyle,
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

type AppTextProps = TextProps & {
  variant?: 'body' | 'title' | 'heading' | 'caption';
  muted?: boolean;
  weight?: TextStyle['fontWeight'];
};

export function AppText({
  variant = 'body',
  muted = false,
  weight,
  style,
  ...props
}: AppTextProps) {
  const { palette } = useTheme();

  return (
    <Text
      {...props}
      style={[
        styles.base,
        styles[variant],
        { color: muted ? palette.textSecondary : palette.text },
        weight ? { fontWeight: weight } : undefined,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: 'sans-serif',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
  },
  title: {
    fontSize: 19,
    lineHeight: 26,
    fontWeight: '700',
  },
  heading: {
    fontSize: 27,
    lineHeight: 34,
    fontWeight: '800',
  },
  caption: {
    fontSize: 12,
    lineHeight: 17,
  },
});
