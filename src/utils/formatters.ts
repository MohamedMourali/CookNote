import type { Category, Difficulty, Ingredient } from '../types';

const categoryLabels: Record<Category, string> = {
  entree: 'Entrées',
  plat: 'Plats',
  dessert: 'Desserts',
  boisson: 'Boissons',
  snack: 'Snacks',
};

const difficultyLabels: Record<Difficulty, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};

export function formatCategory(category: Category): string {
  return categoryLabels[category];
}

export function formatDifficulty(difficulty: Difficulty): string {
  return difficultyLabels[difficulty];
}

export function formatQuantity(ingredient: Ingredient): string {
  const quantity = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 2,
  }).format(ingredient.quantity);

  return [quantity, ingredient.unit, ingredient.name]
    .filter(part => part.length > 0)
    .join(' ');
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}
