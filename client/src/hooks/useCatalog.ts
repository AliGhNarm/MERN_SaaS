import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import type { Category, EventPackage, InventoryItem } from '@/types';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const data = await apiRequest<{ categories: Category[] }>('/api/catalog/categories');
      return data.categories;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useCatalogItems(params: {
  categoryId?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
}) {
  const qs = new URLSearchParams();
  if (params.categoryId) qs.set('categoryId', params.categoryId);
  if (params.search) qs.set('search', params.search);
  if (params.startDate) qs.set('startDate', params.startDate);
  if (params.endDate) qs.set('endDate', params.endDate);

  return useQuery({
    queryKey: ['catalog-items', params],
    queryFn: async () => {
      const data = await apiRequest<{ items: InventoryItem[] }>(
        `/api/catalog/items${qs.toString() ? `?${qs.toString()}` : ''}`
      );
      return data.items;
    },
  });
}

export function usePackages(dates?: { startDate?: string; endDate?: string }) {
  const qs = new URLSearchParams();
  if (dates?.startDate) qs.set('startDate', dates.startDate);
  if (dates?.endDate) qs.set('endDate', dates.endDate);

  return useQuery({
    queryKey: ['packages', dates],
    queryFn: async () => {
      const data = await apiRequest<{ packages: EventPackage[] }>(
        `/api/catalog/packages${qs.toString() ? `?${qs.toString()}` : ''}`
      );
      return data.packages;
    },
  });
}
