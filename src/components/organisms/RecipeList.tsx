import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import type { Recipe } from '../../types';
import { RecipeCard } from '../molecules/RecipeCard';
import { EmptyState } from '../molecules/EmptyState';
import { Loader } from '../atoms/Loader';
import { AppText } from '../atoms/AppText';

type RecipeListProps = {
  recipes: Recipe[];
  loading?: boolean;
  emptyTitle?: string;
  emptyMessage?: string;
  onRecipePress: (recipe: Recipe) => void;
  isFavorite?: (recipeId: string) => boolean;
  onRetry?: () => void;
  ListHeaderComponent?: React.ReactElement | null;
};

export function RecipeList({
  recipes,
  loading = false,
  emptyTitle = 'Aucune recette',
  emptyMessage = 'Essaie un autre filtre ou une autre recherche.',
  onRecipePress,
  isFavorite,
  onRetry,
  ListHeaderComponent,
}: RecipeListProps) {
  if (loading && recipes.length === 0) {
    return <Loader label="Les recettes arrivent…" />;
  }

  return (
    <FlatList
      data={recipes}
      numColumns={2}
      keyExtractor={recipe => recipe.id}
      contentContainerStyle={styles.content}
      columnWrapperStyle={styles.row}
      ListHeaderComponent={ListHeaderComponent ?? undefined}
      ListEmptyComponent={
        recipes.length === 0 ? (
          <EmptyState
            title={emptyTitle}
            message={emptyMessage}
            actionLabel={onRetry ? 'Réessayer' : undefined}
            onAction={onRetry}
          />
        ) : undefined
      }
      renderItem={({ item }) => (
        <RecipeCard
          recipe={item}
          favorite={isFavorite?.(item.id)}
          onPress={() => onRecipePress(item)}
        />
      )}
      ListFooterComponent={
        loading ? (
          <View style={styles.footer}>
            <AppText variant="caption" muted>Actualisation…</AppText>
          </View>
        ) : undefined
      }
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    flexGrow: 1,
  },
  row: {
    gap: 12,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 14,
  },
});
