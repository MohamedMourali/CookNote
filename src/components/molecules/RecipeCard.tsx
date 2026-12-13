import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Recipe } from '../../types';
import { useTheme } from '../../theme/ThemeContext';
import { AppText } from '../atoms/AppText';
import { Badge } from '../atoms/Badge';
import { RecipeArtwork } from './RecipeArtwork';

type RecipeCardProps = {
  recipe: Recipe;
  onPress: () => void;
  favorite?: boolean;
};

export function RecipeCard({
  recipe,
  onPress,
  favorite = false,
}: RecipeCardProps) {
  const { palette } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ouvrir la recette ${recipe.title}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          opacity: pressed ? 0.88 : 1,
        },
      ]}
    >
      <View style={styles.artContainer}>
        <RecipeArtwork image={recipe.image} style={styles.artwork} />
        {favorite ? (
          <View style={[styles.favorite, { backgroundColor: palette.surface }]}>
            <AppText style={{ color: palette.primary }}>♥</AppText>
          </View>
        ) : null}
      </View>
      <View style={styles.content}>
        <Badge label={`${recipe.durationMin} min`} />
        <AppText weight="700" numberOfLines={2} style={styles.title}>
          {recipe.title}
        </AppText>
        <AppText variant="caption" muted numberOfLines={1}>
          {recipe.ingredients.map(item => item.name).slice(0, 3).join(' · ')}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 14,
  },
  artContainer: {
    height: 118,
  },
  artwork: {
    height: 118,
  },
  favorite: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 12,
    gap: 7,
  },
  title: {
    minHeight: 40,
  },
});
