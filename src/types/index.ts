export type Category =
  | 'entree'
  | 'plat'
  | 'dessert'
  | 'boisson'
  | 'snack';

export type Difficulty = 'facile' | 'moyen' | 'difficile';

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export type Ingredient = {
  name: string;
  quantity: number;
  unit: string;
};

export type Recipe = {
  id: string;
  title: string;
  description: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: number;
  servings: number;
  image: string;
  ingredients: Ingredient[];
  steps: string[];
  vegetarian: boolean;
};

export type RecipeInput = Omit<Recipe, 'id'>;

export type PersonalRecipe = Recipe & {
  ownerUserId: string;
};

export type UserAccount = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
};

export type AuthUser = Pick<UserAccount, 'id' | 'name' | 'email'>;

export type ShoppingItem = {
  id: string;
  recipeId: string;
  recipeTitle: string;
  ingredient: Ingredient;
  checked: boolean;
};

export type JournalEntry = {
  id: string;
  recipeId: string;
  recipeTitle: string;
  photoUri?: string;
  date: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
};

export type ThemeMode = 'light' | 'dark' | 'system';
