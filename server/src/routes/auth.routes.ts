import { Router, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma';
import {
  AuthRequest,
  requireAuth,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { AppError } from '../middleware/error';
import { loginSchema, registerSchema, updateProfileSchema } from '../schemas/validation';
import { env } from '../config/env';

const router = Router();

const REFRESH_COOKIE_NAME = 'me_refresh_token';

function setRefreshCookie(res: Response, token: string): void {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/auth',
  });
}

function sanitizeUser(user: {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: string;
  preferredLang: string;
  savedAddresses: unknown;
  createdAt: Date;
}) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    role: user.role,
    preferredLang: user.preferredLang,
    savedAddresses: Array.isArray(user.savedAddresses) ? user.savedAddresses : [],
    createdAt: user.createdAt,
  };
}

router.post(
  '/register',
  validateBody(registerSchema),
  async (req, res: Response, next: NextFunction) => {
    try {
      const { email, password, fullName, phone, preferredLang } = req.body;
      const normalizedEmail = email.toLowerCase();

      const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (existing) {
        throw new AppError(409, 'An account with this email already exists', 'EMAIL_EXISTS');
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await prisma.user.create({
        data: {
          email: normalizedEmail,
          passwordHash,
          fullName,
          phone: phone || null,
          preferredLang: preferredLang || 'en',
          role: 'CLIENT',
        },
      });

      // Attach any prior guest bookings made with this email
      await prisma.booking.updateMany({
        where: { guestEmail: normalizedEmail, userId: null },
        data: { userId: user.id },
      });

      const payload = {
        userId: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
      };
      const accessToken = signAccessToken(payload);
      const refreshToken = signRefreshToken(payload);
      setRefreshCookie(res, refreshToken);

      res.status(201).json({
        accessToken,
        user: sanitizeUser(user),
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/login',
  validateBody(loginSchema),
  async (req, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;
      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
      });

      if (!user) {
        throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
      }

      const payload = {
        userId: user.id,
        email: user.email,
        role: user.role,
        fullName: user.fullName,
      };
      const accessToken = signAccessToken(payload);
      const refreshToken = signRefreshToken(payload);
      setRefreshCookie(res, refreshToken);

      res.json({
        accessToken,
        user: sanitizeUser(user),
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post('/refresh', async (req, res: Response, next: NextFunction) => {
  try {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!token) {
      throw new AppError(401, 'No refresh token provided', 'NO_REFRESH_TOKEN');
    }

    const decoded = verifyRefreshToken(token);
    const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
    if (!user) {
      throw new AppError(401, 'User no longer exists', 'USER_NOT_FOUND');
    }

    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };
    const accessToken = signAccessToken(payload);
    const nextRefreshToken = signRefreshToken(payload);
    setRefreshCookie(res, nextRefreshToken);

    res.json({
      accessToken,
      user: sanitizeUser(user),
    });
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(new AppError(401, 'Invalid refresh token', 'INVALID_REFRESH_TOKEN'));
  }
});

router.post('/logout', (_req, res: Response) => {
  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });
  res.json({ ok: true });
});

router.get('/me', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    if (!user) {
      throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
    }
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/profile',
  requireAuth,
  validateBody(updateProfileSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { fullName, phone, preferredLang, savedAddresses } = req.body;
      const updated = await prisma.user.update({
        where: { id: req.user!.userId },
        data: {
          ...(fullName !== undefined ? { fullName } : {}),
          ...(phone !== undefined ? { phone } : {}),
          ...(preferredLang !== undefined ? { preferredLang } : {}),
          ...(savedAddresses !== undefined ? { savedAddresses } : {}),
        },
      });
      res.json({ user: sanitizeUser(updated) });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
