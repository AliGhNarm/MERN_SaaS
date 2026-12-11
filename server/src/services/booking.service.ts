import { BookingStatus, DeliveryZone, VenueType } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error';
import { calculateQuoteAndVerifyStock, parseDateRange } from './availability.service';
import { emitBookingCreated, emitBookingUpdate } from '../sockets/io';

export const STATUS_DEFAULT_NOTES: Record<BookingStatus, { en: string; fr: string }> = {
  CONFIRMED: {
    en: 'Reservation confirmed and luxury inventory locked for your event dates.',
    fr: 'Réservation confirmée et inventaire d’exception bloqué pour vos dates.',
  },
  PREPPING: {
    en: 'Our atelier team is inspecting, sanitizing, polishing, and staging your pieces.',
    fr: 'Notre équipe d’atelier inspecte, assainit, polit et prépare vos pièces.',
  },
  DISPATCHED: {
    en: 'White-glove logistics fleet loaded and en route to your venue.',
    fr: 'Notre flotte logistique Gants Blancs est chargée et en route vers votre lieu.',
  },
  SETUP_COMPLETE: {
    en: 'On-site installation, architectural styling, and quality walkthrough completed.',
    fr: 'Installation sur place, mise en scène et contrôle qualité achevés avec succès.',
  },
  EVENT_ACTIVE: {
    en: 'Your celebration is underway. Concierge support remains on standby.',
    fr: 'Votre réception bat son plein. Notre conciergerie reste disponible en continu.',
  },
  PICKUP_SCHEDULED: {
    en: 'Teardown and white-glove retrieval crew scheduled and dispatched.',
    fr: 'Équipe de démontage et de reprise Gants Blancs planifiée et dépêchée.',
  },
  COMPLETED: {
    en: 'All rentals returned in pristine condition. Security deposit released.',
    fr: 'L’ensemble du mobilier a été restitué en parfait état. Caution libérée.',
  },
  CANCELLED: {
    en: 'Reservation cancelled and inventory released back to availability.',
    fr: 'Réservation annulée et inventaire remis en disponibilité.',
  },
};

async function generateUniqueTrackingCode(): Promise<string> {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 10; attempt++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const code = `ME-${year}-${num}`;
    const existing = await prisma.booking.findUnique({ where: { trackingCode: code } });
    if (!existing) return code;
  }
  return `ME-${year}-${Date.now().toString().slice(-5)}`;
}

export async function createTransactionalBooking(input: {
  userId?: string;
  guestName: string;
  guestEmail: string;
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
  packages: Array<{ packageId: string; guestTier: number }>;
  items: Array<{ inventoryItemId: string; quantity: number }>;
  notes?: string;
}) {
  const { startDate, endDate } = parseDateRange(input.startDate, input.endDate);
  const trackingCode = await generateUniqueTrackingCode();

  // Serializable-grade atomic check-and-insert inside Prisma $transaction
  const booking = await prisma.$transaction(
    async (tx) => {
      const pricing = await calculateQuoteAndVerifyStock(tx, input);

      if (pricing.shortages.length > 0) {
        throw new AppError(
          409,
          'Some selected items are no longer available in the requested quantities for your dates.',
          'INSUFFICIENT_INVENTORY',
          pricing.shortages
        );
      }

      // Link to existing user account by email if guest wasn't authenticated
      let linkedUserId = input.userId ?? null;
      if (!linkedUserId) {
        const matchedUser = await tx.user.findUnique({
          where: { email: input.guestEmail.toLowerCase() },
          select: { id: true },
        });
        if (matchedUser) linkedUserId = matchedUser.id;
      }

      const created = await tx.booking.create({
        data: {
          trackingCode,
          userId: linkedUserId,
          guestName: input.guestName,
          guestEmail: input.guestEmail.toLowerCase(),
          guestPhone: input.guestPhone,
          eventType: input.eventType,
          guestCount: input.guestCount,
          venueType: input.venueType,
          venueAddress: input.venueAddress,
          deliveryZone: input.deliveryZone,
          startDate,
          endDate,
          deliveryWindow: input.deliveryWindow,
          whiteGloveSetup: input.whiteGloveSetup,
          damageWaiver: input.damageWaiver,
          subtotal: pricing.subtotal,
          deliveryFee: pricing.deliveryFee,
          setupFee: pricing.setupFee,
          damageWaiverFee: pricing.damageWaiverFee,
          depositAmount: pricing.depositAmount,
          taxAmount: pricing.taxAmount,
          totalAmount: pricing.totalAmount,
          status: 'CONFIRMED',
          assignedCrew: 'Concierge Dispatch Pending',
          notes: input.notes || null,
          items: {
            create: pricing.lines.map((line) => ({
              inventoryItemId: line.inventoryItemId,
              packageId: line.packageId,
              quantity: line.quantity,
              unitPrice: line.unitPrice,
            })),
          },
          trackingEvents: {
            create: {
              status: 'CONFIRMED',
              noteEn: STATUS_DEFAULT_NOTES.CONFIRMED.en,
              noteFr: STATUS_DEFAULT_NOTES.CONFIRMED.fr,
              createdBy: 'Maison Éclat Concierge',
            },
          },
        },
        include: {
          items: {
            include: {
              inventoryItem: { include: { category: true } },
              package: true,
            },
          },
          trackingEvents: {
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      return created;
    },
    {
      isolationLevel: 'Serializable',
      maxWait: 5000,
      timeout: 10000,
    }
  );

  emitBookingCreated(booking);
  return booking;
}

export async function transitionBookingStatus(input: {
  bookingId: string;
  status: BookingStatus;
  assignedCrew?: string | null;
  noteEn?: string;
  noteFr?: string;
  actorName: string;
}) {
  const existing = await prisma.booking.findUnique({
    where: { id: input.bookingId },
  });

  if (!existing) {
    throw new AppError(404, 'Booking not found', 'BOOKING_NOT_FOUND');
  }

  const defaultNote = STATUS_DEFAULT_NOTES[input.status];

  const updated = await prisma.booking.update({
    where: { id: input.bookingId },
    data: {
      status: input.status,
      ...(input.assignedCrew !== undefined ? { assignedCrew: input.assignedCrew } : {}),
      trackingEvents: {
        create: {
          status: input.status,
          noteEn: input.noteEn?.trim() || defaultNote.en,
          noteFr: input.noteFr?.trim() || defaultNote.fr,
          createdBy: input.actorName,
        },
      },
    },
    include: {
      user: {
        select: { id: true, fullName: true, email: true, phone: true, preferredLang: true },
      },
      items: {
        include: {
          inventoryItem: { include: { category: true } },
          package: true,
        },
      },
      trackingEvents: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  emitBookingUpdate(updated.trackingCode, updated);
  return updated;
}
