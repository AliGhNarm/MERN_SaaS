import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import type {
  AdminAnalytics,
  AdminClientProfile,
  Booking,
  BookingStatus,
  Category,
  EventPackage,
  InventoryItem,
} from '@/types';

export function useAdminBookings(search?: string) {
  const qs = search ? `?search=${encodeURIComponent(search)}` : '';
  return useQuery({
    queryKey: ['admin-bookings', search || ''],
    queryFn: async () => {
      const data = await apiRequest<{ bookings: Booking[] }>(`/api/admin/bookings${qs}`);
      return data.bookings;
    },
  });
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      bookingId: string;
      status: BookingStatus;
      assignedCrew?: string | null;
      noteEn?: string;
      noteFr?: string;
    }) => {
      const { bookingId, ...body } = input;
      const data = await apiRequest<{ booking: Booking }>(
        `/api/admin/bookings/${bookingId}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify(body),
        }
      );
      return data.booking;
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
      queryClient.setQueryData(['track-booking', updated.trackingCode.toUpperCase()], updated);
    },
  });
}

export function useAdminInventory() {
  return useQuery({
    queryKey: ['admin-inventory'],
    queryFn: async () => {
      return apiRequest<{ items: InventoryItem[]; categories: Category[] }>('/api/admin/inventory');
    },
  });
}

export function useSaveInventoryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id?: string; payload: Record<string, unknown> }) => {
      if (input.id) {
        return apiRequest<{ item: InventoryItem }>(`/api/admin/inventory/${input.id}`, {
          method: 'PATCH',
          body: JSON.stringify(input.payload),
        });
      }
      return apiRequest<{ item: InventoryItem }>('/api/admin/inventory', {
        method: 'POST',
        body: JSON.stringify(input.payload),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
      queryClient.invalidateQueries({ queryKey: ['catalog-items'] });
    },
  });
}

export function useDeleteInventoryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return apiRequest(`/api/admin/inventory/${id}`, { method: 'DELETE' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
      queryClient.invalidateQueries({ queryKey: ['catalog-items'] });
    },
  });
}

export function useAdminPackages() {
  return useQuery({
    queryKey: ['admin-packages'],
    queryFn: async () => {
      const data = await apiRequest<{ packages: EventPackage[] }>('/api/admin/packages');
      return data.packages;
    },
  });
}

export function useSavePackage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id?: string; payload: Record<string, unknown> }) => {
      if (input.id) {
        return apiRequest<{ package: EventPackage }>(`/api/admin/packages/${input.id}`, {
          method: 'PATCH',
          body: JSON.stringify(input.payload),
        });
      }
      return apiRequest<{ package: EventPackage }>('/api/admin/packages', {
        method: 'POST',
        body: JSON.stringify(input.payload),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-packages'] });
      queryClient.invalidateQueries({ queryKey: ['packages'] });
    },
  });
}

export function useAdminAnalytics() {
  return useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => apiRequest<AdminAnalytics>('/api/admin/analytics'),
  });
}

export function useAdminClients() {
  return useQuery({
    queryKey: ['admin-clients'],
    queryFn: async () => {
      const data = await apiRequest<{ clients: AdminClientProfile[] }>('/api/admin/clients');
      return data.clients;
    },
  });
}

export function useUpdateClientNotes() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; notes: string | null }) => {
      return apiRequest(`/api/admin/clients/${input.id}/notes`, {
        method: 'PATCH',
        body: JSON.stringify({ notes: input.notes }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-clients'] });
    },
  });
}
