import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(2).max(120),
  phone: z.string().min(6).max(30).optional(),
  preferredLang: z.enum(['en', 'fr']).default('en'),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  phone: z.string().max(30).optional().nullable(),
  preferredLang: z.enum(['en', 'fr']).optional(),
  savedAddresses: z
    .array(
      z.object({
        id: z.string(),
        label: z.string().min(1).max(80),
        address: z.string().min(4).max(300),
        venueType: z.enum(['INDOOR', 'OUTDOOR_GRASS', 'OUTDOOR_PAVED']).default('INDOOR'),
        deliveryZone: z.enum(['METRO_CORE', 'GREATER_METRO', 'ESTATE_REGIONAL']).default('METRO_CORE'),
      })
    )
    .optional(),
});

export const availabilityQuerySchema = z.object({
  startDate: z.string().min(8),
  endDate: z.string().min(8),
  categoryId: z.string().optional(),
  search: z.string().optional(),
});

export const bookingItemInputSchema = z.object({
  inventoryItemId: z.string().min(1),
  quantity: z.number().int().min(1),
});

export const bookingPackageInputSchema = z.object({
  packageId: z.string().min(1),
  guestTier: z.number().int().min(20).max(500).default(100),
});

export const quotePreviewSchema = z.object({
  startDate: z.string().min(8),
  endDate: z.string().min(8),
  venueType: z.enum(['INDOOR', 'OUTDOOR_GRASS', 'OUTDOOR_PAVED']).default('INDOOR'),
  deliveryZone: z.enum(['METRO_CORE', 'GREATER_METRO', 'ESTATE_REGIONAL']).default('METRO_CORE'),
  guestCount: z.number().int().min(10).max(2000).default(100),
  whiteGloveSetup: z.boolean().default(true),
  damageWaiver: z.boolean().default(true),
  packages: z.array(bookingPackageInputSchema).default([]),
  items: z.array(bookingItemInputSchema).default([]),
});

export const createBookingSchema = quotePreviewSchema.extend({
  guestName: z.string().min(2).max(120),
  guestEmail: z.string().email(),
  guestPhone: z.string().min(6).max(40),
  eventType: z.string().min(2).max(80),
  venueAddress: z.string().min(5).max(300),
  deliveryWindow: z.string().min(3).max(80),
  notes: z.string().max(1500).optional(),
  paymentConfirmationToken: z.string().optional(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum([
    'CONFIRMED',
    'PREPPING',
    'DISPATCHED',
    'SETUP_COMPLETE',
    'EVENT_ACTIVE',
    'PICKUP_SCHEDULED',
    'COMPLETED',
    'CANCELLED',
  ]),
  assignedCrew: z.string().max(120).optional().nullable(),
  noteEn: z.string().max(500).optional(),
  noteFr: z.string().max(500).optional(),
});

export const createInventoryItemSchema = z.object({
  sku: z.string().min(2).max(40),
  categoryId: z.string().min(1),
  nameEn: z.string().min(2).max(160),
  nameFr: z.string().min(2).max(160),
  descriptionEn: z.string().min(5).max(2000),
  descriptionFr: z.string().min(5).max(2000),
  pricePerDay: z.number().min(0),
  securityDeposit: z.number().min(0),
  replacementValue: z.number().min(0).default(0),
  totalQuantity: z.number().int().min(0),
  maintenanceQuantity: z.number().int().min(0).default(0),
  imageUrl: z.string().url(),
  specsJson: z.record(z.any()).default({}),
  isActive: z.boolean().default(true),
});

export const updateInventoryItemSchema = createInventoryItemSchema.partial();

export const createPackageSchema = z.object({
  slug: z.string().min(2).max(120),
  nameEn: z.string().min(2).max(160),
  nameFr: z.string().min(2).max(160),
  taglineEn: z.string().min(2).max(240),
  taglineFr: z.string().min(2).max(240),
  descriptionEn: z.string().min(5).max(2000),
  descriptionFr: z.string().min(5).max(2000),
  basePrice: z.number().min(0),
  recommendedGuests: z.number().int().min(10).max(2000),
  imageUrl: z.string().url(),
  hoverImageUrl: z.string().url().optional().nullable(),
  isActive: z.boolean().default(true),
  items: z
    .array(
      z.object({
        inventoryItemId: z.string().min(1),
        quantity: z.number().int().min(1),
      })
    )
    .min(1),
});

export const updatePackageSchema = createPackageSchema.partial();

export const updateClientNotesSchema = z.object({
  notes: z.string().max(2000).nullable(),
});
