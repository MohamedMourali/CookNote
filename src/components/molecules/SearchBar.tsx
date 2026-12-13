import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

type SearchBarProps = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
};

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Recette ou ingrédient…',
}: SearchBarProps) {
  const { palette } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <TextInput
        accessibilityLabel="Rechercher une recette ou un ingrédient"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.textSecondary}
        returnKeyType="search"
        style={[styles.input, { color: palette.text }]}
      />
      <View style={[styles.searchDot, { backgroundColor: palette.primary }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 12,
  },
  searchDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
