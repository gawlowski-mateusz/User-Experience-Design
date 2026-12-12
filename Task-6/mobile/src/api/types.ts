/** Typy danych zwracanych przez REST API (Spring Boot). Pola z wartością null są pomijane w JSON. */

export type Category = 'SNIADANIE' | 'ZUPA' | 'OBIAD' | 'DESER' | 'KOLACJA';
export type Visibility = 'PRIVATE' | 'PUBLIC';

export const CATEGORIES: Category[] = ['SNIADANIE', 'ZUPA', 'OBIAD', 'DESER', 'KOLACJA'];

export const CATEGORY_LABEL: Record<Category, string> = {
  SNIADANIE: 'Śniadanie',
  ZUPA: 'Zupa',
  OBIAD: 'Obiad',
  DESER: 'Deser',
  KOLACJA: 'Kolacja',
};

/** Nazwy „przekładek” w książce przepisów (liczba mnoga). */
export const CATEGORY_TAB: Record<Category, string> = {
  SNIADANIE: 'Śniadania',
  ZUPA: 'Zupy',
  OBIAD: 'Obiady',
  DESER: 'Desery',
  KOLACJA: 'Kolacje',
};

export const MEAL_TYPES = ['Śniadanie', 'Drugie śniadanie', 'Obiad', 'Podwieczorek', 'Kolacja'] as const;

export interface Ingredient {
  quantity?: number | null;
  unit?: string | null;
  name: string;
  department?: number | null;
}

export interface Step {
  text: string;
  timerMinutes?: number | null;
  ingredientRefs?: number[] | null;
}

export interface Recipe {
  id: number;
  name: string;
  category: Category;
  timeMinutes?: number;
  servings?: number;
  kcal?: number;
  protein?: number;
  fat?: number;
  carbs?: number;
  visibility: Visibility;
  favorite: boolean;
  mine: boolean;
  author: string;
  copiedFromAuthor?: string;
  myCopyId?: number;
  hasPhoto: boolean;
  photoVersion: number;
  ingredients: Ingredient[];
  steps: Step[];
  createdAt: string;
  updatedAt: string;
}

export interface RecipeSummary {
  id: number;
  name: string;
  category: Category;
  timeMinutes?: number;
  kcal?: number;
  protein?: number;
  favorite: boolean;
  mine: boolean;
  author: string;
  hasPhoto: boolean;
  photoVersion: number;
  createdAt: string;
}

export interface RecipeInput {
  name: string;
  category: Category;
  timeMinutes?: number | null;
  servings?: number | null;
  kcal?: number | null;
  protein?: number | null;
  fat?: number | null;
  carbs?: number | null;
  visibility: Visibility;
  ingredients: Ingredient[];
  steps: Step[];
}

export interface CopyResult {
  recipe: Recipe;
  created: boolean;
}

export interface PlanEntry {
  id: number;
  date: string;
  mealType: string;
  recipeId: number;
  recipeName?: string;
  recipeAvailable: boolean;
}

export interface PlanAddResult {
  entry: PlanEntry;
  replaced?: PlanEntry;
  copiedToBook: boolean;
}

export interface PlanMoveResult {
  entry: PlanEntry;
  swapped?: PlanEntry;
}

export interface Amount {
  value?: number | null;
  unit?: string | null;
}

export interface ShoppingItem {
  id?: number;
  name: string;
  department: number;
  quantityText: string;
  amounts: Amount[];
  sources: string[];
  checked: boolean;
}

export interface ShoppingList {
  planFrom?: string;
  planTo?: string;
  items: ShoppingItem[];
  checkedCount: number;
}

export interface ShoppingPreview {
  from: string;
  to: string;
  meals: number;
  items: ShoppingItem[];
}

export interface FromRecipeResult {
  list: ShoppingList;
  added: number;
  copiedToBook: boolean;
  recipeId: number;
}

export type FontScale = 'STANDARD' | 'LARGE';
export type ThemeMode = 'SYSTEM' | 'LIGHT' | 'DARK';

export interface Profile {
  email: string;
  displayName: string;
  mealTypes: string[];
  mealTypesConfigured: boolean;
  fontScale: FontScale;
  theme: ThemeMode;
}

export interface AuthResponse {
  token: string;
  email: string;
  displayName: string;
}

export interface Products {
  departments: string[];
  products: { name: string; department: number }[];
}

export type SearchScope = 'ALL' | 'MINE' | 'OTHERS';

export interface SearchParams {
  q?: string;
  ingredients?: string[];
  scope?: SearchScope;
  maxTime?: number | null;
  maxKcal?: number | null;
  minProtein?: number | null;
  category?: Category | null;
}
