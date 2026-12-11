import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DeliveryZone, EventPackage, InventoryItem, VenueType } from '@/types';
import { getFutureDateISO } from '@/lib/utils';

export interface SelectedPackage {
  packageId: string;
  guestTier: number;
  snapshot: Pick<
    EventPackage,
    'id' | 'nameEn' | 'nameFr' | 'basePrice' | 'recommendedGuests' | 'imageUrl'
  >;
}

export interface SelectedCartItem {
  inventoryItemId: string;
  quantity: number;
  snapshot: Pick<
    InventoryItem,
    'id' | 'sku' | 'nameEn' | 'nameFr' | 'pricePerDay' | 'securityDeposit' | 'imageUrl'
  >;
}

interface BookingState {
  step: number;
  startDate: string;
  endDate: string;
  eventType: string;
  guestCount: number;
  venueType: VenueType;
  venueAddress: string;
  deliveryZone: DeliveryZone;
  deliveryWindow: string;
  whiteGloveSetup: boolean;
  damageWaiver: boolean;
  notes: string;
  selectedPackages: SelectedPackage[];
  cartItems: SelectedCartItem[];

  setStep: (step: number) => void;
  setDates: (startDate: string, endDate: string) => void;
  setEventMeta: (
    patch: Partial<
      Pick<
        BookingState,
        | 'startDate'
        | 'endDate'
        | 'eventType'
        | 'guestCount'
        | 'venueType'
        | 'venueAddress'
        | 'deliveryZone'
        | 'deliveryWindow'
        | 'whiteGloveSetup'
        | 'damageWaiver'
        | 'notes'
      >
    >
  ) => void;

  togglePackage: (pkg: EventPackage, guestTier?: number) => void;
  updatePackageTier: (packageId: string, guestTier: number) => void;
  removePackage: (packageId: string) => void;

  addItem: (item: InventoryItem, quantity?: number) => void;
  setItemQuantity: (inventoryItemId: string, quantity: number) => void;
  removeItem: (inventoryItemId: string) => void;

  clearSelection: () => void;
  resetWizard: () => void;
}

const DEFAULT_START = getFutureDateISO(14);
const DEFAULT_END = getFutureDateISO(15);

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      step: 0,
      startDate: DEFAULT_START,
      endDate: DEFAULT_END,
      eventType: 'Luxury Wedding',
      guestCount: 100,
      venueType: 'INDOOR',
      venueAddress: '',
      deliveryZone: 'METRO_CORE',
      deliveryWindow: '08:00 – 11:00',
      whiteGloveSetup: true,
      damageWaiver: true,
      notes: '',
      selectedPackages: [],
      cartItems: [],

      setStep: (step) => set({ step: Math.max(0, Math.min(3, step)) }),

      setDates: (startDate, endDate) =>
        set({
          startDate,
          endDate: endDate < startDate ? startDate : endDate,
        }),

      setEventMeta: (patch) => set((state) => ({ ...state, ...patch })),

      togglePackage: (pkg, guestTier) => {
        const exists = get().selectedPackages.some((p) => p.packageId === pkg.id);
        if (exists) {
          set({
            selectedPackages: get().selectedPackages.filter((p) => p.packageId !== pkg.id),
          });
        } else {
          const tier = guestTier || get().guestCount || pkg.recommendedGuests;
          set({
            selectedPackages: [
              ...get().selectedPackages,
              {
                packageId: pkg.id,
                guestTier: tier,
                snapshot: {
                  id: pkg.id,
                  nameEn: pkg.nameEn,
                  nameFr: pkg.nameFr,
                  basePrice: pkg.basePrice,
                  recommendedGuests: pkg.recommendedGuests,
                  imageUrl: pkg.imageUrl,
                },
              },
            ],
          });
        }
      },

      updatePackageTier: (packageId, guestTier) =>
        set({
          selectedPackages: get().selectedPackages.map((p) =>
            p.packageId === packageId ? { ...p, guestTier } : p
          ),
        }),

      removePackage: (packageId) =>
        set({
          selectedPackages: get().selectedPackages.filter((p) => p.packageId !== packageId),
        }),

      addItem: (item, quantity = 1) => {
        const existing = get().cartItems.find((i) => i.inventoryItemId === item.id);
        if (existing) {
          set({
            cartItems: get().cartItems.map((i) =>
              i.inventoryItemId === item.id ? { ...i, quantity: i.quantity + quantity } : i
            ),
          });
        } else {
          set({
            cartItems: [
              ...get().cartItems,
              {
                inventoryItemId: item.id,
                quantity,
                snapshot: {
                  id: item.id,
                  sku: item.sku,
                  nameEn: item.nameEn,
                  nameFr: item.nameFr,
                  pricePerDay: item.pricePerDay,
                  securityDeposit: item.securityDeposit,
                  imageUrl: item.imageUrl,
                },
              },
            ],
          });
        }
      },

      setItemQuantity: (inventoryItemId, quantity) => {
        if (quantity <= 0) {
          set({
            cartItems: get().cartItems.filter((i) => i.inventoryItemId !== inventoryItemId),
          });
          return;
        }
        set({
          cartItems: get().cartItems.map((i) =>
            i.inventoryItemId === inventoryItemId ? { ...i, quantity } : i
          ),
        });
      },

      removeItem: (inventoryItemId) =>
        set({
          cartItems: get().cartItems.filter((i) => i.inventoryItemId !== inventoryItemId),
        }),

      clearSelection: () => set({ selectedPackages: [], cartItems: [] }),

      resetWizard: () =>
        set({
          step: 0,
          selectedPackages: [],
          cartItems: [],
          notes: '',
        }),
    }),
    {
      name: 'maison-eclat-booking',
    }
  )
);
