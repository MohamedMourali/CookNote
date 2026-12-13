import type { Ingredient } from '../types';

export function scaleQuantity(
  ingredients: readonly Ingredient[],
  originalServings: number,
  newServings: number,
): Ingredient[] {
  if (
    !Number.isFinite(originalServings) ||
    !Number.isFinite(newServings) ||
    originalServings <= 0 ||
    newServings <= 0
  ) {
    throw new RangeError('Le nombre de portions doit être supérieur à zéro.');
  }

  const ratio = newServings / originalServings;

  return ingredients.map(ingredient => ({
    ...ingredient,
    quantity: Math.round(ingredient.quantity * ratio * 100) / 100,
  }));
}
