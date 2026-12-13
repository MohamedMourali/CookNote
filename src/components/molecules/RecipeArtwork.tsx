import React from 'react';
import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

type RecipeArtworkProps = {
  image: string;
  style?: StyleProp<ViewStyle>;
  emojiSize?: number;
};

export function RecipeArtwork({
  image,
  style,
  emojiSize = 56,
}: RecipeArtworkProps) {
  const { palette } = useTheme();
  const isLocalImage = image.startsWith('file://');

  return (
    <View style={[styles.container, { backgroundColor: palette.surfaceMuted }, style]}>
      {isLocalImage ? (
        <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
      ) : (
        <Text style={{ fontSize: emojiSize }}>{image}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
