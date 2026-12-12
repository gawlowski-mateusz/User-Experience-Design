import { Platform } from 'react-native';
import { API_URL, api } from './client';
import type {
  AuthResponse,
  CopyResult,
  FromRecipeResult,
  PlanAddResult,
  PlanEntry,
  PlanMoveResult,
  Products,
  Profile,
  Recipe,
  RecipeInput,
  RecipeSummary,
  SearchParams,
  ShoppingList,
  ShoppingPreview,
} from './types';

/* ------------------------------------------------------------------ konto */

export const authApi = {
  register: (email: string, password: string) =>
    api<AuthResponse>('/api/auth/register', { method: 'POST', body: { email, password }, auth: false }),
  login: (email: string, password: string) =>
    api<AuthResponse>('/api/auth/login', { method: 'POST', body: { email, password }, auth: false }),
  forgotPassword: (email: string) =>
    api<{ message: string }>('/api/auth/forgot-password', { method: 'POST', body: { email }, auth: false }),
  resetPassword: (email: string, code: string, newPassword: string) =>
    api<AuthResponse>('/api/auth/reset-password', {
      method: 'POST',
      body: { email, code, newPassword },
      auth: false,
    }),
};

export const profileApi = {
  get: () => api<Profile>('/api/profile'),
  update: (patch: Partial<Omit<Profile, 'email' | 'displayName'>>) =>
    api<Profile>('/api/profile', { method: 'PUT', body: patch }),
};

/* ------------------------------------------------------------------ przepisy */

function searchQuery(p: SearchParams): string {
  const qs: string[] = [];
  const add = (k: string, v: string | number | null | undefined) => {
    if (v !== undefined && v !== null && v !== '') qs.push(`${k}=${encodeURIComponent(String(v))}`);
  };
  add('q', p.q?.trim());
  if (p.ingredients?.length) add('ingredients', p.ingredients.join(','));
  add('scope', p.scope ?? 'ALL');
  add('maxTime', p.maxTime);
  add('maxKcal', p.maxKcal);
  add('minProtein', p.minProtein);
  add('category', p.category);
  return qs.join('&');
}

export const recipeApi = {
  mine: () => api<RecipeSummary[]>('/api/recipes'),
  search: (p: SearchParams) => api<RecipeSummary[]>(`/api/recipes/search?${searchQuery(p)}`),
  get: (id: number) => api<Recipe>(`/api/recipes/${id}`),
  create: (input: RecipeInput) => api<Recipe>('/api/recipes', { method: 'POST', body: input }),
  update: (id: number, input: RecipeInput) => api<Recipe>(`/api/recipes/${id}`, { method: 'PUT', body: input }),
  remove: (id: number) => api<void>(`/api/recipes/${id}`, { method: 'DELETE' }),
  restore: (id: number) => api<Recipe>(`/api/recipes/${id}/restore`, { method: 'POST' }),
  favorite: (id: number, favorite: boolean) =>
    api<Recipe>(`/api/recipes/${id}/favorite`, { method: 'PATCH', body: { favorite } }),
  copy: (id: number) => api<CopyResult>(`/api/recipes/${id}/copy`, { method: 'POST' }),
  async uploadPhoto(id: number, uri: string, mimeType = 'image/jpeg') {
    const form = new FormData();
    if (Platform.OS === 'web') {
      const blob = await (await fetch(uri)).blob();
      form.append('file', blob, 'zdjecie.jpg');
    } else {
      // React Native przyjmuje opis pliku { uri, name, type } jako wartość pola formularza.
      form.append('file', { uri, name: 'zdjecie.jpg', type: mimeType } as unknown as Blob);
    }
    return api<Recipe>(`/api/recipes/${id}/photo`, { method: 'PUT', form });
  },
  deletePhoto: (id: number) => api<Recipe>(`/api/recipes/${id}/photo`, { method: 'DELETE' }),
  photoUrl: (id: number, version: number) => `${API_URL}/api/recipes/${id}/photo?v=${version}`,
};

/* ------------------------------------------------------------------ plan */

export const planApi = {
  list: (from: string, to: string) => api<PlanEntry[]>(`/api/plan?from=${from}&to=${to}`),
  add: (date: string, mealType: string, recipeId: number) =>
    api<PlanAddResult>('/api/plan', { method: 'POST', body: { date, mealType, recipeId } }),
  update: (id: number, change: { date?: string; mealType?: string; recipeId?: number }) =>
    api<PlanMoveResult>(`/api/plan/${id}`, { method: 'PUT', body: change }),
  remove: (id: number) => api<void>(`/api/plan/${id}`, { method: 'DELETE' }),
};

/* ------------------------------------------------------------------ zakupy */

export const shoppingApi = {
  get: () => api<ShoppingList>('/api/shopping'),
  preview: (from: string, to: string) => api<ShoppingPreview>(`/api/shopping/preview?from=${from}&to=${to}`),
  fromPlan: (from: string, to: string, exclude: string[], mode: 'REPLACE' | 'APPEND') =>
    api<ShoppingList>('/api/shopping/from-plan', { method: 'POST', body: { from, to, exclude, mode } }),
  fromRecipe: (recipeId: number, ingredientIndex?: number) =>
    api<FromRecipeResult>('/api/shopping/from-recipe', { method: 'POST', body: { recipeId, ingredientIndex } }),
  addItem: (name: string) => api<ShoppingList>('/api/shopping/items', { method: 'POST', body: { name } }),
  check: (id: number, checked: boolean) =>
    api<ShoppingList>(`/api/shopping/items/${id}`, { method: 'PATCH', body: { checked } }),
  removeItem: (id: number) => api<ShoppingList>(`/api/shopping/items/${id}`, { method: 'DELETE' }),
  clear: () => api<ShoppingList>('/api/shopping', { method: 'DELETE' }),
  /** Przywraca zapamiętany stan listy („Cofnij”). */
  restore: (list: ShoppingList) =>
    api<ShoppingList>('/api/shopping', {
      method: 'PUT',
      body: {
        planFrom: list.planFrom ?? null,
        planTo: list.planTo ?? null,
        items: list.items.map((i) => ({
          name: i.name,
          department: i.department,
          amounts: i.amounts,
          sources: i.sources,
          checked: i.checked,
        })),
      },
    }),
};

export const productsApi = {
  list: () => api<Products>('/api/products'),
};
