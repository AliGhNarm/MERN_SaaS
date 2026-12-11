import { Router, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';
import { AuthRequest, requireAuth, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../middleware/error';
import {
  createInventoryItemSchema,
  createPackageSchema,
  updateBookingStatusSchema,
  updateClientNotesSchema,
  updateInventoryItemSchema,
  updatePackageSchema,
} from '../schemas/validation';
import { transitionBookingStatus } from '../services/booking.service';
import { getAdminAnalytics } from '../services/analytics.service';

const router = Router();

const paramId = (req: AuthRequest): string =>
  Array.isArray(req.params.id) ? req.params.id[0] : String(req.params.id);

router.use(requireAuth, requireRole('ADMIN', 'STAFF'));

// --- Bookings & Kanban Operations ---
router.get('/bookings', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status, search } = req.query as Record<string, string | undefined>;
    const bookings = await prisma.booking.findMany({
      where: {
        ...(status && status !== 'ALL' ? { status: status as never } : {}),
        ...(search
          ? {
              OR: [
                { trackingCode: { contains: search, mode: 'insensitive' } },
                { guestName: { contains: search, mode: 'insensitive' } },
                { guestEmail: { contains: search, mode: 'insensitive' } },
                { venueAddress: { contains: search, mode: 'insensitive' } },
                { eventType: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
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
      orderBy: { startDate: 'asc' },
    });

    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/bookings/:id/status',
  validateBody(updateBookingStatusSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const booking = await transitionBookingStatus({
        bookingId: paramId(req),
        status: req.body.status,
        assignedCrew: req.body.assignedCrew,
        noteEn: req.body.noteEn,
        noteFr: req.body.noteFr,
        actorName: req.user!.fullName,
      });

      res.json({ booking });
    } catch (err) {
      next(err);
    }
  }
);

// --- Inventory CRUD ---
router.get('/inventory', async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [items, categories] = await Promise.all([
      prisma.inventoryItem.findMany({
        include: { category: true },
        orderBy: [{ category: { sortOrder: 'asc' } }, { nameEn: 'asc' }],
      }),
      prisma.category.findMany({ orderBy: { sortOrder: 'asc' } }),
    ]);

    res.json({ items, categories });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/inventory',
  validateBody(createInventoryItemSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const item = await prisma.inventoryItem.create({
        data: req.body,
        include: { category: true },
      });
      res.status(201).json({ item });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/inventory/:id',
  validateBody(updateInventoryItemSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const item = await prisma.inventoryItem.update({
        where: { id: paramId(req) },
        data: req.body,
        include: { category: true },
      });
      res.json({ item });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/inventory/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = paramId(req);
    const usedCount = await prisma.bookingItem.count({
      where: { inventoryItemId: id },
    });

    if (usedCount > 0) {
      // Soft-archive if tied to historical bookings
      const archived = await prisma.inventoryItem.update({
        where: { id },
        data: { isActive: false },
      });
      res.json({ archived: true, item: archived });
      return;
    }

    await prisma.inventoryItem.delete({ where: { id } });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// --- Packages CRUD ---
router.get('/packages', async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const packages = await prisma.eventPackage.findMany({
      include: {
        items: {
          include: { inventoryItem: true },
        },
      },
      orderBy: { basePrice: 'desc' },
    });
    res.json({ packages });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/packages',
  validateBody(createPackageSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { items, ...pkgData } = req.body;
      const created = await prisma.eventPackage.create({
        data: {
          ...pkgData,
          items: {
            create: items.map((i: { inventoryItemId: string; quantity: number }) => ({
              inventoryItemId: i.inventoryItemId,
              quantity: i.quantity,
            })),
          },
        },
        include: {
          items: { include: { inventoryItem: true } },
        },
      });
      res.status(201).json({ package: created });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/packages/:id',
  validateBody(updatePackageSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = paramId(req);
      const { items, ...pkgData } = req.body;
      const updated = await prisma.$transaction(async (tx) => {
        if (Array.isArray(items)) {
          await tx.packageItem.deleteMany({ where: { packageId: id } });
        }
        return tx.eventPackage.update({
          where: { id },
          data: {
            ...pkgData,
            ...(Array.isArray(items)
              ? {
                  items: {
                    create: items.map((i: { inventoryItemId: string; quantity: number }) => ({
                      inventoryItemId: i.inventoryItemId,
                      quantity: i.quantity,
                    })),
                  },
                }
              : {}),
          },
          include: {
            items: { include: { inventoryItem: true } },
          },
        });
      });
      res.json({ package: updated });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/packages/:id', async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await prisma.eventPackage.update({
      where: { id: paramId(req) },
      data: { isActive: false },
    });
    res.json({ archived: true });
  } catch (err) {
    next(err);
  }
});

// --- Analytics ---
router.get('/analytics', async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const analytics = await getAdminAnalytics();
    res.json(analytics);
  } catch (err) {
    next(err);
  }
});

// --- Client CRM Directory ---
router.get('/clients', async (_req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'CLIENT' },
      include: {
        bookings: {
          orderBy: { startDate: 'desc' },
          select: {
            id: true,
            trackingCode: true,
            eventType: true,
            startDate: true,
            status: true,
            totalAmount: true,
            depositAmount: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const clients = users.map((u) => {
      const validBookings = u.bookings.filter((b) => b.status !== 'CANCELLED');
      const ltv = validBookings.reduce((sum, b) => sum + (b.totalAmount - b.depositAmount), 0);
      return {
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        phone: u.phone,
        preferredLang: u.preferredLang,
        notes: u.notes,
        createdAt: u.createdAt,
        bookingCount: validBookings.length,
        ltv: Math.round(ltv * 100) / 100,
        lastEventDate: validBookings[0]?.startDate || null,
        bookings: u.bookings,
      };
    });

    res.json({ clients });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/clients/:id/notes',
  validateBody(updateClientNotesSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = paramId(req);
      const existing = await prisma.user.findUnique({ where: { id } });
      if (!existing) {
        throw new AppError(404, 'Client not found', 'CLIENT_NOT_FOUND');
      }
      const updated = await prisma.user.update({
        where: { id },
        data: { notes: req.body.notes },
        select: { id: true, notes: true },
      });
      res.json({ client: updated });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
