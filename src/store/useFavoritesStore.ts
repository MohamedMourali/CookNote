import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createPersistedStorage } from './storage';

type FavoritesState = {
  ids: string[];
  toggleFavorite: (recipeId: string) => void;
  isFavorite: (recipeId: string) => boolean;
  removeFavorite: (recipeId: string) => void;
};

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggleFavorite: recipeId => {
        set(state => ({
          ids: state.ids.includes(recipeId)
            ? state.ids.filter(id => id !== recipeId)
            : [...state.ids, recipeId],
        }));
      },
      isFavorite: recipeId => get().ids.includes(recipeId),
      removeFavorite: recipeId =>
        set(state => ({ ids: state.ids.filter(id => id !== recipeId) })),
    }),
    {
      name: 'cooknote-favorites',
      storage: createPersistedStorage(),
    },
  ),
);
