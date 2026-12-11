import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';
import { computeAvailabilityMap, parseDateRange } from '../services/availability.service';

const router = Router();

router.get('/categories', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: { items: { where: { isActive: true } } },
        },
      },
    });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.get('/items', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { categoryId, categorySlug, search, startDate, endDate } = req.query as Record<
      string,
      string | undefined
    >;

    const items = await prisma.inventoryItem.findMany({
      where: {
        isActive: true,
        ...(categoryId ? { categoryId } : {}),
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
        ...(search
          ? {
              OR: [
                { nameEn: { contains: search, mode: 'insensitive' } },
                { nameFr: { contains: search, mode: 'insensitive' } },
                { descriptionEn: { contains: search, mode: 'insensitive' } },
                { descriptionFr: { contains: search, mode: 'insensitive' } },
                { sku: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        category: true,
      },
      orderBy: [{ category: { sortOrder: 'asc' } }, { pricePerDay: 'desc' }],
    });

    let availabilityMap: Awaited<ReturnType<typeof computeAvailabilityMap>> | null = null;
    if (startDate && endDate) {
      const parsed = parseDateRange(startDate, endDate);
      availabilityMap = await computeAvailabilityMap(
        prisma,
        parsed.startDate,
        parsed.endDate,
        items.map((i) => i.id)
      );
    }

    const enriched = items.map((item) => {
      const avail = availabilityMap?.get(item.id);
      const usable = Math.max(0, item.totalQuantity - item.maintenanceQuantity);
      return {
        ...item,
        availableQuantity: avail ? avail.availableQuantity : usable,
        bookedQuantity: avail ? avail.bookedQuantity : 0,
      };
    });

    res.json({ items: enriched });
  } catch (err) {
    next(err);
  }
});

router.get('/packages', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { startDate, endDate } = req.query as Record<string, string | undefined>;

    const packages = await prisma.eventPackage.findMany({
      where: { isActive: true },
      include: {
        items: {
          include: {
            inventoryItem: {
              include: { category: true },
            },
          },
        },
      },
      orderBy: { basePrice: 'desc' },
    });

    let availabilityMap: Awaited<ReturnType<typeof computeAvailabilityMap>> | null = null;
    if (startDate && endDate) {
      const parsed = parseDateRange(startDate, endDate);
      availabilityMap = await computeAvailabilityMap(prisma, parsed.startDate, parsed.endDate);
    }

    const enriched = packages.map((pkg) => {
      const totalIncludedUnits = pkg.items.reduce((sum, pi) => sum + pi.quantity, 0);
      let isAvailableForDates = true;
      if (availabilityMap) {
        for (const pi of pkg.items) {
          const avail = availabilityMap.get(pi.inventoryItemId)?.availableQuantity ?? 0;
          if (avail < pi.quantity) {
            isAvailableForDates = false;
            break;
          }
        }
      }

      return {
        ...pkg,
        totalIncludedUnits,
        isAvailableForDates,
      };
    });

    res.json({ packages: enriched });
  } catch (err) {
    next(err);
  }
});

router.get('/availability', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { startDate, endDate } = req.query as Record<string, string | undefined>;
    if (!startDate || !endDate) {
      res.status(400).json({ error: 'startDate and endDate query parameters are required' });
      return;
    }

    const parsed = parseDateRange(startDate, endDate);
    const availabilityMap = await computeAvailabilityMap(prisma, parsed.startDate, parsed.endDate);

    const availability: Record<
      string,
      {
        totalQuantity: number;
        maintenanceQuantity: number;
        bookedQuantity: number;
        availableQuantity: number;
      }
    > = {};

    for (const [id, data] of availabilityMap.entries()) {
      availability[id] = data;
    }

    res.json({
      startDate: parsed.startDate,
      endDate: parsed.endDate,
      rentalDays: parsed.rentalDays,
      availability,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
