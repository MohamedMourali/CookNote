import type { Category, JournalEntry, RecipeInput } from '../types';

export type RootStackParamList = {
  Auth: undefined;
  MainTabs: undefined;
  Category: { category: Category };
  RecipeDetail: { recipeId: string };
  RecipeForm: { recipeId?: string };
  JournalForm: { entryId?: string; recipeId?: string };
  JournalDetail: { entryId: string };
  Profile: undefined;
  Camera: { target: 'recipe' | 'journal' };
  QRScanner: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Discover: undefined;
  MyRecipes: undefined;
  Shopping: undefined;
  Journal: undefined;
};

export type RecipeFormRoute = {
  initialRecipe?: RecipeInput;
  recipeId?: string;
};

export type JournalFormRoute = {
  initialEntry?: JournalEntry;
  entryId?: string;
};
