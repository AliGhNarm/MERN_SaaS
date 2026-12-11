export type Lang = 'en' | 'fr';

export type UserRole = 'CLIENT' | 'STAFF' | 'ADMIN';

export type VenueType = 'INDOOR' | 'OUTDOOR_GRASS' | 'OUTDOOR_PAVED';

export type DeliveryZone = 'METRO_CORE' | 'GREATER_METRO' | 'ESTATE_REGIONAL';

export type BookingStatus =
  | 'CONFIRMED'
  | 'PREPPING'
  | 'DISPATCHED'
  | 'SETUP_COMPLETE'
  | 'EVENT_ACTIVE'
  | 'PICKUP_SCHEDULED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  venueType: VenueType;
  deliveryZone: DeliveryZone;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: UserRole;
  preferredLang: Lang;
  savedAddresses: SavedAddress[];
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  nameEn: string;
  nameFr: string;
  descriptionEn?: string | null;
  descriptionFr?: string | null;
  icon: string;
  sortOrder: number;
  _count?: { items: number };
}

export interface InventoryItem {
  id: string;
  sku: string;
  categoryId: string;
  category?: Category;
  nameEn: string;
  nameFr: string;
  descriptionEn: string;
  descriptionFr: string;
  pricePerDay: number;
  securityDeposit: number;
  replacementValue: number;
  totalQuantity: number;
  maintenanceQuantity: number;
  imageUrl: string;
  specsJson: Record<string, string | number | boolean>;
  isActive: boolean;
  availableQuantity?: number;
  bookedQuantity?: number;
}

export interface PackageItem {
  id: string;
  packageId: string;
  inventoryItemId: string;
  quantity: number;
  inventoryItem: InventoryItem;
}

export interface EventPackage {
  id: string;
  slug: string;
  nameEn: string;
  nameFr: string;
  taglineEn: string;
  taglineFr: string;
  descriptionEn: string;
  descriptionFr: string;
  basePrice: number;
  recommendedGuests: number;
  imageUrl: string;
  hoverImageUrl?: string | null;
  isActive: boolean;
  items: PackageItem[];
  totalIncludedUnits?: number;
  isAvailableForDates?: boolean;
}

export interface BookingItemRecord {
  id: string;
  bookingId: string;
  inventoryItemId: string;
  packageId: string | null;
  quantity: number;
  unitPrice: number;
  inventoryItem: InventoryItem;
  package?: EventPackage | null;
}

export interface TrackingEventRecord {
  id: string;
  bookingId: string;
  status: BookingStatus;
  noteEn: string;
  noteFr: string;
  createdBy: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  trackingCode: string;
  userId: string | null;
  guestEmail: string;
  guestName: string;
  guestPhone: string;
  eventType: string;
  guestCount: number;
  venueType: VenueType;
  venueAddress: string;
  deliveryZone: DeliveryZone;
  startDate: string;
  endDate: string;
  deliveryWindow: string;
  whiteGloveSetup: boolean;
  damageWaiver: boolean;
  subtotal: number;
  deliveryFee: number;
  setupFee: number;
  damageWaiverFee: number;
  depositAmount: number;
  taxAmount: number;
  totalAmount: number;
  status: BookingStatus;
  assignedCrew: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  isFullAccess?: boolean;
  items: BookingItemRecord[];
  trackingEvents: TrackingEventRecord[];
}

export interface QuoteSummary {
  rentalDays: number;
  lines: Array<{
    inventoryItemId: string;
    packageId: string | null;
    quantity: number;
    unitPrice: number;
    depositPerUnit: number;
    nameEn: string;
    nameFr: string;
  }>;
  subtotal: number;
  deliveryFee: number;
  setupFee: number;
  damageWaiverFee: number;
  depositAmount: number;
  taxAmount: number;
  totalAmount: number;
  shortages: Array<{
    inventoryItemId: string;
    nameEn: string;
    nameFr: string;
    requested: number;
    available: number;
  }>;
}

export interface AdminAnalytics {
  kpis: {
    totalRevenue: number;
    depositHoldings: number;
    activeEventsCount: number;
    totalBookingsCount: number;
    averageOrderValue: number;
    overallUtilization: number;
    clientsCount: number;
  };
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
    bookings: number;
    deposits: number;
  }>;
  topPackages: Array<{
    id: string;
    nameEn: string;
    nameFr: string;
    bookings: number;
    revenue: number;
  }>;
  categoryUtilization: Array<{
    categoryId: string;
    nameEn: string;
    nameFr: string;
    totalUnits: number;
    activeBookedUnits: number;
    utilizationRate: number;
  }>;
  eventCategories: Array<{
    eventType: string;
    count: number;
    revenue: number;
  }>;
  statusBreakdown: Array<{
    status: BookingStatus;
    count: number;
  }>;
}

export interface AdminClientProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  preferredLang: Lang;
  notes: string | null;
  createdAt: string;
  bookingCount: number;
  ltv: number;
  lastEventDate: string | null;
  bookings: Array<{
    id: string;
    trackingCode: string;
    eventType: string;
    startDate: string;
    status: BookingStatus;
    totalAmount: number;
    depositAmount: number;
  }>;
}
