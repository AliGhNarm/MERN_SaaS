import { Prisma, PrismaClient, DeliveryZone, VenueType } from '@prisma/client';
import { env } from '../config/env';
import { AppError } from '../middleware/error';

type TxClient = PrismaClient | Prisma.TransactionClient;

export const DELIVERY_ZONE_FEES: Record<DeliveryZone, number> = {
  METRO_CORE: 185,
  GREATER_METRO: 340,
  ESTATE_REGIONAL: 590,
};

export const VENUE_ANCHORING_FEES: Record<VenueType, number> = {
  INDOOR: 0,
  OUTDOOR_GRASS: 120,
  OUTDOOR_PAVED: 260, // Ballast weights for paved outdoor surfaces
};

export const TAX_RATE = 0.085;
export const DAMAGE_WAIVER_RATE = 0.09;
export const WHITE_GLOVE_RATE = 0.14;
export const WHITE_GLOVE_MIN = 250;

export function parseDateRange(startStr: string, endStr: string): {
  startDate: Date;
  endDate: Date;
  rentalDays: number;
} {
  const startDate = new Date(startStr);
  const endDate = new Date(endStr);

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    throw new AppError(400, 'Invalid start or end date', 'INVALID_DATES');
  }

  startDate.setUTCHours(0, 0, 0, 0);
  endDate.setUTCHours(23, 59, 59, 999);

  if (endDate < startDate) {
    throw new AppError(400, 'End date must be on or after start date', 'INVALID_DATE_RANGE');
  }

  const diffMs = endDate.getTime() - startDate.getTime();
  const rentalDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  return { startDate, endDate, rentalDays };
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date.getTime());
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

/**
 * Calculates real-time available quantities per inventory item for [startDate - buffer, endDate + buffer].
 * Excludes CANCELLED and COMPLETED bookings (items already returned).
 */
export async function computeAvailabilityMap(
  db: TxClient,
  startDate: Date,
  endDate: Date,
  inventoryItemIds?: string[]
): Promise<
  Map<
    string,
    {
      totalQuantity: number;
      maintenanceQuantity: number;
      bookedQuantity: number;
      availableQuantity: number;
    }
  >
> {
  const bufferDays = env.TURNAROUND_BUFFER_DAYS;
  const windowStart = addDays(startDate, -bufferDays);
  const windowEnd = addDays(endDate, bufferDays);

  const items = await db.inventoryItem.findMany({
    where: {
      ...(inventoryItemIds && inventoryItemIds.length > 0 ? { id: { in: inventoryItemIds } } : {}),
      isActive: true,
    },
    select: {
      id: true,
      totalQuantity: true,
      maintenanceQuantity: true,
    },
  });

  const overlappingBookingItems = await db.bookingItem.findMany({
    where: {
      ...(inventoryItemIds && inventoryItemIds.length > 0
        ? { inventoryItemId: { in: inventoryItemIds } }
        : {}),
      booking: {
        status: {
          notIn: ['CANCELLED', 'COMPLETED'],
        },
        startDate: { lte: windowEnd },
        endDate: { gte: windowStart },
      },
    },
    select: {
      inventoryItemId: true,
      quantity: true,
    },
  });

  const bookedByItem = new Map<string, number>();
  for (const bi of overlappingBookingItems) {
    bookedByItem.set(bi.inventoryItemId, (bookedByItem.get(bi.inventoryItemId) || 0) + bi.quantity);
  }

  const result = new Map<
    string,
    {
      totalQuantity: number;
      maintenanceQuantity: number;
      bookedQuantity: number;
      availableQuantity: number;
    }
  >();

  for (const item of items) {
    const booked = bookedByItem.get(item.id) || 0;
    const usable = Math.max(0, item.totalQuantity - item.maintenanceQuantity);
    const available = Math.max(0, usable - booked);
    result.set(item.id, {
      totalQuantity: item.totalQuantity,
      maintenanceQuantity: item.maintenanceQuantity,
      bookedQuantity: booked,
      availableQuantity: available,
    });
  }

  return result;
}

export interface ExpandedOrderLine {
  inventoryItemId: string;
  packageId: string | null;
  quantity: number;
  unitPrice: number;
  depositPerUnit: number;
  nameEn: string;
  nameFr: string;
}

export interface PricingSummary {
  rentalDays: number;
  lines: ExpandedOrderLine[];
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

/**
 * Expands selected packages (scaled by guestTier relative to recommendedGuests) + à-la-carte items,
 * verifies availability for the date range inside the provided transaction/client, and computes itemized totals.
 */
export async function calculateQuoteAndVerifyStock(
  db: TxClient,
  input: {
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
): Promise<PricingSummary> {
  const { startDate, endDate, rentalDays } = parseDateRange(input.startDate, input.endDate);

  if (input.packages.length === 0 && input.items.length === 0) {
    throw new AppError(400, 'Select at least one package or rental item', 'EMPTY_SELECTION');
  }

  // Load packages with their constituent items
  const packageIds = input.packages.map((p) => p.packageId);
  const dbPackages =
    packageIds.length > 0
      ? await db.eventPackage.findMany({
          where: { id: { in: packageIds }, isActive: true },
          include: {
            items: {
              include: { inventoryItem: true },
            },
          },
        })
      : [];

  const packageMap = new Map(dbPackages.map((p) => [p.id, p]));

  // Load à-la-carte items
  const directItemIds = input.items.map((i) => i.inventoryItemId);
  const dbItems =
    directItemIds.length > 0
      ? await db.inventoryItem.findMany({
          where: { id: { in: directItemIds }, isActive: true },
        })
      : [];
  const itemMap = new Map(dbItems.map((i) => [i.id, i]));

  const lines: ExpandedOrderLine[] = [];
  const requiredByItem = new Map<
    string,
    { requested: number; nameEn: string; nameFr: string }
  >();

  let subtotal = 0;
  let depositAmount = 0;

  // Multi-day pricing curve: day 1 = 100%, each additional day = 50%
  const multiDayMultiplier = rentalDays <= 1 ? 1 : 1 + (rentalDays - 1) * 0.5;

  // Expand packages
  for (const pkgSelection of input.packages) {
    const pkg = packageMap.get(pkgSelection.packageId);
    if (!pkg) {
      throw new AppError(404, `Package not found: ${pkgSelection.packageId}`, 'PACKAGE_NOT_FOUND');
    }

    const scaleFactor = Math.max(0.5, pkgSelection.guestTier / Math.max(1, pkg.recommendedGuests));
    const packageTotal = Math.round(pkg.basePrice * scaleFactor * multiDayMultiplier * 100) / 100;
    subtotal += packageTotal;

    const totalPkgItemWeight = pkg.items.reduce(
      (acc, pi) => acc + pi.inventoryItem.pricePerDay * Math.max(1, Math.round(pi.quantity * scaleFactor)),
      0
    );

    for (const pi of pkg.items) {
      const scaledQty = Math.max(1, Math.round(pi.quantity * scaleFactor));
      const itemShare =
        totalPkgItemWeight > 0
          ? ((pi.inventoryItem.pricePerDay * scaledQty) / totalPkgItemWeight) * packageTotal
          : packageTotal / Math.max(1, pkg.items.length);
      const unitPrice = Math.round((itemShare / scaledQty) * 100) / 100;

      lines.push({
        inventoryItemId: pi.inventoryItemId,
        packageId: pkg.id,
        quantity: scaledQty,
        unitPrice,
        depositPerUnit: pi.inventoryItem.securityDeposit,
        nameEn: pi.inventoryItem.nameEn,
        nameFr: pi.inventoryItem.nameFr,
      });

      depositAmount += pi.inventoryItem.securityDeposit * scaledQty * 0.5; // Package bundled deposit discount

      const existing = requiredByItem.get(pi.inventoryItemId);
      requiredByItem.set(pi.inventoryItemId, {
        requested: (existing?.requested || 0) + scaledQty,
        nameEn: pi.inventoryItem.nameEn,
        nameFr: pi.inventoryItem.nameFr,
      });
    }
  }

  // Expand à-la-carte items
  for (const itemSel of input.items) {
    const item = itemMap.get(itemSel.inventoryItemId);
    if (!item) {
      throw new AppError(404, `Inventory item not found: ${itemSel.inventoryItemId}`, 'ITEM_NOT_FOUND');
    }

    const unitPrice = Math.round(item.pricePerDay * multiDayMultiplier * 100) / 100;
    subtotal += unitPrice * itemSel.quantity;
    depositAmount += item.securityDeposit * itemSel.quantity;

    lines.push({
      inventoryItemId: item.id,
      packageId: null,
      quantity: itemSel.quantity,
      unitPrice,
      depositPerUnit: item.securityDeposit,
      nameEn: item.nameEn,
      nameFr: item.nameFr,
    });

    const existing = requiredByItem.get(item.id);
    requiredByItem.set(item.id, {
      requested: (existing?.requested || 0) + itemSel.quantity,
      nameEn: item.nameEn,
      nameFr: item.nameFr,
    });
  }

  // Verify stock availability against overlapping bookings
  const allItemIds = Array.from(requiredByItem.keys());
  const availabilityMap = await computeAvailabilityMap(db, startDate, endDate, allItemIds);

  const shortages: PricingSummary['shortages'] = [];
  for (const [itemId, reqInfo] of requiredByItem.entries()) {
    const avail = availabilityMap.get(itemId)?.availableQuantity ?? 0;
    if (reqInfo.requested > avail) {
      shortages.push({
        inventoryItemId: itemId,
        nameEn: reqInfo.nameEn,
        nameFr: reqInfo.nameFr,
        requested: reqInfo.requested,
        available: avail,
      });
    }
  }

  const deliveryFee = DELIVERY_ZONE_FEES[input.deliveryZone] + VENUE_ANCHORING_FEES[input.venueType];
  const setupFee = input.whiteGloveSetup
    ? Math.max(WHITE_GLOVE_MIN, Math.round(subtotal * WHITE_GLOVE_RATE * 100) / 100)
    : 0;
  const damageWaiverFee = input.damageWaiver
    ? Math.round(subtotal * DAMAGE_WAIVER_RATE * 100) / 100
    : 0;

  // Cap refundable security deposit if damage waiver is active
  const finalDeposit = Math.round((input.damageWaiver ? depositAmount * 0.45 : depositAmount) * 100) / 100;
  const taxableAmount = subtotal + deliveryFee + setupFee + damageWaiverFee;
  const taxAmount = Math.round(taxableAmount * TAX_RATE * 100) / 100;
  const totalAmount = Math.round((taxableAmount + taxAmount + finalDeposit) * 100) / 100;

  return {
    rentalDays,
    lines,
    subtotal: Math.round(subtotal * 100) / 100,
    deliveryFee: Math.round(deliveryFee * 100) / 100,
    setupFee: Math.round(setupFee * 100) / 100,
    damageWaiverFee,
    depositAmount: finalDeposit,
    taxAmount,
    totalAmount,
    shortages,
  };
}
