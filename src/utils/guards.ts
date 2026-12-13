import type {
  Category,
  Difficulty,
  Ingredient,
  Recipe,
} from '../types';

const categories: readonly Category[] = [
  'entree',
  'plat',
  'dessert',
  'boisson',
  'snack',
];

const difficulties: readonly Difficulty[] = [
  'facile',
  'moyen',
  'difficile',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isIngredient(value: unknown): value is Ingredient {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    typeof value.quantity === 'number' &&
    Number.isFinite(value.quantity) &&
    value.quantity >= 0 &&
    typeof value.unit === 'string'
  );
}

export function isRecipe(value: unknown): value is Recipe {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.title === 'string' &&
    value.title.trim().length > 0 &&
    typeof value.description === 'string' &&
    categories.some(category => category === value.category) &&
    difficulties.some(difficulty => difficulty === value.difficulty) &&
    typeof value.durationMin === 'number' &&
    Number.isInteger(value.durationMin) &&
    value.durationMin > 0 &&
    typeof value.servings === 'number' &&
    Number.isInteger(value.servings) &&
    value.servings > 0 &&
    typeof value.image === 'string' &&
    Array.isArray(value.ingredients) &&
    value.ingredients.length > 0 &&
    value.ingredients.every(isIngredient) &&
    Array.isArray(value.steps) &&
    value.steps.length > 0 &&
    value.steps.every(
      (step): step is string =>
        typeof step === 'string' && step.trim().length > 0,
    ) &&
    typeof value.vegetarian === 'boolean'
  );
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function parseCookNoteRecipeId(value: string): string | null {
  const match = /^cooknote:\/\/recipe\/([a-zA-Z0-9-]+)\/?$/.exec(value.trim());
  return match?.[1] ?? null;
}
