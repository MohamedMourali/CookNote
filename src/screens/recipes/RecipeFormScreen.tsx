import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { AppButton } from '../../components/atoms/AppButton';
import { AppInput } from '../../components/atoms/AppInput';
import { AppText } from '../../components/atoms/AppText';
import { RecipeArtwork } from '../../components/molecules/RecipeArtwork';
import { AppLayout } from '../../components/templates/AppLayout';
import type { RootStackParamList } from '../../navigation/types';
import { useAuthStore } from '../../store/useAuthStore';
import { useMediaStore } from '../../store/useMediaStore';
import { useRecipesStore } from '../../store/useRecipesStore';
import { useTheme } from '../../theme/ThemeContext';
import type {
  Category,
  Difficulty,
  Ingredient,
  RecipeInput,
} from '../../types';
import { persistPickedPhoto } from '../../services/photoStorage';

type Props = NativeStackScreenProps<RootStackParamList, 'RecipeForm'>;
type IngredientDraft = {
  name: string;
  quantity: string;
  unit: string;
};

const categories: Category[] = [
  'entree',
  'plat',
  'dessert',
  'boisson',
  'snack',
];
const difficulties: Difficulty[] = ['facile', 'moyen', 'difficile'];

const emptyIngredient = (): IngredientDraft => ({
  name: '',
  quantity: '',
  unit: 'g',
});

export function RecipeFormScreen({ route, navigation }: Props) {
  const { palette } = useTheme();
  const userId = useAuthStore(state => state.user?.id);
  const existingRecipe = useRecipesStore(state =>
    route.params.recipeId
      ? state.personalRecipes.find(recipe => recipe.id === route.params.recipeId)
      : undefined,
  );
  const addPersonalRecipe = useRecipesStore(state => state.addPersonalRecipe);
  const updatePersonalRecipe = useRecipesStore(
    state => state.updatePersonalRecipe,
  );
  const [title, setTitle] = useState(existingRecipe?.title ?? '');
  const [description, setDescription] = useState(
    existingRecipe?.description ?? '',
  );
  const [category, setCategory] = useState<Category>(
    existingRecipe?.category ?? 'plat',
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    existingRecipe?.difficulty ?? 'facile',
  );
  const [vegetarian, setVegetarian] = useState(
    existingRecipe?.vegetarian ?? true,
  );
  const [duration, setDuration] = useState(
    String(existingRecipe?.durationMin ?? 30),
  );
  const [servings, setServings] = useState(
    String(existingRecipe?.servings ?? 2),
  );
  const [image, setImage] = useState(existingRecipe?.image ?? '🍲');
  const [ingredients, setIngredients] = useState<IngredientDraft[]>(
    existingRecipe?.ingredients.map(item => ({
      name: item.name,
      quantity: String(item.quantity),
      unit: item.unit,
    })) ?? [emptyIngredient()],
  );
  const [steps, setSteps] = useState<string[]>(
    existingRecipe?.steps ?? [''],
  );
  const [isSaving, setIsSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const photoUri = useMediaStore.getState().consumePendingPhoto('recipe');
      if (photoUri) {
        setImage(photoUri);
      }
    }, []),
  );

  useEffect(() => {
    if (existingRecipe) {
      setTitle(existingRecipe.title);
      setDescription(existingRecipe.description);
      setCategory(existingRecipe.category);
      setDifficulty(existingRecipe.difficulty);
      setVegetarian(existingRecipe.vegetarian);
      setDuration(String(existingRecipe.durationMin));
      setServings(String(existingRecipe.servings));
      setImage(existingRecipe.image);
      setIngredients(
        existingRecipe.ingredients.map(item => ({
          name: item.name,
          quantity: String(item.quantity),
          unit: item.unit,
        })),
      );
      setSteps(existingRecipe.steps);
    }
  }, [existingRecipe]);

  const chooseFromGallery = async () => {
    try {
      const response = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        includeBase64: true,
        maxWidth: 1600,
        maxHeight: 1600,
        quality: 0.85,
      });
      if (response.didCancel) {
        return;
      }
      const photoUri = await persistPickedPhoto(response);
      setImage(photoUri);
    } catch (error) {
      Alert.alert(
        'Photo indisponible',
        error instanceof Error ? error.message : 'La photo n’a pas pu être enregistrée.',
      );
    }
  };

  const save = () => {
    const numericDuration = Number(duration);
    const numericServings = Number(servings);
    const normalizedIngredients: Ingredient[] = ingredients.map(item => ({
      name: item.name.trim(),
      quantity: Number(item.quantity.replace(',', '.')),
      unit: item.unit.trim(),
    }));
    const normalizedSteps = steps.map(step => step.trim()).filter(Boolean);

    if (title.trim().length < 3) {
      Alert.alert('Titre trop court', 'Le titre doit contenir au moins 3 caractères.');
      return;
    }
    if (
      !Number.isInteger(numericDuration) ||
      numericDuration < 1 ||
      numericDuration > 1440
    ) {
      Alert.alert('Durée invalide', 'Indique une durée comprise entre 1 et 1440 minutes.');
      return;
    }
    if (
      !Number.isInteger(numericServings) ||
      numericServings < 1 ||
      numericServings > 100
    ) {
      Alert.alert('Portions invalides', 'Indique un nombre de portions entre 1 et 100.');
      return;
    }
    if (
      normalizedIngredients.length === 0 ||
      ingredients.some(item => item.quantity.trim().length === 0) ||
      normalizedIngredients.some(
        item =>
          !item.name ||
          !Number.isFinite(item.quantity) ||
          item.quantity < 0 ||
          !item.unit,
      )
    ) {
      Alert.alert('Ingrédients incomplets', 'Vérifie le nom, la quantité et l’unité de chaque ingrédient.');
      return;
    }
    if (normalizedSteps.length === 0) {
      Alert.alert('Préparation manquante', 'Ajoute au moins une étape.');
      return;
    }
    if (!userId) {
      Alert.alert('Session expirée', 'Reconnecte-toi pour enregistrer ta recette.');
      return;
    }

    const input: RecipeInput = {
      title: title.trim(),
      description: description.trim(),
      category,
      difficulty,
      durationMin: numericDuration,
      servings: numericServings,
      image,
      ingredients: normalizedIngredients,
      steps: normalizedSteps,
      vegetarian,
    };

    setIsSaving(true);
    try {
      if (route.params.recipeId) {
        const updated = updatePersonalRecipe(
          route.params.recipeId,
          input,
          userId,
        );
        if (!updated) {
          Alert.alert('Modification impossible', 'Cette recette ne t’appartient pas.');
          return;
        }
      } else {
        addPersonalRecipe(input, userId);
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert(
        'Enregistrement impossible',
        error instanceof Error ? error.message : 'Une erreur inattendue est survenue.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (route.params.recipeId && !existingRecipe) {
    return (
      <AppLayout
        title="Modifier la recette"
        onBackPress={() => navigation.goBack()}
      >
        <AppText accessibilityRole="alert">
          Cette recette personnelle est introuvable.
        </AppText>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title={existingRecipe ? 'Modifier ma recette' : 'Créer une recette'}
      subtitle="Ajoute les détails, puis garde-la dans ton carnet."
      onBackPress={() => navigation.goBack()}
      contentStyle={styles.content}
    >
      <Pressable
        onPress={chooseFromGallery}
        accessibilityRole="button"
        accessibilityLabel="Choisir une photo dans la galerie"
        style={styles.photoPreview}
      >
        <RecipeArtwork image={image} style={styles.photoPreview} emojiSize={66} />
        <View style={[styles.photoLabel, { backgroundColor: palette.surface }]}>
          <AppText variant="caption" weight="700" style={{ color: palette.primary }}>
            Choisir une photo
          </AppText>
        </View>
      </Pressable>
      <View style={styles.photoButtons}>
        <AppButton label="Galerie" compact variant="secondary" onPress={chooseFromGallery} />
        <AppButton
          label="Caméra"
          compact
          variant="secondary"
          onPress={() => navigation.navigate('Camera', { target: 'recipe' })}
        />
      </View>

      <AppInput
        label="Titre"
        value={title}
        onChangeText={setTitle}
        placeholder="Ex. Gratin de légumes"
        maxLength={70}
      />
      <AppInput
        label="Description"
        value={description}
        onChangeText={setDescription}
        placeholder="Quelques mots sur ta recette"
        multiline
        numberOfLines={3}
        maxLength={220}
        style={styles.multiline}
      />

      <View style={styles.fieldGroup}>
        <AppText variant="caption" weight="700">CATÉGORIE</AppText>
        <View style={styles.chips}>
          {categories.map(value => (
            <ChoiceChip
              key={value}
              label={value}
              selected={category === value}
              onPress={() => setCategory(value)}
            />
          ))}
        </View>
      </View>
      <View style={styles.fieldGroup}>
        <AppText variant="caption" weight="700">VÉGÉTARIENNE</AppText>
        <View style={styles.chips}>
          <ChoiceChip
            label="Oui"
            selected={vegetarian}
            onPress={() => setVegetarian(true)}
          />
          <ChoiceChip
            label="Non"
            selected={!vegetarian}
            onPress={() => setVegetarian(false)}
          />
        </View>
      </View>
      <View style={styles.fieldGroup}>
        <AppText variant="caption" weight="700">DIFFICULTÉ</AppText>
        <View style={styles.chips}>
          {difficulties.map(value => (
            <ChoiceChip
              key={value}
              label={value}
              selected={difficulty === value}
              onPress={() => setDifficulty(value)}
            />
          ))}
        </View>
      </View>

      <View style={styles.numericFields}>
        <AppInput
          label="Durée (min)"
          value={duration}
          onChangeText={setDuration}
          keyboardType="number-pad"
          containerStyle={styles.numericInput}
        />
        <AppInput
          label="Portions"
          value={servings}
          onChangeText={setServings}
          keyboardType="number-pad"
          containerStyle={styles.numericInput}
        />
      </View>

      <View style={styles.fieldGroup}>
        <View style={styles.sectionHeading}>
          <AppText variant="title">Ingrédients</AppText>
          <AppButton
            label="+ Ajouter"
            compact
            variant="quiet"
            onPress={() => setIngredients(current => [...current, emptyIngredient()])}
          />
        </View>
        {ingredients.map((ingredient, index) => (
          <View key={`ingredient-${index}`} style={styles.ingredientRow}>
            <AppInput
              label={index === 0 ? 'Nom' : undefined}
              value={ingredient.name}
              onChangeText={value =>
                setIngredients(current =>
                  current.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, name: value } : item,
                  ),
                )
              }
              placeholder="Tomates"
              containerStyle={styles.ingredientName}
            />
            <AppInput
              label={index === 0 ? 'Qté' : undefined}
              value={ingredient.quantity}
              onChangeText={value =>
                setIngredients(current =>
                  current.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, quantity: value } : item,
                  ),
                )
              }
              keyboardType="decimal-pad"
              placeholder="2"
              containerStyle={styles.ingredientQuantity}
            />
            <AppInput
              label={index === 0 ? 'Unité' : undefined}
              value={ingredient.unit}
              onChangeText={value =>
                setIngredients(current =>
                  current.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, unit: value } : item,
                  ),
                )
              }
              placeholder="pièces"
              containerStyle={styles.ingredientUnit}
            />
            <AppButton
              label="×"
              compact
              variant="quiet"
              accessibilityLabel={`Supprimer l’ingrédient ${index + 1}`}
              onPress={() =>
                setIngredients(current =>
                  current.filter((_, itemIndex) => itemIndex !== index),
                )
              }
            />
          </View>
        ))}
      </View>

      <View style={styles.fieldGroup}>
        <View style={styles.sectionHeading}>
          <AppText variant="title">Étapes</AppText>
          <AppButton
            label="+ Ajouter"
            compact
            variant="quiet"
            onPress={() => setSteps(current => [...current, ''])}
          />
        </View>
        {steps.map((step, index) => (
          <View key={`step-${index}`} style={styles.stepRow}>
            <AppText weight="800" style={{ color: palette.primary }}>
              {index + 1}.
            </AppText>
            <AppInput
              value={step}
              onChangeText={value =>
                setSteps(current =>
                  current.map((item, itemIndex) =>
                    itemIndex === index ? value : item,
                  ),
                )
              }
              placeholder="Décris cette étape"
              multiline
              containerStyle={styles.stepInput}
            />
            <AppButton
              label="×"
              compact
              variant="quiet"
              accessibilityLabel={`Supprimer l’étape ${index + 1}`}
              onPress={() =>
                setSteps(current =>
                  current.filter((_, itemIndex) => itemIndex !== index),
                )
              }
            />
          </View>
        ))}
      </View>

      <AppButton
        label={existingRecipe ? 'Enregistrer les modifications' : 'Créer ma recette'}
        loading={isSaving}
        onPress={save}
      />
    </AppLayout>
  );
}

function ChoiceChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { palette } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? palette.primary : palette.surface,
          borderColor: selected ? palette.primary : palette.border,
        },
      ]}
    >
      <AppText
        variant="caption"
        weight="700"
        style={{
          color: selected ? '#FFFFFF' : palette.text,
          textTransform: 'capitalize',
        }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    paddingBottom: 36,
  },
  photoPreview: {
    width: '100%',
    height: 190,
    borderRadius: 22,
  },
  photoLabel: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  photoButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  multiline: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  fieldGroup: {
    gap: 10,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  numericFields: {
    flexDirection: 'row',
    gap: 12,
  },
  numericInput: {
    flex: 1,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 7,
  },
  ingredientName: {
    flex: 1,
  },
  ingredientQuantity: {
    width: 58,
  },
  ingredientUnit: {
    width: 78,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepInput: {
    flex: 1,
    minHeight: 50,
    textAlignVertical: 'center',
  },
});
