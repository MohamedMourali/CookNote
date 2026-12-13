import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { AppText } from '../atoms/AppText';

type RatingStarsProps = {
  value: number;
  onChange?: (value: 1 | 2 | 3 | 4 | 5) => void;
};

const starValues = [1, 2, 3, 4, 5] as const;

export function RatingStars({ value, onChange }: RatingStarsProps) {
  const { palette } = useTheme();

  return (
    <View style={styles.row}>
      {starValues.map(star => {
        const content = (
          <AppText
            key={star}
            style={[
              styles.star,
              { color: star <= value ? palette.primary : palette.border },
            ]}
          >
            ★
          </AppText>
        );

        return onChange ? (
          <Pressable
            key={star}
            accessibilityRole="button"
            accessibilityLabel={`Noter ${star} sur 5`}
            onPress={() => onChange(star)}
          >
            {content}
          </Pressable>
        ) : (
          content
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  star: {
    fontSize: 24,
  },
});
