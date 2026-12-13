import recipeData from '../../assets/data/recipes.json';
import type { Category, Recipe } from '../types';
import { isRecipe } from '../utils/guards';

const recipes: readonly Recipe[] = (() => {
  const values: unknown[] = recipeData;

  if (!values.every(isRecipe)) {
    throw new Error('Le catalogue local contient une recette invalide.');
  }

  return values;
})();

let failureMode: 'never' | 'once' | 'always' = 'never';

function delay(milliseconds: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

async function prepareRequest(): Promise<void> {
  await delay(300 + Math.floor(Math.random() * 501));

  if (failureMode === 'once') {
    failureMode = 'never';
    throw new Error('Le catalogue est momentanément indisponible.');
  }

  if (failureMode === 'always') {
    throw new Error('Le catalogue est momentanément indisponible.');
  }
}

export const recipeRepository = {
  getAll: async (): Promise<Recipe[]> => {
    await prepareRequest();
    return [...recipes];
  },

  getById: async (id: string): Promise<Recipe | null> => {
    await prepareRequest();
    return recipes.find(recipe => recipe.id === id) ?? null;
  },

  getByCategory: async (category: Category): Promise<Recipe[]> => {
    await prepareRequest();
    return recipes.filter(recipe => recipe.category === category);
  },

  search: async (query: string): Promise<Recipe[]> => {
    await prepareRequest();
    const normalizedQuery = query.trim().toLocaleLowerCase('fr-FR');

    if (normalizedQuery.length === 0) {
      return [...recipes];
    }

    return recipes.filter(recipe => {
      const titleMatches = recipe.title
        .toLocaleLowerCase('fr-FR')
        .includes(normalizedQuery);
      const ingredientMatches = recipe.ingredients.some(ingredient =>
        ingredient.name.toLocaleLowerCase('fr-FR').includes(normalizedQuery),
      );

      return titleMatches || ingredientMatches;
    });
  },

  getRandom: async (): Promise<Recipe> => {
    await prepareRequest();
    const recipe = recipes[Math.floor(Math.random() * recipes.length)];

    if (!recipe) {
      throw new Error('Aucune recette disponible.');
    }

    return recipe;
  },

  setFailureMode: (mode: 'never' | 'once' | 'always'): void => {
    failureMode = mode;
  },
};
