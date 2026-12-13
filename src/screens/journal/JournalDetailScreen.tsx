import React from 'react';
import {
  Alert,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../../components/atoms/AppButton';
import { AppText } from '../../components/atoms/AppText';
import { RatingStars } from '../../components/molecules/RatingStars';
import { RecipeArtwork } from '../../components/molecules/RecipeArtwork';
import { AppLayout } from '../../components/templates/AppLayout';
import type { RootStackParamList } from '../../navigation/types';
import { useJournalStore } from '../../store/useJournalStore';
import { useTheme } from '../../theme/ThemeContext';
import { formatJournalDate } from './JournalScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'JournalDetail'>;

export function JournalDetailScreen({ route, navigation }: Props) {
  const { palette } = useTheme();
  const entry = useJournalStore(state =>
    state.entries.find(item => item.id === route.params.entryId),
  );
  const deleteEntry = useJournalStore(state => state.deleteEntry);

  if (!entry) {
    return (
      <AppLayout title="Souvenir" onBackPress={() => navigation.goBack()}>
        <AppText>Cette entrée n’existe plus.</AppText>
      </AppLayout>
    );
  }

  const confirmDelete = () => {
    Alert.alert('Supprimer ce souvenir ?', 'Cette action est définitive.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          deleteEntry(entry.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <AppLayout
      title="Mon souvenir"
      onBackPress={() => navigation.goBack()}
      contentStyle={styles.content}
    >
      <RecipeArtwork
        image={entry.photoUri ?? '🍽️'}
        style={styles.photo}
        emojiSize={90}
      />
      <View style={styles.details}>
        <AppText variant="heading">{entry.recipeTitle}</AppText>
        <AppText muted>{formatJournalDate(entry.date)}</AppText>
        <RatingStars value={entry.rating} />
      </View>
      <View
        style={[
          styles.commentCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <AppText variant="caption" weight="700" style={{ color: palette.primary }}>
          MON COMMENTAIRE
        </AppText>
        <AppText>{entry.comment || 'Aucun commentaire ajouté.'}</AppText>
      </View>
      <View style={styles.actions}>
        <AppButton
          label="Modifier"
          variant="secondary"
          style={styles.action}
          onPress={() =>
            navigation.navigate('JournalForm', { entryId: entry.id })
          }
        />
        <AppButton
          label="Supprimer"
          variant="danger"
          style={styles.action}
          onPress={confirmDelete}
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 36,
    gap: 18,
  },
  photo: {
    width: '100%',
    height: 250,
    borderRadius: 24,
  },
  details: {
    gap: 7,
  },
  commentCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 10,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  action: {
    flex: 1,
  },
});
