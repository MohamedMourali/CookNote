import RNFS from 'react-native-fs';
import type { ImagePickerResponse } from 'react-native-image-picker';
import { createId } from '../utils/formatters';

const photosDirectory = `${RNFS.DocumentDirectoryPath}/CookNote/photos`;

async function ensurePhotosDirectory(): Promise<void> {
  const exists = await RNFS.exists(photosDirectory);
  if (!exists) {
    await RNFS.mkdir(photosDirectory);
  }
}

function photoPath(extension = 'jpg'): string {
  return `${photosDirectory}/${createId('photo')}.${extension}`;
}

export async function persistPickedPhoto(
  response: ImagePickerResponse,
): Promise<string> {
  if (response.didCancel) {
    throw new Error('Sélection de photo annulée.');
  }
  if (response.errorCode) {
    throw new Error(response.errorMessage ?? 'La galerie n’a pas pu être ouverte.');
  }

  const asset = response.assets?.[0];
  if (!asset) {
    throw new Error('Aucune photo n’a été sélectionnée.');
  }

  await ensurePhotosDirectory();
  const extension = asset.type?.split('/')[1]?.replace('jpeg', 'jpg') ?? 'jpg';
  const destination = photoPath(extension);

  if (asset.base64) {
    await RNFS.writeFile(destination, asset.base64, 'base64');
  } else if (asset.uri) {
    const sourcePath = asset.uri.startsWith('file://')
      ? asset.uri.slice('file://'.length)
      : asset.uri;
    await RNFS.copyFile(sourcePath, destination);
  } else {
    throw new Error('La galerie n’a pas fourni de fichier image exploitable.');
  }

  return `file://${destination}`;
}

export async function persistCameraPhoto(sourcePath: string): Promise<string> {
  if (!sourcePath.trim()) {
    throw new Error('La caméra n’a retourné aucun fichier image.');
  }

  await ensurePhotosDirectory();
  const destination = photoPath();
  await RNFS.copyFile(sourcePath, destination);
  return `file://${destination}`;
}
