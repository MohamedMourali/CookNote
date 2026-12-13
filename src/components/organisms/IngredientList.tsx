import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { Ingredient } from '../../types';
import { IngredientItem } from '../molecules/IngredientItem';
import { AppText } from '../atoms/AppText';

type IngredientListProps = {
  ingredients: Ingredient[];
  checkedIds?: ReadonlySet<string>;
  onToggle?: (ingredientId: string) => void;
};

export function IngredientList({
  ingredients,
  checkedIds,
  onToggle,
}: IngredientListProps) {
  return (
    <View style={styles.container}>
      {ingredients.map((ingredient, index) => {
        const key = `${ingredient.name}-${index}`;
        return (
          <View key={key} style={styles.row}>
            <IngredientItem
              ingredient={ingredient}
              checked={checkedIds?.has(key)}
              onToggle={onToggle ? () => onToggle(key) : undefined}
            />
            {index < ingredients.length - 1 ? (
              <View style={styles.separator} />
            ) : null}
          </View>
        );
      })}
      {ingredients.length === 0 ? (
        <AppText muted>Aucun ingrédient renseigné.</AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 2,
  },
  row: {
    gap: 3,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 34,
    backgroundColor: '#E9DED2',
  },
});
