import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Ingredient, Recipe, ShoppingItem } from '../types';
import { createId } from '../utils/formatters';
import { scaleQuantity } from '../utils/scaleQuantity';
import { createPersistedStorage } from './storage';

type ShoppingState = {
  items: ShoppingItem[];
  addRecipe: (recipe: Recipe, servings: number) => void;
  addIngredient: (ingredient: Ingredient) => void;
  updateItem: (itemId: string, ingredient: Ingredient) => boolean;
  toggleItem: (itemId: string) => void;
  removeChecked: () => void;
  clearAll: () => void;
  removeItem: (itemId: string) => void;
};

export function getShoppingCounts(items: readonly ShoppingItem[]): {
  checked: number;
  total: number;
} {
  return {
    checked: items.filter(item => item.checked).length,
    total: items.length,
  };
}

export const useShoppingStore = create<ShoppingState>()(
  persist(
    set => ({
      items: [],
      addRecipe: (recipe, servings) => {
        const ingredients = scaleQuantity(
          recipe.ingredients,
          recipe.servings,
          servings,
        );
        set(state => ({
          items: [
            ...state.items,
            ...ingredients.map(ingredient => ({
              id: createId('shop'),
              recipeId: recipe.id,
              recipeTitle: recipe.title,
              ingredient,
              checked: false,
            })),
          ],
        }));
      },
      addIngredient: ingredient =>
        set(state => ({
          items: [
            ...state.items,
            {
              id: createId('shop'),
              recipeId: 'manual',
              recipeTitle: 'Ajout manuel',
              ingredient,
              checked: false,
            },
          ],
        })),
      updateItem: (itemId, ingredient) => {
        let updated = false;
        set(state => ({
          items: state.items.map(item => {
            if (item.id !== itemId) {
              return item;
            }
            updated = true;
            return { ...item, ingredient };
          }),
        }));
        return updated;
      },
      toggleItem: itemId =>
        set(state => ({
          items: state.items.map(item =>
            item.id === itemId ? { ...item, checked: !item.checked } : item,
          ),
        })),
      removeChecked: () =>
        set(state => ({ items: state.items.filter(item => !item.checked) })),
      clearAll: () => set({ items: [] }),
      removeItem: itemId =>
        set(state => ({
          items: state.items.filter(item => item.id !== itemId),
        })),
    }),
    {
      name: 'cooknote-shopping',
      storage: createPersistedStorage(),
    },
  ),
);
