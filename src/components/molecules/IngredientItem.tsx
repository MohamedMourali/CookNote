import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Ingredient } from '../../types';
import { useTheme } from '../../theme/ThemeContext';
import { formatQuantity } from '../../utils/formatters';
import { AppText } from '../atoms/AppText';

type IngredientItemProps = {
  ingredient: Ingredient;
  checked?: boolean;
  onToggle?: () => void;
};

export function IngredientItem({
  ingredient,
  checked = false,
  onToggle,
}: IngredientItemProps) {
  const { palette } = useTheme();
  const content = (
    <>
      <View
        style={[
          styles.check,
          {
            borderColor: checked ? palette.primary : palette.border,
            backgroundColor: checked ? palette.primary : 'transparent',
          },
        ]}
      >
        {checked ? <AppText style={styles.checkmark}>✓</AppText> : null}
      </View>
      <AppText
        style={[
          styles.label,
          checked ? { color: palette.textSecondary } : undefined,
        ]}
      >
        {formatQuantity(ingredient)}
      </AppText>
    </>
  );

  return onToggle ? (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={styles.row}
    >
      {content}
    </Pressable>
  ) : (
    <View style={styles.row}>{content}</View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    gap: 12,
  },
  check: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '800',
  },
  label: {
    flex: 1,
  },
});
