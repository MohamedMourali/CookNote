import React, { useEffect, useState } from 'react';
import {
  AppState,
  Linking,
  StyleSheet,
  View,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  usePhotoOutput,
} from 'react-native-vision-camera';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '../../components/atoms/AppButton';
import { AppText } from '../../components/atoms/AppText';
import { AppLayout } from '../../components/templates/AppLayout';
import type { RootStackParamList } from '../../navigation/types';
import { useMediaStore } from '../../store/useMediaStore';
import { useTheme } from '../../theme/ThemeContext';
import { persistCameraPhoto } from '../../services/photoStorage';

type Props = NativeStackScreenProps<RootStackParamList, 'Camera'>;

export function CameraScreen({ route, navigation }: Props) {
  const { palette } = useTheme();
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const photoOutput = usePhotoOutput({ containerFormat: 'jpeg', quality: 0.88 });
  const setPendingPhoto = useMediaStore(state => state.setPendingPhoto);
  const [isActive, setIsActive] = useState(AppState.currentState === 'active');
  const [isConfigured, setIsConfigured] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      setIsActive(state === 'active');
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!hasPermission) {
      void requestPermission().then(granted => {
        if (!granted) {
          setError('La permission caméra est nécessaire pour prendre une photo.');
        }
      }).catch(permissionError => {
        setError(
          permissionError instanceof Error
            ? permissionError.message
            : 'La permission caméra n’a pas pu être demandée.',
        );
      });
    }
  }, [hasPermission, requestPermission]);

  const openSettings = async () => {
    try {
      await Linking.openSettings();
    } catch (settingsError) {
      setError(
        settingsError instanceof Error
          ? settingsError.message
          : 'Les paramètres du téléphone ne peuvent pas être ouverts.',
      );
    }
  };

  const takePhoto = async () => {
    setIsCapturing(true);
    setError(null);
    try {
      const photoFile = await photoOutput.capturePhotoToFile(
        { flashMode: 'off' },
        {},
      );
      const photoUri = await persistCameraPhoto(photoFile.filePath);
      setPendingPhoto({ target: route.params.target, uri: photoUri });
      navigation.goBack();
    } catch (captureError) {
      setError(
        captureError instanceof Error
          ? captureError.message
          : 'La photo n’a pas pu être prise.',
      );
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <AppLayout
      title="Prendre une photo"
      subtitle="La photo sera enregistrée dans CookNote."
      onBackPress={() => navigation.goBack()}
      scroll={false}
      contentStyle={styles.layout}
    >
      {hasPermission && device ? (
        <View style={styles.cameraFrame}>
          <Camera
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={isActive}
            outputs={[photoOutput]}
            onConfigured={() => setIsConfigured(true)}
            onError={cameraError => setError(cameraError.message)}
          />
          <View pointerEvents="none" style={styles.cameraHint}>
            <AppText weight="700" style={styles.hintText}>
              Cadre ton plat
            </AppText>
          </View>
        </View>
      ) : (
        <View style={styles.permission}>
          <AppText style={styles.cameraEmoji}>📷</AppText>
          <AppText variant="title">
            {hasPermission ? 'Caméra indisponible' : 'Accès caméra requis'}
          </AppText>
          <AppText muted style={styles.permissionText}>
            {hasPermission
              ? 'Aucune caméra arrière compatible n’a été détectée.'
              : 'Autorise CookNote à utiliser la caméra pour immortaliser tes plats.'}
          </AppText>
          {!hasPermission ? (
            <AppButton
              label="Réessayer"
              onPress={() =>
                void requestPermission()
                  .then(granted =>
                    setError(
                      granted
                        ? null
                        : 'La permission caméra est nécessaire pour prendre une photo.',
                    ),
                  )
                  .catch(requestError =>
                    setError(
                      requestError instanceof Error
                        ? requestError.message
                        : 'La permission caméra n’a pas pu être demandée.',
                    ),
                  )
              }
            />
          ) : null}
          <AppButton
            label="Ouvrir les paramètres"
            variant="secondary"
            onPress={() => void openSettings()}
          />
        </View>
      )}
      {error ? (
        <AppText accessibilityRole="alert" style={{ color: palette.danger }}>
          {error}
        </AppText>
      ) : null}
      {hasPermission && device ? (
        <AppButton
          label="Prendre la photo"
          loading={isCapturing}
          disabled={!isConfigured}
          onPress={takePhoto}
        />
      ) : null}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  layout: {
    flex: 1,
    gap: 14,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  cameraFrame: {
    flex: 1,
    minHeight: 300,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#171412',
  },
  cameraHint: {
    position: 'absolute',
    top: 16,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.42)',
  },
  hintText: {
    color: '#FFFFFF',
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
  permissionText: {
    textAlign: 'center',
  },
});
