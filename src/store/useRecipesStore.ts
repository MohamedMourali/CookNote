import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { recipeRepository } from '../repositories/recipeRepository';
import type {
  AsyncStatus,
  Category,
  PersonalRecipe,
  Recipe,
  RecipeInput,
} from '../types';
import { createId } from '../utils/formatters';
import { createPersistedStorage } from './storage';

type RecipesState = {
  recipes: Recipe[];
  personalRecipes: PersonalRecipe[];
  status: AsyncStatus;
  error: string | null;
  loadRecipes: () => Promise<void>;
  getRecipe: (id: string) => Recipe | PersonalRecipe | undefined;
  getCategoryRecipes: (category: Category) => Promise<Recipe[]>;
  addPersonalRecipe: (input: RecipeInput, ownerUserId: string) => string;
  updatePersonalRecipe: (
    id: string,
    input: RecipeInput,
    ownerUserId: string,
  ) => boolean;
  deletePersonalRecipe: (id: string, ownerUserId: string) => boolean;
  setRepositoryFailure: (mode: 'never' | 'once' | 'always') => void;
  clearError: () => void;
};

export const useRecipesStore = create<RecipesState>()(
  persist(
    (set, get) => ({
      recipes: [],
      personalRecipes: [],
      status: 'idle',
      error: null,

      loadRecipes: async () => {
        set({ status: 'loading', error: null });
        try {
          const recipes = await recipeRepository.getAll();
          set({ recipes, status: 'success' });
        } catch (error) {
          set({
            status: 'error',
            error:
              error instanceof Error
                ? error.message
                : 'Le catalogue ne peut pas être chargé.',
          });
        }
      },

      getRecipe: id =>
        get().personalRecipes.find(recipe => recipe.id === id) ??
        get().recipes.find(recipe => recipe.id === id),

      getCategoryRecipes: async category => {
        set({ status: 'loading', error: null });
        try {
          const recipes = await recipeRepository.getByCategory(category);
          set({ status: 'success' });
          return recipes;
        } catch (error) {
          set({
            status: 'error',
            error:
              error instanceof Error
                ? error.message
                : 'Cette catégorie ne peut pas être chargée.',
          });
          return [];
        }
      },

      addPersonalRecipe: (input, ownerUserId) => {
        const recipe: PersonalRecipe = {
          ...input,
          id: createId('custom'),
          ownerUserId,
        };
        set(state => ({
          personalRecipes: [recipe, ...state.personalRecipes],
        }));
        return recipe.id;
      },

      updatePersonalRecipe: (id, input, ownerUserId) => {
        const recipe = get().personalRecipes.find(item => item.id === id);
        if (!recipe || recipe.ownerUserId !== ownerUserId) {
          return false;
        }

        set(state => ({
          personalRecipes: state.personalRecipes.map(item =>
            item.id === id ? { ...input, id, ownerUserId } : item,
          ),
        }));
        return true;
      },

      deletePersonalRecipe: (id, ownerUserId) => {
        const recipe = get().personalRecipes.find(item => item.id === id);
        if (!recipe || recipe.ownerUserId !== ownerUserId) {
          return false;
        }

        set(state => ({
          personalRecipes: state.personalRecipes.filter(item => item.id !== id),
        }));
        return true;
      },

      setRepositoryFailure: mode => recipeRepository.setFailureMode(mode),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'cooknote-recipes',
      storage: createPersistedStorage(),
      partialize: state => ({ personalRecipes: state.personalRecipes }),
    },
  ),
);
