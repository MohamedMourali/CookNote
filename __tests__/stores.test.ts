const mockStorage = new Map<string, string>();

jest.mock('react-native-mmkv', () => ({
  createMMKV: () => ({
    getString: (key: string) => mockStorage.get(key),
    set: (key: string, value: string) => mockStorage.set(key, value),
    remove: (key: string) => mockStorage.delete(key),
  }),
}));

jest.mock('react-native-quick-crypto', () => ({
  randomBytes: () => ({ toString: () => 'test-salt' }),
  pbkdf2: (
    password: string,
    salt: string,
    _iterations: number,
    _keyLength: number,
    _digest: string,
    callback: (error: Error | null, derivedKey: Uint8Array) => void,
  ) => {
    const bytes = Array.from(`${password}:${salt}`, character =>
      character.charCodeAt(0),
    );
    callback(null, new Uint8Array(bytes));
  },
}));

import type { Ingredient, RecipeInput } from '../src/types';
import { useAuthStore } from '../src/store/useAuthStore';
import { useFavoritesStore } from '../src/store/useFavoritesStore';
import { useJournalStore } from '../src/store/useJournalStore';
import { useRecipesStore } from '../src/store/useRecipesStore';
import { getShoppingCounts, useShoppingStore } from '../src/store/useShoppingStore';

const recipeInput: RecipeInput = {
  title: 'Soupe maison',
  description: 'Une soupe simple.',
  category: 'entree',
  difficulty: 'facile',
  durationMin: 25,
  servings: 2,
  image: '🥣',
  ingredients: [{ name: 'Carotte', quantity: 2, unit: 'pièces' }],
  steps: ['Couper les légumes.', 'Les faire cuire.'],
  vegetarian: true,
};

beforeEach(() => {
  mockStorage.clear();
  useAuthStore.setState({
    accounts: [],
    user: null,
    hasHydrated: false,
    isLoading: false,
    error: null,
  });
  useFavoritesStore.setState({ ids: [] });
  useRecipesStore.setState({
    recipes: [],
    personalRecipes: [],
    status: 'idle',
    error: null,
  });
  useShoppingStore.setState({ items: [] });
  useJournalStore.setState({ entries: [] });
});

describe('local authentication and profile', () => {
  it('registers, logs in, and never persists a clear-text password', async () => {
    const auth = useAuthStore.getState();
    expect(await auth.register('Camille Martin', 'CAM@example.fr', 'secret123', 'secret123')).toBe(true);

    const persistedAuth = mockStorage.get('cooknote-auth') ?? '';
    expect(persistedAuth).not.toContain('secret123');
    expect(useAuthStore.getState().accounts[0]?.passwordHash).toBeTruthy();

    useAuthStore.getState().logout();
    expect(await useAuthStore.getState().login('cam@example.fr', 'incorrect')).toBe(false);
    expect(await useAuthStore.getState().login('cam@example.fr', 'secret123')).toBe(true);
  });

  it('rejects duplicate accounts and invalid profile changes', async () => {
    await useAuthStore.getState().register(
      'Camille Martin',
      'cam@example.fr',
      'secret123',
      'secret123',
    );
    await useAuthStore.getState().register(
      'Autre personne',
      'cam@example.fr',
      'secret456',
      'secret456',
    );
    expect(useAuthStore.getState().error).toContain('existe déjà');

    expect(
      useAuthStore.getState().updateProfile('C', 'cam@example.fr'),
    ).toBe(false);
    expect(useAuthStore.getState().user?.name).toBe('Camille Martin');
  });

  it('persists valid profile updates to the account and active session', async () => {
    await useAuthStore.getState().register(
      'Camille Martin',
      'cam@example.fr',
      'secret123',
      'secret123',
    );

    expect(
      useAuthStore.getState().updateProfile('Camille Cuisine', 'new@example.fr'),
    ).toBe(true);
    expect(useAuthStore.getState().user?.email).toBe('new@example.fr');
    expect(useAuthStore.getState().accounts[0]?.name).toBe('Camille Cuisine');
    expect(mockStorage.get('cooknote-auth')).toContain('new@example.fr');
  });
});

describe('personal recipes and favorites', () => {
  it('creates, updates, and deletes only recipes owned by the requesting user', () => {
    const store = useRecipesStore.getState();
    const id = store.addPersonalRecipe(recipeInput, 'user-1');

    expect(
      useRecipesStore.getState().updatePersonalRecipe(id, recipeInput, 'user-2'),
    ).toBe(false);
    expect(
      useRecipesStore.getState().updatePersonalRecipe(
        id,
        { ...recipeInput, title: 'Soupe modifiée' },
        'user-1',
      ),
    ).toBe(true);
    expect(useRecipesStore.getState().personalRecipes[0]?.title).toBe(
      'Soupe modifiée',
    );
    expect(useRecipesStore.getState().deletePersonalRecipe(id, 'user-2')).toBe(
      false,
    );
    expect(useRecipesStore.getState().deletePersonalRecipe(id, 'user-1')).toBe(
      true,
    );
  });

  it('toggles favorites and persists their identifiers', () => {
    useFavoritesStore.getState().toggleFavorite('recipe-1');
    expect(useFavoritesStore.getState().isFavorite('recipe-1')).toBe(true);
    expect(mockStorage.get('cooknote-favorites')).toContain('recipe-1');

    useFavoritesStore.getState().toggleFavorite('recipe-1');
    expect(useFavoritesStore.getState().isFavorite('recipe-1')).toBe(false);
  });
});

describe('shopping and journal persistence', () => {
  it('adds, modifies, checks, and removes shopping items', () => {
    const ingredient: Ingredient = {
      name: 'Tomates',
      quantity: 2,
      unit: 'pièces',
    };
    useShoppingStore.getState().addIngredient(ingredient);
    const item = useShoppingStore.getState().items[0];
    expect(item).toBeDefined();
    if (!item) {
      return;
    }

    expect(
      useShoppingStore.getState().updateItem(item.id, {
        ...ingredient,
        quantity: 4,
      }),
    ).toBe(true);
    useShoppingStore.getState().toggleItem(item.id);
    expect(useShoppingStore.getState().items[0]?.ingredient.quantity).toBe(4);
    expect(getShoppingCounts(useShoppingStore.getState().items)).toEqual({
      checked: 1,
      total: 1,
    });
    expect(mockStorage.get('cooknote-shopping')).toContain('"quantity":4');
    useShoppingStore.getState().removeChecked();
    expect(useShoppingStore.getState().items).toHaveLength(0);
  });

  it('adds, edits, and deletes journal entries with automatic persistence', () => {
    const id = useJournalStore.getState().addEntry({
      recipeId: 'recipe-1',
      recipeTitle: 'Soupe maison',
      date: '2026-12-14T00:00:00.000Z',
      rating: 4,
      comment: 'Très bon.',
    });
    expect(mockStorage.get('cooknote-journal')).toContain('Très bon.');

    expect(
      useJournalStore.getState().updateEntry(id, {
        recipeId: 'recipe-1',
        recipeTitle: 'Soupe maison',
        date: '2026-12-14T00:00:00.000Z',
        rating: 5,
        comment: 'Encore meilleur.',
      }),
    ).toBe(true);
    expect(useJournalStore.getState().entries[0]?.rating).toBe(5);

    useJournalStore.getState().deleteEntry(id);
    expect(useJournalStore.getState().entries).toHaveLength(0);
  });
});
