import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import type { Booking, DeliveryZone, QuoteSummary, VenueType } from '@/types';

export interface QuotePayload {
  startDate: string;
  endDate: string;
  venueType: VenueType;
  deliveryZone: DeliveryZone;
  guestCount: number;
  whiteGloveSetup: boolean;
  damageWaiver: boolean;
  packages: Array<{ packageId: string; guestTier: number }>;
  items: Array<{ inventoryItemId: string; quantity: number }>;
}

export function useQuotePreview(payload: QuotePayload, enabled: boolean) {
  return useQuery({
    queryKey: ['quote-preview', payload],
    queryFn: async () => {
      const data = await apiRequest<{ quote: QuoteSummary }>('/api/bookings/quote', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return data.quote;
    },
    enabled,
    retry: false,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (
      body: QuotePayload & {
        guestName: string;
        guestEmail: string;
        guestPhone: string;
        eventType: string;
        venueAddress: string;
        deliveryWindow: string;
        notes?: string;
        paymentConfirmationToken?: string;
      }
    ) => {
      const data = await apiRequest<{ booking: Booking }>('/api/bookings', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      return data.booking;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['catalog-items'] });
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    },
  });
}

export function useMyBookings(enabled = true) {
  return useQuery({
    queryKey: ['my-bookings'],
    queryFn: async () => {
      const data = await apiRequest<{ bookings: Booking[] }>('/api/bookings/my');
      return data.bookings;
    },
    enabled,
  });
}

export function useTrackBooking(trackingCode: string) {
  return useQuery({
    queryKey: ['track-booking', trackingCode.toUpperCase()],
    queryFn: async () => {
      const data = await apiRequest<{ booking: Booking }>(
        `/api/bookings/track/${encodeURIComponent(trackingCode.toUpperCase())}`
      );
      return data.booking;
    },
    enabled: Boolean(trackingCode.trim()),
    retry: false,
  });
}
