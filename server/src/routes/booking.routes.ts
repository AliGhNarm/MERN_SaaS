import { Router, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';
import { AuthRequest, optionalAuth, requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../middleware/error';
import { createBookingSchema, quotePreviewSchema } from '../schemas/validation';
import { calculateQuoteAndVerifyStock } from '../services/availability.service';
import { createTransactionalBooking } from '../services/booking.service';

const router = Router();

router.post(
  '/quote',
  validateBody(quotePreviewSchema),
  async (req, res: Response, next: NextFunction) => {
    try {
      const quote = await calculateQuoteAndVerifyStock(prisma, req.body);
      res.json({ quote });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/',
  optionalAuth,
  validateBody(createBookingSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const booking = await createTransactionalBooking({
        ...req.body,
        userId: req.user?.userId,
      });
      res.status(201).json({ booking });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/my', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: {
        OR: [{ userId: req.user!.userId }, { guestEmail: req.user!.email.toLowerCase() }],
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
      orderBy: { startDate: 'desc' },
    });

    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

router.get(
  '/track/:trackingCode',
  optionalAuth,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const code = String(req.params.trackingCode || '').trim().toUpperCase();
      const booking = await prisma.booking.findUnique({
        where: { trackingCode: code },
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

      if (!booking) {
        throw new AppError(404, `No reservation found for tracking code ${code}`, 'TRACKING_NOT_FOUND');
      }

      const isOwnerOrStaff =
        req.user &&
        (req.user.role === 'ADMIN' ||
          req.user.role === 'STAFF' ||
          req.user.userId === booking.userId ||
          req.user.email.toLowerCase() === booking.guestEmail.toLowerCase());

      // Public tracker masks private phone/email unless authenticated as owner/admin
      res.json({
        booking: {
          ...booking,
          guestEmail: isOwnerOrStaff
            ? booking.guestEmail
            : booking.guestEmail.replace(/(.{2})(.*)(@.*)/, '$1***$3'),
          guestPhone: isOwnerOrStaff
            ? booking.guestPhone
            : booking.guestPhone.replace(/.(?=.{4})/g, '•'),
          isFullAccess: Boolean(isOwnerOrStaff),
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
