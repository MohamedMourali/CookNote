import React from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../../components/atoms/AppButton';
import { AppInput } from '../../components/atoms/AppInput';
import { AppText } from '../../components/atoms/AppText';
import { AppLayout } from '../../components/templates/AppLayout';
import type { RootStackParamList } from '../../navigation/types';
import { useAuthStore } from '../../store/useAuthStore';
import { useFavoritesStore } from '../../store/useFavoritesStore';
import { useJournalStore, getAverageRating } from '../../store/useJournalStore';
import { useRecipesStore } from '../../store/useRecipesStore';
import { useTheme } from '../../theme/ThemeContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export function ProfileScreen({ navigation }: Props) {
  const { palette, mode, setMode } = useTheme();
  const user = useAuthStore(state => state.user);
  const authError = useAuthStore(state => state.error);
  const clearAuthError = useAuthStore(state => state.clearError);
  const updateProfile = useAuthStore(state => state.updateProfile);
  const logout = useAuthStore(state => state.logout);
  const favorites = useFavoritesStore(state => state.ids);
  const personalRecipes = useRecipesStore(state => state.personalRecipes);
  const setRepositoryFailure = useRecipesStore(
    state => state.setRepositoryFailure,
  );
  const entries = useJournalStore(state => state.entries);
  const averageRating = getAverageRating(entries);
  const recipeCount = personalRecipes.filter(
    recipe => recipe.ownerUserId === user?.id,
  ).length;
  const [isEditing, setIsEditing] = React.useState(false);
  const [name, setName] = React.useState(user?.name ?? '');
  const [email, setEmail] = React.useState(user?.email ?? '');

  React.useEffect(() => {
    setName(user?.name ?? '');
    setEmail(user?.email ?? '');
  }, [user?.email, user?.name]);

  const saveProfile = () => {
    clearAuthError();
    if (updateProfile(name, email)) {
      setIsEditing(false);
      Alert.alert('Profil mis à jour', 'Tes informations ont été enregistrées.');
    }
  };

  const confirmLogout = () => {
    Alert.alert('Se déconnecter ?', 'Tes recettes et ton carnet restent enregistrés sur cet appareil.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Déconnexion', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <AppLayout
      title="Mon profil"
      subtitle="Ton espace cuisine personnel."
      onBackPress={() => navigation.goBack()}
      contentStyle={styles.content}
    >
      <View style={[styles.profileCard, { backgroundColor: palette.surface }]}>
        <View style={[styles.avatar, { backgroundColor: palette.surfaceMuted }]}>
          <AppText style={styles.avatarText}>
            {user?.name.slice(0, 1).toLocaleUpperCase('fr-FR') ?? 'C'}
          </AppText>
        </View>
        <View style={styles.profileInfo}>
          <AppText variant="title">{user?.name ?? 'Cuisinier'}</AppText>
          <AppText variant="caption" muted>{user?.email}</AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            clearAuthError();
            if (isEditing) {
              setName(user?.name ?? '');
              setEmail(user?.email ?? '');
            }
            setIsEditing(!isEditing);
          }}
        >
          <AppText weight="700" style={{ color: palette.primary }}>
            {isEditing ? 'Annuler' : 'Modifier'}
          </AppText>
        </Pressable>
      </View>
      {isEditing ? (
        <View style={styles.editForm}>
          <AppInput
            label="Nom"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            maxLength={80}
          />
          <AppInput
            label="Adresse e-mail"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />
          {authError ? (
            <AppText accessibilityRole="alert" style={{ color: palette.danger }}>
              {authError}
            </AppText>
          ) : null}
          <AppButton label="Enregistrer le profil" onPress={saveProfile} />
        </View>
      ) : null}

      <View style={styles.stats}>
        <StatCard label="Favoris" value={favorites.length} />
        <StatCard label="Créées" value={recipeCount} />
        <StatCard label="Plats notés" value={entries.length} />
        <StatCard label="Moyenne" value={averageRating.toFixed(1)} />
      </View>

      <View
        style={[
          styles.section,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <AppText variant="title">Apparence</AppText>
        <AppText variant="caption" muted>
          Le thème est sauvegardé sur cet appareil.
        </AppText>
        <View style={styles.row}>
          <AppButton
            label="Clair"
            compact
            variant={mode === 'light' ? 'primary' : 'secondary'}
            onPress={() => setMode('light')}
          />
          <AppButton
            label="Sombre"
            compact
            variant={mode === 'dark' ? 'primary' : 'secondary'}
            onPress={() => setMode('dark')}
          />
          <AppButton
            label="Système"
            compact
            variant={mode === 'system' ? 'primary' : 'secondary'}
            onPress={() => setMode('system')}
          />
        </View>
      </View>

      <View
        style={[
          styles.section,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <AppText variant="title">Outils</AppText>
        <AppText variant="caption" muted>
          Le mode de test provoque une erreur au prochain chargement du catalogue;
          le nouvel essai fonctionne normalement.
        </AppText>
        <AppButton
          label="Simuler une erreur de chargement"
          compact
          variant="secondary"
          onPress={() => {
            setRepositoryFailure('once');
            Alert.alert('Simulation activée', 'Retourne dans Découvrir pour tester le réessai.');
          }}
        />
        <AppButton
          label="Scanner un QR Code"
          compact
          variant="secondary"
          onPress={() => navigation.navigate('QRScanner')}
        />
      </View>

      <AppButton label="Se déconnecter" variant="danger" onPress={confirmLogout} />
    </AppLayout>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  const { palette } = useTheme();
  return (
    <View style={[styles.statCard, { backgroundColor: palette.surface }]}>
      <AppText variant="title" style={{ color: palette.primary }}>
        {value}
      </AppText>
      <AppText variant="caption" muted>{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    paddingBottom: 36,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 22,
    padding: 18,
    gap: 14,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#E87932',
  },
  profileInfo: {
    flex: 1,
    gap: 3,
  },
  editForm: {
    gap: 12,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '48%',
    minHeight: 84,
    borderRadius: 18,
    padding: 14,
    gap: 2,
  },
  section: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 18,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
