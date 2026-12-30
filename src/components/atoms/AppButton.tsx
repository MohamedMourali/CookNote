import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { AppText } from './AppText';

type AppButtonProps = Omit<PressableProps, 'children'> & {
  label: string;
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger';
  loading?: boolean;
  compact?: boolean;
};

export function AppButton({
  label,
  variant = 'primary',
  loading = false,
  compact = false,
  disabled,
  style,
  ...props
}: AppButtonProps) {
  const { palette } = useTheme();
  const isDisabled = disabled || loading;
  const foreground =
    variant === 'primary' || variant === 'danger'
      ? '#FFFFFF'
      : palette.primary;
  const background =
    variant === 'primary'
      ? palette.primary
      : variant === 'danger'
        ? palette.danger
        : variant === 'secondary'
          ? palette.surfaceMuted
          : 'transparent';

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(isDisabled), busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => {
        const customStyle =
          typeof style === 'function' ? style({ pressed }) : style;
        return [
          styles.button,
          compact ? styles.compact : undefined,
          { backgroundColor: pressed ? palette.primaryPressed : background },
          variant === 'quiet' ? styles.quiet : undefined,
          { opacity: isDisabled ? 0.55 : 1 },
          customStyle,
        ];
      }}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <View>
          <AppText
            weight="700"
            style={[
              styles.label,
              compact ? styles.compactLabel : undefined,
              { color: foreground },
            ]}
          >
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: {
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  quiet: {
    borderWidth: 1,
  },
  label: {
    textAlign: 'center',
  },
  compactLabel: {
    fontSize: 13,
  },
});
