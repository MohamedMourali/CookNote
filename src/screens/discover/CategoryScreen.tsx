import React, { useCallback, useEffect, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppLayout } from '../../components/templates/AppLayout';
import { RecipeList } from '../../components/organisms/RecipeList';
import { ErrorState } from '../../components/molecules/ErrorState';
import { useFavoritesStore } from '../../store/useFavoritesStore';
import { useTheme } from '../../theme/ThemeContext';
import { recipeRepository } from '../../repositories/recipeRepository';
import type { AsyncStatus, Recipe } from '../../types';
import { formatCategory } from '../../utils/formatters';
import type { RootStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Category'>;

export function CategoryScreen({ route, navigation }: Props) {
  const { palette } = useTheme();
  const favorites = useFavoritesStore(state => state.ids);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [status, setStatus] = useState<AsyncStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const result = await recipeRepository.getByCategory(route.params.category);
      setRecipes(result);
      setStatus('success');
    } catch (loadError) {
      setStatus('error');
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Cette catégorie ne peut pas être chargée.',
      );
    }
  }, [route.params.category]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppLayout
      title={formatCategory(route.params.category)}
      subtitle={`${recipes.length} recettes à explorer`}
      onBackPress={() => navigation.goBack()}
      scroll={false}
      contentStyle={{ flex: 1, paddingHorizontal: 0, paddingBottom: 0 }}
    >
      {status === 'error' && recipes.length === 0 ? (
        <ErrorState message={error ?? 'Une erreur est survenue.'} onRetry={load} />
      ) : (
        <RecipeList
          recipes={recipes}
          loading={status === 'loading'}
          onRecipePress={recipe =>
            navigation.navigate('RecipeDetail', { recipeId: recipe.id })
          }
          isFavorite={recipeId => favorites.includes(recipeId)}
        />
      )}
    </AppLayout>
  );
}
