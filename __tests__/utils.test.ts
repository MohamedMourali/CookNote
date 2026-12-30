import recipes from '../assets/data/recipes.json';
import type { Ingredient } from '../src/types';
import {
  isEmail,
  isRecipe,
  parseCookNoteRecipeId,
} from '../src/utils/guards';
import { scaleQuantity } from '../src/utils/scaleQuantity';

describe('scaleQuantity', () => {
  const ingredients: Ingredient[] = [
    { name: 'Farine', quantity: 100, unit: 'g' },
    { name: 'Œuf', quantity: 1, unit: 'pièce' },
  ];

  it('adapts recipe quantities and rounds to two decimal places', () => {
    expect(scaleQuantity(ingredients, 3, 2)).toEqual([
      { name: 'Farine', quantity: 66.67, unit: 'g' },
      { name: 'Œuf', quantity: 0.67, unit: 'pièce' },
    ]);
    expect(ingredients[0]?.quantity).toBe(100);
  });

  it('rejects invalid serving counts', () => {
    expect(() => scaleQuantity(ingredients, 0, 2)).toThrow(RangeError);
    expect(() => scaleQuantity(ingredients, 2, Number.NaN)).toThrow(RangeError);
  });
});

describe('local data validation', () => {
  it('accepts all recipes in the bundled catalogue', () => {
    expect(recipes).toHaveLength(20);
    expect(recipes.every(isRecipe)).toBe(true);
  });

  it('accepts valid e-mails and CookNote recipe links only', () => {
    expect(isEmail('  cuisine@example.fr  ')).toBe(true);
    expect(isEmail('not-an-email')).toBe(false);
    expect(parseCookNoteRecipeId('cooknote://recipe/soupe-01')).toBe(
      'soupe-01',
    );
    expect(parseCookNoteRecipeId('https://example.fr/recipe/soupe-01')).toBeNull();
  });
});
