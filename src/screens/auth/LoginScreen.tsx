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

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { palette } = useTheme();
  const login = useAuthStore(state => state.login);
  const error = useAuthStore(state => state.error);
  const isLoading = useAuthStore(state => state.isLoading);
  const clearError = useAuthStore(state => state.clearError);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const submit = async () => {
    clearError();
    await login(email, password);
  };

  return (
    <AppLayout scroll contentStyle={styles.content}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}
      >
        <View style={styles.brand}>
          <View style={[styles.logo, { backgroundColor: palette.surfaceMuted }]}>
            <AppText style={styles.logoText}>🥘</AppText>
          </View>
          <AppText variant="heading">CookNote</AppText>
          <AppText muted style={styles.tagline}>
            Tes recettes, tes souvenirs, ton carnet.
          </AppText>
        </View>

        <View style={styles.form}>
          <View style={styles.intro}>
            <AppText variant="title">Content de te revoir</AppText>
            <AppText muted>Connecte-toi pour retrouver ta cuisine.</AppText>
          </View>
          <AppInput
            label="Adresse e-mail"
            value={email}
            onChangeText={setEmail}
            placeholder="toi@exemple.fr"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            accessibilityLabel="Adresse e-mail"
            onFocus={clearError}
          />
          <AppInput
            label="Mot de passe"
            value={password}
            onChangeText={setPassword}
            placeholder="Au moins 8 caractères"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            textContentType="password"
            accessibilityLabel="Mot de passe"
            onFocus={clearError}
          />
          <AppButton
            label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            variant="quiet"
            compact
            onPress={() => setShowPassword(current => !current)}
          />
          {error ? (
            <AppText accessibilityRole="alert" style={{ color: palette.danger }}>
              {error}
            </AppText>
          ) : null}
          <AppButton
            label="Se connecter"
            loading={isLoading}
            onPress={submit}
          />
          <View style={styles.registerRow}>
            <AppText muted>Pas encore de compte ?</AppText>
            <AppButton
              label="Créer un compte"
              variant="quiet"
              compact
              onPress={() => navigation.navigate('Register')}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingTop: 28,
    paddingBottom: 42,
  },
  keyboard: {
    flex: 1,
    justifyContent: 'center',
    gap: 34,
  },
  brand: {
    alignItems: 'center',
    gap: 8,
  },
  logo: {
    width: 82,
    height: 82,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  logoText: {
    fontSize: 43,
  },
  tagline: {
    textAlign: 'center',
  },
  form: {
    gap: 16,
  },
  intro: {
    gap: 4,
    marginBottom: 5,
  },
  registerRow: {
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
  },
});
