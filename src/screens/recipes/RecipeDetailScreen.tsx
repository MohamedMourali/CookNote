import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../../components/atoms/AppButton';
import { AppText } from '../../components/atoms/AppText';
import { Badge } from '../../components/atoms/Badge';
import { IngredientList } from '../../components/organisms/IngredientList';
import { Loader } from '../../components/atoms/Loader';
import { RecipeArtwork } from '../../components/molecules/RecipeArtwork';
import { AppLayout } from '../../components/templates/AppLayout';
import type { RootStackParamList } from '../../navigation/types';
import { useAuthStore } from '../../store/useAuthStore';
import { useFavoritesStore } from '../../store/useFavoritesStore';
import { useRecipesStore } from '../../store/useRecipesStore';
import { useShoppingStore } from '../../store/useShoppingStore';
import { useTheme } from '../../theme/ThemeContext';
import { formatCategory, formatDifficulty } from '../../utils/formatters';
import { scaleQuantity } from '../../utils/scaleQuantity';

type Props = NativeStackScreenProps<RootStackParamList, 'RecipeDetail'>;

export function RecipeDetailScreen({ route, navigation }: Props) {
  const { palette } = useTheme();
  const recipeId = route.params.recipeId;
  const recipe = useRecipesStore(state => state.getRecipe(recipeId));
  const status = useRecipesStore(state => state.status);
  const error = useRecipesStore(state => state.error);
  const loadRecipes = useRecipesStore(state => state.loadRecipes);
  const userId = useAuthStore(state => state.user?.id);
  const favorite = useFavoritesStore(state => state.ids.includes(recipeId));
  const toggleFavorite = useFavoritesStore(state => state.toggleFavorite);
  const removeFavorite = useFavoritesStore(state => state.removeFavorite);
  const addRecipe = useShoppingStore(state => state.addRecipe);
  const deletePersonalRecipe = useRecipesStore(
    state => state.deletePersonalRecipe,
  );
  const [servings, setServings] = useState(recipe?.servings ?? 2);

  useEffect(() => {
    if (!recipe && status === 'idle') {
      void loadRecipes();
    }
  }, [loadRecipes, recipe, status]);

  useEffect(() => {
    if (recipe) {
      setServings(recipe.servings);
    }
  }, [recipe]);

  const ingredients = useMemo(
    () =>
      recipe
        ? scaleQuantity(recipe.ingredients, recipe.servings, servings)
        : [],
    [recipe, servings],
  );

  if (!recipe) {
    return (
      <AppLayout
        title="Détail recette"
        onBackPress={() => navigation.goBack()}
      >
        {status === 'loading' ? (
          <Loader label="Recherche de la recette…" />
        ) : (
          <View style={styles.missing}>
            <AppText variant="title">Recette introuvable</AppText>
            <AppText muted>
              {error ?? 'Elle a peut-être été supprimée de ton carnet.'}
            </AppText>
            <AppButton label="Réessayer" onPress={() => void loadRecipes()} />
          </View>
        )}
      </AppLayout>
    );
  }

  const isOwner =
    'ownerUserId' in recipe && recipe.ownerUserId === userId;
  const confirmDelete = () => {
    if (!userId) {
      Alert.alert('Session expirée', 'Reconnecte-toi pour supprimer cette recette.');
      return;
    }

    Alert.alert(
      'Supprimer cette recette ?',
      'Cette action est définitive. Les souvenirs déjà enregistrés resteront dans ton carnet.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            if (!deletePersonalRecipe(recipe.id, userId)) {
              Alert.alert(
                'Suppression impossible',
                'Cette recette ne t’appartient pas ou a déjà été supprimée.',
              );
              return;
            }
            removeFavorite(recipe.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  return (
    <AppLayout
      title="La recette"
      subtitle="À préparer et à savourer."
      onBackPress={() => navigation.goBack()}
      contentStyle={styles.content}
    >
      <View style={styles.hero}>
        <RecipeArtwork image={recipe.image} style={styles.hero} emojiSize={110} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'
          }
          onPress={() => toggleFavorite(recipe.id)}
          style={[styles.favorite, { backgroundColor: palette.surface }]}
        >
          <AppText style={{ color: palette.primary, fontSize: 22 }}>
            {favorite ? '♥' : '♡'}
          </AppText>
        </Pressable>
      </View>

      <View style={styles.titleArea}>
        <AppText variant="heading">{recipe.title}</AppText>
        <AppText muted>{recipe.description}</AppText>
      </View>

      <View style={styles.badges}>
        <Badge label={formatCategory(recipe.category)} />
        <Badge label={formatDifficulty(recipe.difficulty)} />
        <Badge label={`${recipe.durationMin} min`} />
      </View>

      <View
        style={[
          styles.section,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <View style={styles.sectionHeading}>
          <View>
            <AppText variant="title">Ingrédients</AppText>
            <AppText variant="caption" muted>Pour {servings} personne(s)</AppText>
          </View>
          <View style={styles.portionControls}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retirer une portion"
              disabled={servings <= 1}
              onPress={() => setServings(value => Math.max(1, value - 1))}
              style={[
                styles.portionButton,
                { backgroundColor: palette.surfaceMuted },
              ]}
            >
              <AppText weight="800">−</AppText>
            </Pressable>
            <AppText weight="800">{servings}</AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ajouter une portion"
              disabled={servings >= 20}
              onPress={() => setServings(value => Math.min(20, value + 1))}
              style={[
                styles.portionButton,
                { backgroundColor: palette.surfaceMuted },
              ]}
            >
              <AppText weight="800">＋</AppText>
            </Pressable>
          </View>
        </View>
        <IngredientList ingredients={ingredients} />
        <AppButton
          label="Ajouter les ingrédients aux courses"
          onPress={() => {
            addRecipe(recipe, servings);
            Alert.alert('Ajouté aux courses', 'Les ingrédients sont dans ta liste.');
          }}
        />
      </View>

      <View
        style={[
          styles.section,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <AppText variant="title">Préparation</AppText>
        {recipe.steps.map((step, index) => (
          <View key={`${recipe.id}-step-${index}`} style={styles.stepRow}>
            <View style={[styles.stepNumber, { backgroundColor: palette.surfaceMuted }]}>
              <AppText weight="800" style={{ color: palette.primary }}>
                {index + 1}
              </AppText>
            </View>
            <AppText style={styles.stepText}>{step}</AppText>
          </View>
        ))}
      </View>

      {isOwner ? (
        <View style={styles.actionRow}>
          <AppButton
            label="Modifier"
            variant="secondary"
            style={styles.action}
            onPress={() =>
              navigation.navigate('RecipeForm', { recipeId: recipe.id })
            }
          />
          <AppButton
            label="Supprimer"
            variant="danger"
            style={styles.action}
            onPress={confirmDelete}
          />
        </View>
      ) : null}
      <AppButton
        label="Ajouter au carnet"
        onPress={() =>
          navigation.navigate('JournalForm', { recipeId: recipe.id })
        }
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 38,
  },
  hero: {
    height: 230,
    borderRadius: 28,
    overflow: 'hidden',
  },
  favorite: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleArea: {
    gap: 7,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  section: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 18,
    gap: 14,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  portionControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  portionButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    flex: 1,
    paddingTop: 4,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  action: {
    flex: 1,
  },
  missing: {
    flex: 1,
    justifyContent: 'center',
    gap: 16,
  },
});
