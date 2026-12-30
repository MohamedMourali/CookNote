import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/atoms/AppButton';
import { AppText } from '../../components/atoms/AppText';
import { Header } from '../../components/organisms/Header';
import { RecipeList } from '../../components/organisms/RecipeList';
import { AppLayout } from '../../components/templates/AppLayout';
import { useAuthStore } from '../../store/useAuthStore';
import { useFavoritesStore } from '../../store/useFavoritesStore';
import { useRecipesStore } from '../../store/useRecipesStore';
import { useTheme } from '../../theme/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import type { Recipe } from '../../types';

type Segment = 'favorites' | 'created';

export function MyRecipesScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { palette } = useTheme();
  const userId = useAuthStore(state => state.user?.id);
  const recipes = useRecipesStore(state => state.recipes);
  const personalRecipes = useRecipesStore(state => state.personalRecipes);
  const favoriteIds = useFavoritesStore(state => state.ids);
  const [segment, setSegment] = useState<Segment>('favorites');

  const visibleRecipes = useMemo(() => {
    if (segment === 'created') {
      return personalRecipes.filter(recipe => recipe.ownerUserId === userId);
    }

    const availableRecipes: Recipe[] = [...recipes, ...personalRecipes];
    return favoriteIds
      .map(id => availableRecipes.find(recipe => recipe.id === id))
      .filter((recipe): recipe is Recipe => recipe !== undefined);
  }, [favoriteIds, personalRecipes, recipes, segment, userId]);

  const header = (
    <View style={styles.headerContent}>
      <Header
        title="Mes recettes"
        subtitle="Tes incontournables et tes créations."
        onProfilePress={() => navigation.navigate('Profile')}
      />
      <View style={styles.actions}>
        <AppButton
          label="＋ Nouvelle recette"
          compact
          onPress={() => navigation.navigate('RecipeForm', {})}
        />
        <AppButton
          label="QR"
          compact
          variant="secondary"
          onPress={() => navigation.navigate('QRScanner')}
        />
      </View>
      <View style={[styles.segments, { backgroundColor: palette.surfaceMuted }]}>
        <SegmentButton
          label="Favoris"
          active={segment === 'favorites'}
          onPress={() => setSegment('favorites')}
        />
        <SegmentButton
          label="Créées par moi"
          active={segment === 'created'}
          onPress={() => setSegment('created')}
        />
      </View>
      <AppText variant="caption" muted>
        {visibleRecipes.length} recette{visibleRecipes.length === 1 ? '' : 's'}
      </AppText>
    </View>
  );

  return (
    <AppLayout
      scroll={false}
      contentStyle={{ flex: 1, paddingHorizontal: 0, paddingBottom: 0 }}
    >
      <RecipeList
        recipes={visibleRecipes}
        onRecipePress={recipe =>
          navigation.navigate('RecipeDetail', { recipeId: recipe.id })
        }
        isFavorite={recipeId => favoriteIds.includes(recipeId)}
        ListHeaderComponent={header}
        emptyTitle={
          segment === 'favorites'
            ? 'Aucun favori pour le moment'
            : 'Ton carnet est prêt'
        }
        emptyMessage={
          segment === 'favorites'
            ? 'Ajoute une recette à tes favoris pour la retrouver ici.'
            : 'Crée ta première recette et garde-la précieusement.'
        }
      />
    </AppLayout>
  );
}

function SegmentButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const { palette } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[
        styles.segment,
        { backgroundColor: active ? palette.surface : 'transparent' },
      ]}
    >
      <AppText
        variant="caption"
        weight="700"
        style={{ color: active ? palette.primary : palette.textSecondary }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerContent: {
    gap: 14,
    paddingTop: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  segments: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 16,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: 12,
  },
});
