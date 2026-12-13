import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../../components/atoms/AppButton';
import { AppInput } from '../../components/atoms/AppInput';
import { AppText } from '../../components/atoms/AppText';
import { AppLayout } from '../../components/templates/AppLayout';
import type { AuthStackParamList } from '../../navigation/types';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../theme/ThemeContext';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { palette } = useTheme();
  const register = useAuthStore(state => state.register);
  const error = useAuthStore(state => state.error);
  const isLoading = useAuthStore(state => state.isLoading);
  const clearError = useAuthStore(state => state.clearError);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  const submit = async () => {
    clearError();
    await register(name, email, password, confirmation);
  };

  return (
    <AppLayout
      title="Créer un compte"
      onBackPress={() => navigation.goBack()}
      contentStyle={styles.content}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}
      >
        <View style={styles.intro}>
          <AppText variant="heading">À table !</AppText>
          <AppText muted>
            Ton espace de cuisine reste privé et enregistré sur cet appareil.
          </AppText>
        </View>
        <AppInput
          label="Nom complet"
          value={name}
          onChangeText={setName}
          placeholder="Camille Martin"
          autoComplete="name"
          textContentType="name"
          autoCapitalize="words"
        />
        <AppInput
          label="Adresse e-mail"
          value={email}
          onChangeText={setEmail}
          placeholder="toi@exemple.fr"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
        />
        <AppInput
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          placeholder="8 caractères minimum"
          secureTextEntry={!showPasswords}
          autoCapitalize="none"
          textContentType="newPassword"
        />
        <AppInput
          label="Confirmer le mot de passe"
          value={confirmation}
          onChangeText={setConfirmation}
          placeholder="Répète ton mot de passe"
          secureTextEntry={!showPasswords}
          autoCapitalize="none"
          textContentType="newPassword"
        />
        <AppButton
          label={showPasswords ? 'Masquer les mots de passe' : 'Afficher les mots de passe'}
          variant="quiet"
          compact
          onPress={() => setShowPasswords(current => !current)}
        />
        {error ? (
          <AppText accessibilityRole="alert" style={{ color: palette.danger }}>
            {error}
          </AppText>
        ) : null}
        <AppButton
          label="Créer mon compte"
          loading={isLoading}
          onPress={submit}
        />
        <View style={styles.footer}>
          <AppText muted>Tu as déjà un compte ?</AppText>
          <AppButton
            label="Se connecter"
            variant="quiet"
            compact
            onPress={() => navigation.navigate('Login')}
          />
        </View>
      </KeyboardAvoidingView>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingTop: 12,
    paddingBottom: 40,
  },
  keyboard: {
    gap: 14,
  },
  intro: {
    gap: 6,
    marginBottom: 8,
  },
  footer: {
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
});
