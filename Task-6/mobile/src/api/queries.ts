import { QueryClient, useQuery } from '@tanstack/react-query';
import { planApi, productsApi, profileApi, recipeApi, shoppingApi } from './endpoints';
import type { SearchParams } from './types';

/** Pobieranie i buforowanie danych z API (TanStack Query). */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
    mutations: { retry: 0 },
  },
});

export const qk = {
  profile: ['profile'] as const,
  mine: ['recipes', 'mine'] as const,
  recipe: (id: number) => ['recipes', 'one', id] as const,
  search: (p: SearchParams) => ['recipes', 'search', p] as const,
  recipes: ['recipes'] as const,
  plan: (from: string, to: string) => ['plan', from, to] as const,
  planAll: ['plan'] as const,
  shopping: ['shopping'] as const,
  preview: (from: string, to: string) => ['shopping-preview', from, to] as const,
  products: ['products'] as const,
};

export const useProfile = (enabled = true) =>
  useQuery({ queryKey: qk.profile, queryFn: profileApi.get, enabled, staleTime: 5 * 60_000 });

export const useMyRecipes = () => useQuery({ queryKey: qk.mine, queryFn: recipeApi.mine });

export const useRecipe = (id: number, enabled = true) =>
  useQuery({ queryKey: qk.recipe(id), queryFn: () => recipeApi.get(id), enabled });

export const useSearch = (p: SearchParams) =>
  useQuery({ queryKey: qk.search(p), queryFn: () => recipeApi.search(p), placeholderData: (prev) => prev });

export const usePlan = (from: string, to: string) =>
  useQuery({ queryKey: qk.plan(from, to), queryFn: () => planApi.list(from, to) });

export const useShopping = () => useQuery({ queryKey: qk.shopping, queryFn: shoppingApi.get });

export const usePreview = (from: string, to: string) =>
  useQuery({ queryKey: qk.preview(from, to), queryFn: () => shoppingApi.preview(from, to), staleTime: 0 });

export const useProducts = () =>
  useQuery({ queryKey: qk.products, queryFn: productsApi.list, staleTime: 10 * 60_000 });

/** Po zmianie przepisów odświeża książkę, wyszukiwanie i plan (nazwy dań). */
export function invalidateRecipes() {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: qk.recipes }),
    queryClient.invalidateQueries({ queryKey: qk.planAll }),
    queryClient.invalidateQueries({ queryKey: qk.products }),
  ]);
}
