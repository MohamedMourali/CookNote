import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { CodeScanner } from 'react-native-vision-camera-barcode-scanner';
import { useCameraPermission } from 'react-native-vision-camera';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../../components/atoms/AppButton';
import { AppText } from '../../components/atoms/AppText';
import { Loader } from '../../components/atoms/Loader';
import { AppLayout } from '../../components/templates/AppLayout';
import type { RootStackParamList } from '../../navigation/types';
import { useRecipesStore } from '../../store/useRecipesStore';
import { useTheme } from '../../theme/ThemeContext';
import { parseCookNoteRecipeId } from '../../utils/guards';

type Props = NativeStackScreenProps<RootStackParamList, 'QRScanner'>;

export function QRScannerScreen({ navigation }: Props) {
  const { palette } = useTheme();
  const isFocused = useIsFocused();
  const { hasPermission, requestPermission } = useCameraPermission();
  const recipes = useRecipesStore(state => state.recipes);
  const personalRecipes = useRecipesStore(state => state.personalRecipes);
  const recipeStatus = useRecipesStore(state => state.status);
  const recipeError = useRecipesStore(state => state.error);
  const loadRecipes = useRecipesStore(state => state.loadRecipes);
  const handledValue = useRef<string | null>(null);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  useEffect(() => {
    handledValue.current = null;
  }, [isFocused]);

  useEffect(() => {
    if (
      recipes.length === 0 &&
      (recipeStatus === 'idle' || recipeStatus === 'success')
    ) {
      void loadRecipes();
    }
  }, [loadRecipes, recipeStatus, recipes.length]);

  const handleScan = useCallback(
    (barcodes: { rawValue: string | undefined }[]) => {
      const value = barcodes.find(barcode => barcode.rawValue)?.rawValue;
      if (!value || handledValue.current === value) {
        return;
      }

      handledValue.current = value;
      const recipeId = parseCookNoteRecipeId(value);
      if (!recipeId) {
        Alert.alert(
          'QR Code non reconnu',
          'Le code doit utiliser le format cooknote://recipe/{id}.',
        );
        return;
      }

      const recipeExists = [...recipes, ...personalRecipes].some(
        recipe => recipe.id === recipeId,
      );
      if (!recipeExists) {
        Alert.alert(
          'Recette introuvable',
          'Aucune recette locale ne correspond à cet identifiant.',
        );
        return;
      }

      navigation.replace('RecipeDetail', { recipeId });
    },
    [navigation, personalRecipes, recipes],
  );

  const requestCameraPermission = async () => {
    try {
      const granted = await requestPermission();
      setPermissionError(
        granted ? null : 'La permission caméra est nécessaire pour scanner un QR Code.',
      );
    } catch (error) {
      setPermissionError(
        error instanceof Error
          ? error.message
          : 'La permission caméra n’a pas pu être demandée.',
      );
    }
  };

  return (
    <AppLayout
      title="Scanner un QR Code"
      subtitle="Retrouve une recette CookNote enregistrée localement."
      onBackPress={() => navigation.goBack()}
      scroll={false}
      contentStyle={styles.layout}
    >
      {hasPermission &&
      (recipeStatus === 'idle' || recipeStatus === 'loading') ? (
        <Loader label="Chargement du catalogue local…" />
      ) : null}
      {hasPermission && recipeStatus === 'error' ? (
        <View style={styles.permission}>
          <AppText accessibilityRole="alert" style={{ color: palette.danger }}>
            {recipeError ?? 'Le catalogue local ne peut pas être chargé.'}
          </AppText>
          <AppButton label="Réessayer" onPress={() => void loadRecipes()} />
        </View>
      ) : null}
      {hasPermission && recipeStatus === 'success' && recipes.length > 0 ? (
        <View style={styles.scanner}>
          {isFocused ? (
            <CodeScanner
              style={StyleSheet.absoluteFill}
              isActive={isFocused}
              barcodeFormats={['qr-code']}
              onBarcodeScanned={handleScan}
              onError={error =>
                setPermissionError(`Le scanner a rencontré une erreur : ${error.message}`)
              }
            />
          ) : null}
          <View pointerEvents="none" style={styles.target}>
            <View style={[styles.corner, styles.topLeft, { borderColor: palette.primary }]} />
            <View style={[styles.corner, styles.topRight, { borderColor: palette.primary }]} />
            <View style={[styles.corner, styles.bottomLeft, { borderColor: palette.primary }]} />
            <View style={[styles.corner, styles.bottomRight, { borderColor: palette.primary }]} />
          </View>
        </View>
      ) : (
        <View style={styles.permission}>
          <AppText style={styles.cameraEmoji}>📷</AppText>
          <AppText variant="title">Accès caméra requis</AppText>
          <AppText muted style={styles.explanation}>
            CookNote utilise la caméra uniquement lorsque tu ouvres le scanner.
          </AppText>
          {permissionError ? (
            <AppText accessibilityRole="alert" style={{ color: palette.danger }}>
              {permissionError}
            </AppText>
          ) : null}
          <AppButton label="Autoriser la caméra" onPress={requestCameraPermission} />
          <Pressable onPress={() => void Linking.openSettings()}>
            <AppText style={{ color: palette.primary }}>Ouvrir les paramètres du téléphone</AppText>
          </Pressable>
        </View>
      )}
      {permissionError && hasPermission ? (
        <AppText accessibilityRole="alert" style={{ color: palette.danger }}>
          {permissionError}
        </AppText>
      ) : null}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  layout: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  scanner: {
    flex: 1,
    minHeight: 280,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#171412',
  },
  target: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderWidth: 4,
  },
  topLeft: {
    top: '25%',
    left: '16%',
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderTopLeftRadius: 8,
  },
  topRight: {
    top: '25%',
    right: '16%',
    borderLeftWidth: 0,
    borderBottomWidth: 0,
    borderTopRightRadius: 8,
  },
  bottomLeft: {
    bottom: '25%',
    left: '16%',
    borderRightWidth: 0,
    borderTopWidth: 0,
    borderBottomLeftRadius: 8,
  },
  bottomRight: {
    bottom: '25%',
    right: '16%',
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderBottomRightRadius: 8,
  },
  permission: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  cameraEmoji: {
    fontSize: 58,
  },
  explanation: {
    textAlign: 'center',
  },
});
