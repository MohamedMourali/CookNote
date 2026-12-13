import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/atoms/AppButton';
import { AppText } from '../../components/atoms/AppText';
import { Header } from '../../components/organisms/Header';
import { RecipeArtwork } from '../../components/molecules/RecipeArtwork';
import { EmptyState } from '../../components/molecules/EmptyState';
import { RatingStars } from '../../components/molecules/RatingStars';
import { AppLayout } from '../../components/templates/AppLayout';
import type { RootStackParamList } from '../../navigation/types';
import { getAverageRating, useJournalStore } from '../../store/useJournalStore';
import { useTheme } from '../../theme/ThemeContext';
import type { JournalEntry } from '../../types';

export function JournalScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { palette } = useTheme();
  const entries = useJournalStore(state => state.entries);
  const averageRating = getAverageRating(entries);

  const header = (
    <View style={styles.header}>
      <Header
        title="Mon carnet"
        subtitle="Les plats que tu as préparés et aimés."
        onProfilePress={() => navigation.navigate('Profile')}
      />
      <View style={[styles.summary, { backgroundColor: palette.surface }]}>
        <View>
          <AppText variant="caption" muted>NOTE MOYENNE</AppText>
          <View style={styles.rating}>
            <AppText variant="heading" style={{ color: palette.primary }}>
              {averageRating.toFixed(1)}
            </AppText>
            <RatingStars value={Math.round(averageRating)} />
          </View>
        </View>
        <AppText variant="caption" muted>
          {entries.length} souvenir{entries.length === 1 ? '' : 's'}
        </AppText>
      </View>
      <AppButton
        label="＋ Ajouter un souvenir"
        onPress={() => navigation.navigate('JournalForm', {})}
      />
      <AppText variant="title">Mes dernières dégustations</AppText>
    </View>
  );

  return (
    <AppLayout
      scroll={false}
      contentStyle={styles.layout}
    >
      <FlatList
        data={entries}
        keyExtractor={entry => entry.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <EmptyState
            title="Ton carnet est encore vide"
            message="Ajoute ton premier plat pour garder une trace de tes essais."
            actionLabel="Ajouter une entrée"
            onAction={() => navigation.navigate('JournalForm', {})}
          />
        }
        renderItem={({ item }) => (
          <JournalCard
            entry={item}
            onPress={() =>
              navigation.navigate('JournalDetail', { entryId: item.id })
            }
          />
        )}
        showsVerticalScrollIndicator={false}
      />
    </AppLayout>
  );
}

function JournalCard({
  entry,
  onPress,
}: {
  entry: JournalEntry;
  onPress: () => void;
}) {
  const { palette } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.entry,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <RecipeArtwork
        image={entry.photoUri ?? '🍽️'}
        style={styles.entryArtwork}
        emojiSize={42}
      />
      <View style={styles.entryText}>
        <AppText weight="700" numberOfLines={1}>{entry.recipeTitle}</AppText>
        <AppText variant="caption" muted>{formatJournalDate(entry.date)}</AppText>
        <RatingStars value={entry.rating} />
      </View>
      <AppText style={{ color: palette.textSecondary, fontSize: 24 }}>›</AppText>
    </Pressable>
  );
}

export function formatJournalDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Date inconnue';
  }
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

const styles = StyleSheet.create({
  layout: {
    flex: 1,
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  list: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 12,
  },
  header: {
    gap: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  summary: {
    borderRadius: 22,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 20,
    padding: 10,
    gap: 12,
  },
  entryArtwork: {
    width: 76,
    height: 76,
    borderRadius: 15,
  },
  entryText: {
    flex: 1,
    gap: 3,
  },
});
