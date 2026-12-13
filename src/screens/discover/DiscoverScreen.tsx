import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/atoms/AppButton';
import { AppText } from '../../components/atoms/AppText';
import { Loader } from '../../components/atoms/Loader';
import { Header } from '../../components/organisms/Header';
import { RecipeList } from '../../components/organisms/RecipeList';
import { SearchBar } from '../../components/molecules/SearchBar';
import { AppLayout } from '../../components/templates/AppLayout';
import { useDebounce } from '../../hooks/useDebounce';
import type { RootStackParamList } from '../../navigation/types';
import type { Category, Difficulty, Recipe } from '../../types';
import { formatCategory, formatDifficulty } from '../../utils/formatters';
import { useAuthStore } from '../../store/useAuthStore';
import { useFavoritesStore } from '../../store/useFavoritesStore';
import { useRecipesStore } from '../../store/useRecipesStore';
import { useTheme } from '../../theme/ThemeContext';

const categories: Category[] = [
  'entree',
  'plat',
  'dessert',
  'boisson',
  'snack',
];
const difficulties: Difficulty[] = ['facile', 'moyen', 'difficile'];

export function DiscoverScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { palette } = useTheme();
  const name = useAuthStore(state => state.user?.name.split(' ')[0] ?? 'toi');
  const recipes = useRecipesStore(state => state.recipes);
  const status = useRecipesStore(state => state.status);
  const error = useRecipesStore(state => state.error);
  const loadRecipes = useRecipesStore(state => state.loadRecipes);
  const favoriteIds = useFavoritesStore(state => state.ids);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [maxDuration, setMaxDuration] = useState<number | null>(null);
  const debouncedQuery = useDebounce(query, 400);

  useEffect(() => {
    if (recipes.length === 0 && status === 'idle') {
      void loadRecipes();
    }
  }, [loadRecipes, recipes.length, status]);

  const filteredRecipes = useMemo(() => {
    const normalizedQuery = debouncedQuery.trim().toLocaleLowerCase('fr-FR');

    return recipes.filter(recipe => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        recipe.title.toLocaleLowerCase('fr-FR').includes(normalizedQuery) ||
        recipe.ingredients.some(ingredient =>
          ingredient.name.toLocaleLowerCase('fr-FR').includes(normalizedQuery),
        );
      const matchesCategory = !category || recipe.category === category;
      const matchesDifficulty =
        !difficulty || recipe.difficulty === difficulty;
      const matchesDuration = !maxDuration || recipe.durationMin <= maxDuration;

      return (
        matchesQuery &&
        matchesCategory &&
        matchesDifficulty &&
        matchesDuration
      );
    });
  }, [category, debouncedQuery, difficulty, maxDuration, recipes]);

  const dailyRecipe =
    recipes.length > 0
      ? recipes[new Date().getDate() % recipes.length]
      : undefined;

  const openRecipe = (recipe: Recipe) =>
    navigation.navigate('RecipeDetail', { recipeId: recipe.id });
  const openProfile = () => navigation.navigate('Profile');

  const listHeader = (
    <View style={styles.listHeader}>
      <Header
        title={`Bonjour ${name} !`}
        subtitle="Qu'est-ce qu'on cuisine aujourd'hui ?"
        onProfilePress={openProfile}
      />
      <SearchBar value={query} onChangeText={setQuery} />

      <View style={styles.sectionHeading}>
        <AppText variant="title">La recette du jour</AppText>
        <AppButton
          label="Scanner"
          compact
          variant="quiet"
          onPress={() => navigation.navigate('QRScanner')}
        />
      </View>
      {dailyRecipe ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => openRecipe(dailyRecipe)}
          style={[
            styles.dailyCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View
            style={[
              styles.dailyArtwork,
              { backgroundColor: palette.surfaceMuted },
            ]}
          >
            <AppText style={styles.dailyEmoji}>{dailyRecipe.image}</AppText>
          </View>
          <View style={styles.dailyCopy}>
            <AppText variant="caption" weight="700" style={{ color: palette.primary }}>
              NOTRE SÉLECTION
            </AppText>
            <AppText variant="title">{dailyRecipe.title}</AppText>
            <AppText variant="caption" muted>
              {dailyRecipe.durationMin} min ·{' '}
              {formatDifficulty(dailyRecipe.difficulty)}
            </AppText>
          </View>
        </Pressable>
      ) : null}

      <AppText variant="title">Explorer par envie</AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        <FilterChip
          label="Tout"
          active={!category}
          onPress={() => setCategory(null)}
        />
        {categories.map(item => (
          <FilterChip
            key={item}
            label={formatCategory(item)}
            active={category === item}
            onPress={() =>
              setCategory(current => (current === item ? null : item))
            }
          />
        ))}
      </ScrollView>

      <View style={styles.filterSection}>
        <AppText variant="caption" muted>DIFFICULTÉ</AppText>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          <FilterChip
            label="Toutes"
            active={!difficulty}
            onPress={() => setDifficulty(null)}
          />
          {difficulties.map(item => (
            <FilterChip
              key={item}
              label={formatDifficulty(item)}
              active={difficulty === item}
              onPress={() =>
                setDifficulty(current => (current === item ? null : item))
              }
            />
          ))}
          {[15, 30, 45].map(minutes => (
            <FilterChip
              key={minutes}
              label={`≤ ${minutes} min`}
              active={maxDuration === minutes}
              onPress={() =>
                setMaxDuration(current =>
                  current === minutes ? null : minutes,
                )
              }
            />
          ))}
        </ScrollView>
      </View>

      <View style={styles.sectionHeading}>
        <AppText variant="title">À découvrir</AppText>
        <AppText variant="caption" muted>{filteredRecipes.length} recettes</AppText>
      </View>
      {status === 'error' && recipes.length === 0 ? (
        <AppText style={{ color: palette.danger }}>{error}</AppText>
      ) : null}
    </View>
  );

  if (recipes.length === 0 && status === 'loading') {
    return (
      <AppLayout scroll={false} contentStyle={styles.loading}>
        <Loader label="Chargement du carnet de recettes…" />
      </AppLayout>
    );
  }

  return (
    <AppLayout
      scroll={false}
      contentStyle={styles.screen}
    >
      <RecipeList
        recipes={filteredRecipes}
        loading={status === 'loading'}
        emptyTitle={query ? 'Aucun résultat' : 'Aucune recette trouvée'}
        emptyMessage={
          error ??
          'Essaie un autre mot-clé ou enlève un filtre pour voir plus de recettes.'
        }
        onRecipePress={openRecipe}
        isFavorite={recipeId => favoriteIds.includes(recipeId)}
        onRetry={() => void loadRecipes()}
        ListHeaderComponent={listHeader}
      />
    </AppLayout>
  );
}

function FilterChip({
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
        styles.chip,
        {
          backgroundColor: active ? palette.primary : palette.surface,
          borderColor: active ? palette.primary : palette.border,
        },
      ]}
    >
      <AppText
        variant="caption"
        weight="700"
        style={{ color: active ? '#FFFFFF' : palette.text }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
  },
  listHeader: {
    gap: 18,
    paddingTop: 8,
  },
  sectionHeading: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  dailyCard: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 22,
    padding: 10,
    gap: 14,
    alignItems: 'center',
  },
  dailyArtwork: {
    width: 106,
    height: 106,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dailyEmoji: {
    fontSize: 50,
  },
  dailyCopy: {
    flex: 1,
    gap: 6,
  },
  chips: {
    gap: 8,
    paddingRight: 20,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  filterSection: {
    gap: 8,
  },
});
