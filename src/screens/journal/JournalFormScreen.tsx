import React, { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { launchImageLibrary } from 'react-native-image-picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { AppButton } from '../../components/atoms/AppButton';
import { AppInput } from '../../components/atoms/AppInput';
import { AppText } from '../../components/atoms/AppText';
import { RecipeArtwork } from '../../components/molecules/RecipeArtwork';
import { RatingStars } from '../../components/molecules/RatingStars';
import { AppLayout } from '../../components/templates/AppLayout';
import type { RootStackParamList } from '../../navigation/types';
import { useJournalStore } from '../../store/useJournalStore';
import { useMediaStore } from '../../store/useMediaStore';
import { useRecipesStore } from '../../store/useRecipesStore';
import { useTheme } from '../../theme/ThemeContext';
import type { Recipe } from '../../types';
import { persistPickedPhoto } from '../../services/photoStorage';
import { formatJournalDate } from './JournalScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'JournalForm'>;
type Rating = 1 | 2 | 3 | 4 | 5;

export function JournalFormScreen({ route, navigation }: Props) {
  const { palette } = useTheme();
  const recipes = useRecipesStore(state => state.recipes);
  const personalRecipes = useRecipesStore(state => state.personalRecipes);
  const existingEntry = useJournalStore(state =>
    route.params.entryId
      ? state.entries.find(entry => entry.id === route.params.entryId)
      : undefined,
  );
  const addEntry = useJournalStore(state => state.addEntry);
  const updateEntry = useJournalStore(state => state.updateEntry);
  const [recipeId, setRecipeId] = useState(
    existingEntry?.recipeId ?? route.params.recipeId ?? '',
  );
  const [photoUri, setPhotoUri] = useState(existingEntry?.photoUri ?? '');
  const [date, setDate] = useState(
    existingEntry ? new Date(existingEntry.date) : new Date(),
  );
  const [rating, setRating] = useState<Rating>(existingEntry?.rating ?? 5);
  const [comment, setComment] = useState(existingEntry?.comment ?? '');
  const [showDatePicker, setShowDatePicker] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const uri = useMediaStore.getState().consumePendingPhoto('journal');
      if (uri) {
        setPhotoUri(uri);
      }
    }, []),
  );

  const availableRecipes: Recipe[] = [...recipes, ...personalRecipes];
  const selectedRecipe = availableRecipes.find(item => item.id === recipeId);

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
      setPhotoUri(await persistPickedPhoto(response));
    } catch (error) {
      Alert.alert(
        'Photo indisponible',
        error instanceof Error ? error.message : 'La photo n’a pas pu être enregistrée.',
      );
    }
  };

  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (event.type === 'set' && selectedDate) {
      setDate(selectedDate);
    }
  };

  const save = () => {
    if (!selectedRecipe) {
      Alert.alert('Choisis une recette', 'Sélectionne le plat que tu as préparé.');
      return;
    }
    const entry = {
      recipeId: selectedRecipe.id,
      recipeTitle: selectedRecipe.title,
      ...(photoUri ? { photoUri } : {}),
      date: date.toISOString(),
      rating,
      comment: comment.trim(),
    };

    if (route.params.entryId) {
      const updated = updateEntry(route.params.entryId, entry);
      if (!updated) {
        Alert.alert('Entrée introuvable', 'Cette entrée a peut-être été supprimée.');
        return;
      }
    } else {
      addEntry(entry);
    }
    navigation.goBack();
  };

  if (route.params.entryId && !existingEntry) {
    return (
      <AppLayout
        title="Modifier le souvenir"
        onBackPress={() => navigation.goBack()}
      >
        <AppText accessibilityRole="alert">Cette entrée est introuvable.</AppText>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title={existingEntry ? 'Modifier le souvenir' : 'Nouveau souvenir'}
      subtitle="Garde une trace de ce que tu as cuisiné."
      onBackPress={() => navigation.goBack()}
      contentStyle={styles.content}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choisir une photo depuis la galerie"
        onPress={chooseFromGallery}
        style={styles.photo}
      >
        <RecipeArtwork
          image={photoUri || selectedRecipe?.image || '📷'}
          style={styles.photo}
          emojiSize={72}
        />
        <View style={[styles.photoTag, { backgroundColor: palette.surface }]}>
          <AppText variant="caption" weight="700" style={{ color: palette.primary }}>
            Photo du plat
          </AppText>
        </View>
      </Pressable>
      <View style={styles.photoButtons}>
        <AppButton label="Galerie" compact variant="secondary" onPress={chooseFromGallery} />
        <AppButton
          label="Caméra"
          compact
          variant="secondary"
          onPress={() => navigation.navigate('Camera', { target: 'journal' })}
        />
      </View>

      <View style={styles.group}>
        <AppText variant="title">Quelle recette as-tu préparée ?</AppText>
        {availableRecipes.length === 0 ? (
          <AppText muted>Charge d’abord le catalogue depuis l’écran Découvrir.</AppText>
        ) : (
          <View style={styles.recipes}>
            {availableRecipes.map(recipe => (
              <Pressable
                key={recipe.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: recipe.id === recipeId }}
                onPress={() => setRecipeId(recipe.id)}
                style={[
                  styles.recipeChoice,
                  {
                    borderColor:
                      recipe.id === recipeId ? palette.primary : palette.border,
                    backgroundColor:
                      recipe.id === recipeId ? palette.surfaceMuted : palette.surface,
                  },
                ]}
              >
                <RecipeArtwork
                  image={recipe.image}
                  style={styles.recipeEmoji}
                  emojiSize={25}
                />
                <AppText variant="caption" weight="700" numberOfLines={1}>
                  {recipe.title}
                </AppText>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <View style={styles.group}>
        <AppText variant="title">Date de dégustation</AppText>
        <AppButton
          label={formatJournalDate(date.toISOString())}
          variant="secondary"
          onPress={() => setShowDatePicker(true)}
        />
        {showDatePicker ? (
          <DateTimePicker
            value={date}
            mode="date"
            maximumDate={new Date()}
            onChange={onDateChange}
          />
        ) : null}
      </View>

      <View style={styles.group}>
        <AppText variant="title">Ta note</AppText>
        <RatingStars value={rating} onChange={setRating} />
      </View>

      <AppInput
        label="Commentaire"
        value={comment}
        onChangeText={setComment}
        placeholder="Un petit mot sur cette recette…"
        multiline
        maxLength={500}
        style={styles.comment}
      />
      <AppButton
        label={existingEntry ? 'Enregistrer' : 'Ajouter à mon carnet'}
        onPress={save}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 36,
    gap: 16,
  },
  photo: {
    width: '100%',
    height: 190,
    borderRadius: 22,
  },
  photoTag: {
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
  group: {
    gap: 10,
  },
  recipes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recipeChoice: {
    width: '48%',
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 15,
    padding: 8,
    gap: 9,
  },
  recipeEmoji: {
    width: 42,
    height: 42,
    borderRadius: 12,
  },
  comment: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
});
