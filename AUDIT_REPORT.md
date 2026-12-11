# 1. Executive SaaS Readiness Scorecard

- **Overall Production Readiness Verdict:** `BLOCKED (Critical P0 Risks)`
- **Audit Target:** **Maison Éclat** (`/Users/MAC/dev/AGY/MERN_SAAS`) — Bilingual (`en` / `fr`) Luxury Event Rentals Booking Platform, Live Logistics Tracker & Operations CRM.

### Inferred Architecture Summary (`AUTO-DETECT` Resolution)

> **Critical Stack Discrepancy Note:** Although the workspace root folder is named `MERN_SAAS`, forensic inspection of all manifests (`package.json`, `server/package.json`, `client/package.json`) and `server/prisma/schema.prisma` confirms this application is a **PERN Stack (PostgreSQL + Prisma, Express, React, Node.js)** codebase—not MongoDB/Mongoose. Per Evidence-First / Zero-Hallucination rules, Pillar 4 evaluates the actual **PostgreSQL 16 + Prisma ORM 6.4.1** data layer, transactions, and indexing architecture.

| Dimension | Auto-Detected Implementation |
| :--- | :--- |
| **Application Domain & Purpose** | Luxury event/wedding/gala equipment & package rental booking engine, Uber-style live delivery tracker (`/track/:trackingCode`), client portal (`/dashboard`), and 7-stage Kanban admin CRM (`/admin`). |
| **Runtime & Framework Versions** | Node.js (TS `ES2022` / `@types/node ^22.13.4`), Express `^4.21.2` (note: `@types/express ^5.0.0` type mismatch), PostgreSQL `16-alpine`, Prisma `^6.4.1`, Socket.io `^4.8.1`, React `^18.3.1`, Vite `^6.1.0`, TypeScript `^5.7.3`, Zustand `^5.0.3`, TanStack Query `^5.66.0`, Zod `^3.24.2`. |
| **Multi-Tenancy Model** | **Single-Tenant B2C / Internal-Ops Monolith** (despite README "SaaS" positioning). Zero `Tenant` / `Organization` / `Workspace` tables and zero `tenantId` foreign keys exist in `server/prisma/schema.prisma`. Role model is flat (`CLIENT`, `STAFF`, `ADMIN`). |
| **Auth & Session Strategy** | Custom stateless JWT: 2-hour `accessToken` persisted in browser `localStorage` (`maison-eclat-auth`) + 7-day `refreshToken` stored in `HttpOnly` cookie (`me_refresh_token`, `path: '/api/auth'`, `SameSite=None; Secure` in production) with no server-side session store, token hashing, or replay invalidation. |
| **Billing & Entitlements Provider** | **Mocked / Unimplemented.** Checkout UI renders raw credit card inputs (`cardNumber`, `cardExpiry`, `cardCvc`) in React state and sends a synthetic `tok_demo_${Date.now()}` string that the server ignores while immediately confirming reservations (`status: 'CONFIRMED'`). |
| **Background Jobs & Cache** | **None.** No Redis, BullMQ, cron workers, or distributed locks. `express-rate-limit` and `socket.io` both rely strictly on single-process in-memory state. |
| **Hosting & Runtime Topology** | Local `docker-compose.yml` provisions PostgreSQL 16 (`5433:5432`) only; no application `Dockerfile`s, reverse-proxy configs, or CI/CD workflows exist. |
| **Static Diagnostics Baseline** | `npm run typecheck` passes (`0` TS errors across `/server` and `/client`). `npm audit --omit=dev` flags **9 High-severity and 1 Moderate-severity CVEs** (`zod`, `ws`, `effect`, `deepmerge-ts`, `i18next`). Automated tests: **`0` test files**. |

### 10-Pillar Health Table

| Pillar | Score (0–10) | P0 | P1 | P2 | P3 | 1-Line Status Summary |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **1. Multi-Tenancy, Data Isolation & RBAC** | **2.0 / 10** | 1 | 1 | 0 | 0 | Zero `tenantId` isolation for B2B SaaS use; `STAFF` holds full `ADMIN` destructive catalog, analytics, and CRM privileges. |
| **2. Auth, Session Lifecycle & Cryptography** | **2.5 / 10** | 3 | 2 | 0 | 0 | Pre-account guest-booking hijacking, 4-digit tracking codes, hardcoded JWT fallback secrets, `localStorage` tokens, and broken prod logout. |
| **3. SaaS Billing, Quotas & Pricing Integrity** | **1.5 / 10** | 2 | 2 | 0 | 0 | Zero payment verification (`$0` stock exhaustion), raw card inputs in DOM, reverse-transition overbooking, UTC-midnight date shift, and `Float` invoice drift. |
| **4. Database (PostgreSQL/Prisma) Integrity & Perf** | **4.5 / 10** | 0 | 2 | 0 | 1 | `Serializable` booking transaction lacks `P2034` retry loop; full-table in-memory analytics & unbounded list queries risk V8 OOM. |
| **5. Express.js & Node.js Runtime Security** | **5.0 / 10** | 0 | 1 | 1 | 1 | Missing `trust proxy`, global MemoryStore rate limiter, unhandled Prisma `500`s, and protocol-permissive `z.string().url()` validation. |
| **6. React Frontend State, Security & UX** | **4.5 / 10** | 0 | 2 | 0 | 2 | Cross-user TanStack Query & `localStorage` cache bleed on logout, 401 refresh concurrency storm, monolithic bundle, and WCAG modal/switch gaps. |
| **7. Workers, Real-Time & External Resilience** | **2.0 / 10** | 1 | 0 | 0 | 0 | Unauthenticated Socket.io `join:admin` leaks all live bookings/PII platform-wide; public `booking:updated` events leak unmasked PII. |
| **8. Architecture, Contracts & Test Coverage** | **4.0 / 10** | 0 | 0 | 3 | 0 | `0` automated tests; `guestCount`→`guestTier` `400` contract mismatch; multi-day cart underquoting; no UI path to cancel bookings. |
| **9. Observability, Audit Trails & Compliance** | **3.0 / 10** | 0 | 0 | 1 | 0 | Raw error objects logged via `console.error`; zero immutable `AuditLog` for catalog/CRM mutations; no GDPR erasure or export workflow. |
| **10. DevOps, Supply Chain & Prod Readiness** | **3.5 / 10** | 0 | 0 | 2 | 0 | 9 High CVEs in production dependencies; no `SIGTERM` graceful shutdown, DB-backed readiness probe, app `Dockerfile`, or CI gates. |
| **TOTAL** | **3.25 / 10** | **7** | **10** | **7** | **4** | **28 Confirmed Findings — Immediate P0 Hotfixes Required Before Any Public Deployment.** |

### Top 5 Existential Blockers

1. **`[AUDIT-001]` Complete Real-Time Customer PII & Operations Wiretap (`P0`):** Socket.io performs zero handshake authentication and allows any anonymous client to emit `join:admin`, receiving full unmasked customer PII (`guestName`, `guestEmail`, `guestPhone`, `venueAddress`, `notes`, financial totals) on every booking creation and status update. Even public `booking:updated` room broadcasts bypass the HTTP endpoint's PII masking.
2. **`[AUDIT-002]` Zero Payment Verification + Raw Card PAN/CVC in React DOM (`P0`):** `POST /api/bookings` ignores `paymentConfirmationToken` and immediately locks inventory as `CONFIRMED` without charging a payment processor—allowing trivial `$0` exhaustion of 100% of seasonal rental stock—while `StepCheckout.tsx` collects raw credit card numbers and CVCs in standard React inputs (PCI-DSS SAQ-D liability).
3. **`[AUDIT-003]` Pre-Account Hijacking & Retroactive Guest-Booking Takeover (`P0`):** `POST /api/auth/register` requires no email verification and immediately binds all historical guest bookings (`where: { guestEmail, userId: null }`) to the unverified registrant while `GET /api/bookings/my` queries by `guestEmail`—enabling instant takeover of any VIP guest's past and future event invoices, phone numbers, and estate addresses.
4. **`[AUDIT-004]` 4-Digit `Math.random()` Tracking Codes (`9,000` Total Keyspace) (`P0`):** `ME-YYYY-XXXX` codes use non-cryptographic 4-digit numbers (`1000..9999`), allowing rapid enumeration of every upcoming luxury wedding/gala date, exact private estate `venueAddress`, client name, delivery window, and high-value equipment manifest.
5. **`[AUDIT-007]` Physical Inventory Overbooking via Reverse Kanban Status Transitions & Unbounded Dates (`P0`):** `transitionBookingStatus` moves `CANCELLED` or `COMPLETED` bookings back to active stages (`CONFIRMED`/`PREPPING`) without re-checking stock availability, and `parseDateRange` allows single requests spanning decades (`2026`–`2099`), breaking inventory integrity.

---

# 2. Attack-Surface & Route Security Matrix

### Middleware Pipeline Order (`server/src/index.ts` → `server/src/app.ts`)

Observed global middleware sequence on Express `app`:

1. **`helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })`** (`server/src/app.ts:L15-L19`) — Sets baseline security headers; **Ordering/Config Gap:** `app.set('trust proxy', 1)` is missing prior to rate limiting (`[AUDIT-016]`).
2. **`cors({ origin: env.CLIENT_URL.split(',').map(o => o.trim()), credentials: true })`** (`server/src/app.ts:L21-L26`) — Whitelists configured origins with credentialed cookies.
3. **`express.json({ limit: '2mb' })`** (`server/src/app.ts:L28`) — **Ordering Bug for Future Webhooks & DoS Risk:** Mounted globally *before* all routes (`2mb` JSON body permitted even on `/api/auth/login` password fields `[AUDIT-015]`, and will mutate raw buffers if Stripe/payment webhooks are mounted under `/api` without an upstream `express.raw()` route).
4. **`cookieParser()`** (`server/src/app.ts:L29`) — Parses `me_refresh_token` cookie; no CSRF origin/token middleware follows for cookie-authenticated POST endpoints (`[AUDIT-010]`).
5. **`app.use('/api', apiLimiter)`** (`server/src/app.ts:L31-L38`) — Single in-memory `express-rate-limit` (`600 req / 15 min` per `req.ip`). **Gaps:** No Redis store, broken IP bucketing behind reverse proxies without `trust proxy`, and far too permissive (`600 / 15 min`) for `/api/auth/login`, `/api/bookings`, and `/api/bookings/track/:trackingCode`.
6. **Route Routers:**
   - `GET /api/health` (`app.ts:L40-L46`)
   - `/api/auth` (`auth.routes.ts`)
   - `/api/catalog` (`catalog.routes.ts`)
   - `/api/bookings` (`booking.routes.ts`)
   - `/api/admin` (`admin.routes.ts` — applies router-level `router.use(requireAuth, requireRole('ADMIN', 'STAFF'))` at `L22`)
7. **`app.use(errorHandler)`** (`server/src/app.ts:L53` → `middleware/error.ts:L16-L35`) — Catches `AppError`; logs raw error objects via `console.error` and returns generic `500` on unhandled Prisma exceptions (`[AUDIT-020]`). *(Note: No explicit 404 JSON catch-all route precedes `errorHandler`, returning Express's default HTML `Cannot GET ...` response).*

### Endpoint, WebSocket & Worker Security Table

| Method / Trigger | Path / Event | Auth Guard | Tenant-Scoped | Role / Plan Check | Input Validated | Rate-Limited | Risk Notes |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `GET` | `/api/health` | None | N/A | None | N/A | Global `600/15m` | Does not verify PostgreSQL connectivity (`[AUDIT-022]`). |
| `POST` | `/api/auth/register` | None | No (`[AUDIT-006]`) | Sets `CLIENT` | `registerSchema` (no `.max()` on password) | Global `600/15m` (Weak) | Hijacks prior guest bookings without email verification (`[AUDIT-003]`); 2MB password DoS (`[AUDIT-015]`). |
| `POST` | `/api/auth/login` | None | No | None | `loginSchema` (no `.max()` on password) | Global `600/15m` (Weak) | Brute-forceable (`600/15m`); timing user-enumeration oracle; 2MB password `bcryptjs` DoS (`[AUDIT-015]`). |
| `POST` | `/api/auth/refresh` | Cookie `me_refresh_token` | No | None | Raw cookie string | Global `600/15m` | Stateless refresh token never revoked on rotation/logout; `SameSite=None` CSRF exposure (`[AUDIT-010]`). |
| `POST` | `/api/auth/logout` | None | N/A | None | N/A | Global `600/15m` | Fails to clear cookie in production (`SameSite=None; Secure` omitted); no server-side revocation (`[AUDIT-010]`). |
| `GET` | `/api/auth/me` | `requireAuth` | No | Any role | N/A | Global `600/15m` | OK (single-tenant user lookup by `req.user.userId`). |
| `PATCH` | `/api/auth/profile` | `requireAuth` | No | Any role | `updateProfileSchema` (unbounded `savedAddresses` array length) | Global `600/15m` | Does not reissue JWT when `fullName` changes (`actorName` drift); unbounded array size. |
| `GET` | `/api/catalog/categories` | None | No | Public | N/A | Global `600/15m` | Public catalog metadata. |
| `GET` | `/api/catalog/items` | None | No | Public | **NO** (`req.query` unvalidated) | Global `600/15m` | Unbounded `findMany`; unvalidated `startDate`/`endDate`/`search` length (`[AUDIT-014]`). |
| `GET` | `/api/catalog/packages` | None | No | Public | **NO** (`req.query` unvalidated) | Global `600/15m` | Checks availability at `1.0x` base qty, ignoring selected `guestTier` (`[AUDIT-018]`). |
| `GET` | `/api/catalog/availability` | None | No | Public | Manual `startDate && endDate` check (`availabilityQuerySchema` unused!) | Global `600/15m` | Dead `availabilityQuerySchema` in `validation.ts:L33` never mounted. |
| `POST` | `/api/bookings/quote` | None | No | Public | `quotePreviewSchema` | Global `600/15m` | Allows past dates & multi-decade windows; `guestTier` `20..500` mismatches UI `10..1500` (`[AUDIT-018]`). |
| `POST` | `/api/bookings` | `optionalAuth` | No | Public / `CLIENT` | `createBookingSchema` | Global `600/15m` (Weak) | **Zero payment check** (`[AUDIT-002]`); no `P2034` retry (`[AUDIT-012]`); past/70-year dates allowed (`[AUDIT-007]`). |
| `GET` | `/api/bookings/my` | `requireAuth` | User-scoped (`userId` OR `guestEmail`) | Any role | N/A | Global `600/15m` | Unverified `guestEmail` match exposes prior guest bookings (`[AUDIT-003]`); unbounded `findMany` (`[AUDIT-014]`). |
| `GET` | `/api/bookings/track/:trackingCode` | `optionalAuth` | Tracking-code scoped | Masks email/phone if not owner/staff | Raw param uppercase | Global `600/15m` (Weak) | **9,000-code keyspace** leaks `guestName`, `venueAddress`, dates, manifest & totals (`[AUDIT-004]`). |
| `GET` | `/api/admin/bookings` | `requireAuth` | No (`[AUDIT-006]`) | `ADMIN` or `STAFF` | **NO** (`status as never`, `search` unvalidated) | Global `600/15m` | Unbounded full-table dump (`[AUDIT-014]`); invalid `status` triggers Prisma `500` (`[AUDIT-020]`). |
| `PATCH` | `/api/admin/bookings/:id/status` | `requireAuth` | No | `ADMIN` or `STAFF` | `updateBookingStatusSchema` | Global `600/15m` | Re-activating `CANCELLED`/`COMPLETED` skips stock check (`[AUDIT-007]`); broadcasts unmasked PII (`[AUDIT-001]`). |
| `GET` | `/api/admin/inventory` | `requireAuth` | No | `ADMIN` or `STAFF` | N/A | Global `600/15m` | Unbounded `findMany`. |
| `POST` | `/api/admin/inventory` | `requireAuth` | No | `ADMIN` or `STAFF` (**Too broad**) | `createInventoryItemSchema` | Global `600/15m` | `STAFF` can create/alter catalog pricing (`[AUDIT-008]`); `imageUrl` allows `javascript:`/`http:` (`[AUDIT-026]`); duplicate SKU → `500` (`[AUDIT-020]`). |
| `PATCH` | `/api/admin/inventory/:id` | `requireAuth` | No | `ADMIN` or `STAFF` (**Too broad**) | `updateInventoryItemSchema` | Global `600/15m` | `STAFF` privilege escalation (`[AUDIT-008]`); allows `maintenanceQuantity > totalQuantity` (`[AUDIT-019]`). |
| `DELETE` | `/api/admin/inventory/:id` | `requireAuth` | No | `ADMIN` or `STAFF` (**Too broad**) | Raw `:id` | Global `600/15m` | `STAFF` can delete/archive inventory (`[AUDIT-008]`); non-Transactional count+delete TOCTOU; missing ID → `500` (`[AUDIT-020]`). |
| `GET` | `/api/admin/packages` | `requireAuth` | No | `ADMIN` or `STAFF` | N/A | Global `600/15m` | Unbounded `findMany`. |
| `POST` | `/api/admin/packages` | `requireAuth` | No | `ADMIN` or `STAFF` (**Too broad**) | `createPackageSchema` | Global `600/15m` | `STAFF` can create packages (`[AUDIT-008]`); duplicate `inventoryItemId` lines → `500` (`[AUDIT-020]`). |
| `PATCH` | `/api/admin/packages/:id` | `requireAuth` | No | `ADMIN` or `STAFF` (**Too broad**) | `updatePackageSchema` | Global `600/15m` | `STAFF` can reprice packages (`[AUDIT-008]`); invalid `:id` → `500` (`[AUDIT-020]`). |
| `DELETE` | `/api/admin/packages/:id` | `requireAuth` | No | `ADMIN` or `STAFF` (**Too broad**) | Raw `:id` | Global `600/15m` | `STAFF` can archive packages (`[AUDIT-008]`); completely unwired in Admin React UI (`[AUDIT-019]`). |
| `GET` | `/api/admin/analytics` | `requireAuth` | No | `ADMIN` or `STAFF` (**Too broad**) | N/A | Global `600/15m` | Exposes company revenue KPIs to `STAFF` (`[AUDIT-008]`); loads all bookings into Node RAM (`[AUDIT-014]`). |
| `GET` | `/api/admin/clients` | `requireAuth` | No | `ADMIN` or `STAFF` (**Too broad**) | N/A | Global `600/15m` | Bulk VIP client PII export open to `STAFF` (`[AUDIT-008]`); full-table RAM aggregation (`[AUDIT-014]`). |
| `PATCH` | `/api/admin/clients/:id/notes` | `requireAuth` | No | `ADMIN` or `STAFF` (**Too broad**) | `updateClientNotesSchema` | Global `600/15m` | Missing `role: 'CLIENT'` filter allows `STAFF` to overwrite `ADMIN` user notes (`[AUDIT-008]`). |
| `WS IN` | `join:admin` / `leave:admin` | **NONE** | No | **NONE** | None | **NONE** | **CRITICAL:** Any anonymous WebSocket client joins `admin:ops` (`[AUDIT-001]`). |
| `WS IN` | `join:tracking` / `leave:tracking` | **NONE** | Tracking-code room | **NONE** | `typeof === 'string'` | **NONE** | Unlimited room joins enable subscribing to all `9,000` `ME-YYYY-XXXX` codes (`[AUDIT-001]`, `[AUDIT-004]`). |
| `WS OUT` | `booking:updated`, `admin:booking_*` | **NONE** | Room broadcast | **NONE** | Unmasked Prisma model | N/A | Emits full unmasked `guestEmail`, `guestPhone`, `notes`, and `user` object (`[AUDIT-001]`). |
| `Webhook / Cron` | *(None Implemented)* | N/A | N/A | N/A | N/A | N/A | No Stripe webhook endpoint or abandoned-checkout expiry worker exists (`[AUDIT-002]`). |

---

# 3. Prioritized Findings Ledger (Sorted Strictly P0 -> P3)

---
### [AUDIT-001] Unauthenticated WebSocket `admin:ops` Subscription & Unmasked PII Broadcasts on Public Tracking Rooms
- **Severity:** `P0 - Critical`
- **Pillar:** `Pillar 7: Background Workers, Real-Time & Third-Party Resilience`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `server/src/sockets/io.ts:L15-L56`
  - `server/src/services/booking.service.ts:L165, L201-L218`
  - `client/src/lib/socket.ts:L7-L16`
  - `client/src/components/tracker/LiveTrackerView.tsx:L67-L77`
- **Observed Code:**
  ```ts
  // server/src/sockets/io.ts:L15-L37, L46-L56
  io.on('connection', (socket: Socket) => {
    socket.on('join:tracking', (trackingCode: string) => {
      if (typeof trackingCode === 'string' && trackingCode.trim()) {
        const room = `booking:${trackingCode.trim().toUpperCase()}`;
        socket.join(room);
      }
    });
    ...
    socket.on('join:admin', () => {
      socket.join('admin:ops');
    });
  });
  ...
  export function emitBookingUpdate(trackingCode: string, payload: unknown): void {
    if (!io) return;
    const code = trackingCode.toUpperCase();
    io.to(`booking:${code}`).emit('booking:updated', payload);
    io.to('admin:ops').emit('admin:booking_updated', payload);
  }
  ```
- **Root Cause & Failure / Exploit Scenario:**
  Trace path: `Socket.io Client -> io.on('connection') (no io.use JWT guard) -> socket.on('join:admin') -> admin:ops room -> emitBookingCreated / emitBookingUpdate -> Raw Prisma Booking + User Sink`.
  1. `initSocketIO` registers no authentication handshake middleware and performs zero role checks inside `socket.on('join:admin')`. Any unauthenticated internet visitor can open a WebSocket connection, join `admin:ops`, and receive real-time `admin:booking_created` and `admin:booking_updated` payloads containing every customer's full name, unmasked email, unmasked phone number, home/estate venue address, internal concierge notes, and order value.
  2. Furthermore, while `GET /api/bookings/track/:trackingCode` (`server/src/routes/booking.routes.ts:L104-L110`) masks `guestEmail` and `guestPhone` for public viewers, `transitionBookingStatus` (`server/src/services/booking.service.ts:L201-L217`) passes the **unmasked** `updated` Prisma record (including `user: { email, phone }` and `notes`) directly to `emitBookingUpdate`, which broadcasts it to `booking:${code}`. `LiveTrackerView.tsx:L69` then writes that unmasked object straight into `queryClient.setQueryData(['track-booking', normalizedCode], updated)`.
- **Production-Grade Remediation:**
  Authenticate sockets via bearer JWT during handshake, restrict `join:admin` strictly to verified `ADMIN` and `STAFF` sockets, cap room joins per socket, and strip/mask PII before broadcasting to public `booking:${code}` rooms:
  ```ts
  // server/src/sockets/io.ts
  import { Server as HttpServer } from 'http';
  import { Server as SocketIOServer, Socket } from 'socket.io';
  import { env } from '../config/env';
  import { AuthPayload, verifyAccessToken } from '../middleware/auth';

  interface AuthenticatedSocket extends Socket {
    data: { user?: AuthPayload; trackedRooms?: Set<string> };
  }

  function maskPublicBookingPayload(booking: Record<string, any>) {
    const { user, notes, guestEmail, guestPhone, ...safeRest } = booking;
    return {
      ...safeRest,
      notes: null,
      guestEmail: typeof guestEmail === 'string' ? guestEmail.replace(/(.{2})(.*)(@.*)/, '$1***$3') : '',
      guestPhone: typeof guestPhone === 'string' ? guestPhone.replace(/.(?=.{4})/g, '•') : '',
      isFullAccess: false,
    };
  }

  export function initSocketIO(httpServer: HttpServer): SocketIOServer {
    io = new SocketIOServer(httpServer, {
      cors: {
        origin: env.CLIENT_URL.split(',').map((o) => o.trim()),
        credentials: true,
      },
    });

    io.use((socket: AuthenticatedSocket, next) => {
      const rawToken = socket.handshake.auth?.token;
      if (typeof rawToken === 'string' && rawToken.length > 0) {
        try {
          socket.data.user = verifyAccessToken(rawToken);
        } catch {
          // Proceed as anonymous guest for public tracking only
        }
      }
      socket.data.trackedRooms = new Set();
      next();
    });

    io.on('connection', (socket: AuthenticatedSocket) => {
      socket.on('join:tracking', (trackingCode: unknown) => {
        if (typeof trackingCode !== 'string' || !trackingCode.trim()) return;
        if ((socket.data.trackedRooms?.size ?? 0) >= 5) return; // Prevent bulk room enumeration
        const room = `booking:${trackingCode.trim().toUpperCase()}`;
        socket.data.trackedRooms?.add(room);
        socket.join(room);
      });

      socket.on('leave:tracking', (trackingCode: unknown) => {
        if (typeof trackingCode !== 'string' || !trackingCode.trim()) return;
        const room = `booking:${trackingCode.trim().toUpperCase()}`;
        socket.data.trackedRooms?.delete(room);
        socket.leave(room);
      });

      socket.on('join:admin', (ack?: (res: { ok: boolean; error?: string }) => void) => {
        const role = socket.data.user?.role;
        if (role !== 'ADMIN' && role !== 'STAFF') {
          ack?.({ ok: false, error: 'Forbidden' });
          return;
        }
        socket.join('admin:ops');
        ack?.({ ok: true });
      });

      socket.on('leave:admin', () => socket.leave('admin:ops'));
    });

    return io;
  }

  export function emitBookingUpdate(trackingCode: string, payload: Record<string, any>): void {
    if (!io) return;
    const code = trackingCode.toUpperCase();
    io.to(`booking:${code}`).emit('booking:updated', maskPublicBookingPayload(payload));
    io.to('admin:ops').emit('admin:booking_updated', payload);
  }
  ```
  Update `client/src/lib/socket.ts` to pass `auth: (cb) => cb({ token: useAuthStore.getState().accessToken })` and export `disconnectSocket()` invoked on logout/session change.
- **Regression Test Specification:**
  1. Connect an unauthenticated `socket.io-client` to the test server and emit `join:admin`; trigger `createTransactionalBooking()` and assert that the anonymous client receives **zero** `admin:booking_created` events within `300ms`.
  2. Connect an `ADMIN`-authenticated socket and an anonymous socket subscribed to `join:tracking` for `trackingCode`; call `transitionBookingStatus()` and assert `admin:booking_updated` contains full `guestEmail`, while `booking:updated` received by the anonymous socket masks `guestEmail` (`ca***@maisoneclat.com`), masks `guestPhone`, strips `user`, and sets `notes: null`.

---
### [AUDIT-002] Zero Payment Verification & Raw Credit-Card PAN/CVC Handling in React DOM Enables `$0` Inventory Exhaustion & PCI-DSS Exposure
- **Severity:** `P0 - Critical`
- **Pillar:** `Pillar 3: SaaS Billing, Subscriptions, Quotas & Webhook Integrity`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `L (> 1d)`
- **Affected Locations:**
  - `server/src/schemas/validation.ts:L62-L71`
  - `server/src/routes/booking.routes.ts:L25-L40`
  - `server/src/services/booking.service.ts:L53-L167`
  - `client/src/components/booking/StepCheckout.tsx:L62-L100`
  - `client/src/components/booking/BookingWizard.tsx:L44-L71, L149-L160`
- **Observed Code:**
  ```ts
  // server/src/schemas/validation.ts:L69-L71
  notes: z.string().max(1500).optional(),
  paymentConfirmationToken: z.string().optional(),
  });

  // server/src/services/booking.service.ts:L122-L124
  totalAmount: pricing.totalAmount,
  status: 'CONFIRMED',
  assignedCrew: 'Concierge Dispatch Pending',
  ```
  ```tsx
  // client/src/components/booking/StepCheckout.tsx:L80-L93
  <input {...register('cardNumber')} className="luxury-input font-mono" />
  ...
  <input {...register('cardExpiry')} className="luxury-input font-mono" />
  ...
  <input {...register('cardCvc')} className="luxury-input font-mono" />
  ```
- **Root Cause & Failure / Exploit Scenario:**
  Trace path: `StepCheckout (raw PAN/CVC in React state) -> BookingWizard.onConfirm (tok_demo_*) -> POST /api/bookings -> validateBody(createBookingSchema) -> createTransactionalBooking -> tx.booking.create({ status: 'CONFIRMED' })`.
  1. **100% Revenue Bypass & Inventory Denial-of-Service:** `paymentConfirmationToken` is optional in Zod and never read in `booking.routes.ts` or `booking.service.ts`. Every `POST /api/bookings` call immediately commits a `CONFIRMED` booking that locks physical stock across `[startDate - buffer, endDate + buffer]`. Any unauthenticated caller can reserve 100% of Maison Éclat's marquees, seating, and chandeliers across the entire wedding season without paying a cent.
  2. **PCI-DSS Scope Violation:** `StepCheckout.tsx` renders native `<input>` fields labeled *"Card Number"*, *"Expiry"*, and *"CVC"* with a badge claiming *"256-bit TLS"*. Any real customer who replaces the prefilled values with an actual credit card exposes raw Primary Account Numbers (PAN) and CVC directly to the application's JavaScript execution context (PCI-DSS SAQ-D violation) instead of an isolated Stripe Elements iframe (SAQ-A).
- **Production-Grade Remediation:**
  1. Replace raw card `<input>` fields in `StepCheckout.tsx` with `@stripe/react-stripe-js` `<PaymentElement />`.
  2. Introduce `PENDING_PAYMENT` and `EXPIRED` states to `BookingStatus` (or a `PaymentIntent` hold table with a 15-minute TTL), create a server-calculated Stripe `PaymentIntent` (`amount: Math.round(pricing.totalAmount * 100)` integer cents), and transition to `CONFIRMED` exclusively inside a signature-verified Stripe webhook (`POST /api/webhooks/stripe` mounted with `express.raw({ type: 'application/json' })` **before** `express.json()`) deduplicated via a `@unique` `StripeWebhookEvent.eventId` table:
  ```ts
  // server/src/app.ts (mount BEFORE app.use(express.json(...)))
  app.post(
    '/api/webhooks/stripe',
    express.raw({ type: 'application/json' }),
    stripeWebhookHandler
  );
  ```
  ```ts
  // Webhook handler atomic idempotency pattern
  const event = stripe.webhooks.constructEvent(req.body, sig, env.STRIPE_WEBHOOK_SECRET);
  await prisma.$transaction(async (tx) => {
    const seen = await tx.processedWebhookEvent.findUnique({ where: { id: event.id } });
    if (seen) return;
    await tx.processedWebhookEvent.create({ data: { id: event.id, type: event.type } });
    if (event.type === 'payment_intent.succeeded') {
      const pi = event.data.object as Stripe.PaymentIntent;
      await tx.booking.updateMany({
        where: { id: pi.metadata.bookingId, status: 'PENDING_PAYMENT' },
        data: { status: 'CONFIRMED', stripePaymentIntentId: pi.id },
      });
    }
  });
  ```
- **Regression Test Specification:**
  1. Assert `POST /api/bookings` without a verified payment hold creates a `PENDING_PAYMENT` hold (or returns `402`/`clientSecret`) and does **not** mark the booking `CONFIRMED`.
  2. Replay the same signed `payment_intent.succeeded` `evt_test_123` webhook payload 3 times concurrently and assert `ProcessedWebhookEvent` deduplicates execution so exactly one `CONFIRMED` transition and one confirmation event occur.
  3. Assert `StepCheckout.tsx` contains zero `<input>` fields bound to `cardNumber`, `cardExpiry`, or `cardCvc`.

---
### [AUDIT-003] Pre-Account Hijacking & Retroactive Guest-Booking Takeover via Unverified Email Registration
- **Severity:** `P0 - Critical`
- **Pillar:** `Pillar 2: Authentication, Session Lifecycle & Cryptography`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `M (2h - 1d)`
- **Affected Locations:**
  - `server/src/routes/auth.routes.ts:L52-L82`
  - `server/src/routes/booking.routes.ts:L42-L47, L93-L99`
  - `server/src/services/booking.service.ts:L89-L97`
- **Observed Code:**
  ```ts
  // server/src/routes/auth.routes.ts:L77-L81
  // Attach any prior guest bookings made with this email
  await prisma.booking.updateMany({
    where: { guestEmail: normalizedEmail, userId: null },
    data: { userId: user.id },
  });
  ```
  ```ts
  // server/src/routes/booking.routes.ts:L44-L47
  const bookings = await prisma.booking.findMany({
    where: {
      OR: [{ userId: req.user!.userId }, { guestEmail: req.user!.email.toLowerCase() }],
    },
  ```
- **Root Cause & Failure / Exploit Scenario:**
  Trace path: `POST /api/auth/register (unverified victim email) -> prisma.user.create -> prisma.booking.updateMany({ guestEmail }) -> GET /api/bookings/my -> Full Victim Invoices & Saved PII Sink`.
  `POST /api/auth/register` performs zero email ownership verification (`emailVerifiedAt` does not exist on `User`), yet immediately claims every guest booking matching `guestEmail` (`userId: null`) and issues a valid `accessToken`. In addition, `createTransactionalBooking` (`booking.service.ts:L90-L97`) automatically links future guest checkouts to any existing `User` with that email. Consequently:
  1. Any actor who knows or guesses a guest customer's email address (e.g., an event planner or corporate client who checked out without creating an account) can register that email first, permanently taking over all past and future guest bookings for that email—exposing unmasked phone numbers, private estate addresses, invoices, and event schedules—while locking the real customer out of registering (`409 EMAIL_EXISTS`).
- **Production-Grade Remediation:**
  1. Add `emailVerifiedAt DateTime?` to `User` in `server/prisma/schema.prisma`.
  2. Never link guest bookings (`booking.updateMany`) or match `guestEmail` in `/api/bookings/my` and `/api/bookings/track/:trackingCode` unless `user.emailVerifiedAt !== null`:
  ```ts
  // server/src/routes/auth.routes.ts (remove automatic updateMany from /register; run only inside verifyEmailToken)
  export async function claimGuestBookingsAfterEmailVerification(userId: string, verifiedEmail: string) {
    await prisma.booking.updateMany({
      where: { guestEmail: verifiedEmail.toLowerCase(), userId: null },
      data: { userId },
    });
  }

  // server/src/routes/booking.routes.ts:L42-L48
  const currentUser = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: { id: true, email: true, emailVerifiedAt: true },
  });
  const bookings = await prisma.booking.findMany({
    where: currentUser?.emailVerifiedAt
      ? { OR: [{ userId: currentUser.id }, { guestEmail: currentUser.email.toLowerCase() }] }
      : { userId: req.user!.userId },
    take: 100,
    ...
  });
  ```
- **Regression Test Specification:**
  1. Create a guest booking with `guestEmail: 'vip@domain.test'` (`userId: null`).
  2. Register a new account for `'vip@domain.test'` (prior to completing email verification) and call `GET /api/bookings/my` and `GET /api/bookings/track/<code_of_guest_booking>`.
  3. Assert `GET /api/bookings/my` returns `[]` (`0` hijacked bookings), `Booking.userId` in PostgreSQL remains `null`, and `GET /api/bookings/track/<code>` returns `isFullAccess: false` with masked email/phone until email verification succeeds.

---
### [AUDIT-004] Predictable 4-Digit `Math.random()` Tracking Codes (`9,000` Keyspace) Enable Full VIP Event, Venue Address & Manifest Enumeration
- **Severity:** `P0 - Critical`
- **Pillar:** `Pillar 2: Authentication, Session Lifecycle & Cryptography`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `server/src/services/booking.service.ts:L42-L51`
  - `server/src/routes/booking.routes.ts:L68-L117`
- **Observed Code:**
  ```ts
  // server/src/services/booking.service.ts:L42-L51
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
  ```
- **Root Cause & Failure / Exploit Scenario:**
  Trace path: `generateUniqueTrackingCode() (9,000 integers via Math.random) -> Booking.trackingCode -> GET /api/bookings/track/:trackingCode -> Public JSON Sink (guestName, venueAddress, startDate, deliveryWindow, totalAmount, items)`.
  1. `ME-${year}-${num}` has an entropy of only **$\log_2(9000) \approx 13.1$ bits** (`ME-2026-1000` through `ME-2026-9999`) generated via non-CSPRNG `Math.random()`, with a fallback to a 5-digit predictable millisecond suffix (`Date.now().slice(-5)`). Furthermore, once bookings exceed ~6,000/year, the 10-attempt loop frequently falls through to the timestamp fallback without checking uniqueness.
  2. Although `GET /api/bookings/track/:trackingCode` partially masks `guestEmail` and `guestPhone`, it **returns unmasked** `guestName`, exact private home/estate `venueAddress`, `startDate`, `endDate`, `deliveryWindow`, `assignedCrew`, `notes`, financial totals (`subtotal`, `totalAmount`, `depositAmount`), and the complete high-value luxury equipment manifest (`items`). Because `trackingCode` acts as a bearer capability URL, 13 bits of entropy allows trivial enumeration of every VIP client's residence and event schedule.
- **Production-Grade Remediation:**
  Generate tracking codes using `crypto.randomBytes` with at least **64–80 bits of CSPRNG entropy** (e.g., 12 Crockford Base32 characters: `ME-2026-K9X4M7P2Q8W3`), apply a strict dedicated rate limit (`15 req / 15 min` per IP) on `/api/bookings/track/:trackingCode`, and omit internal `notes`, exact street numbers of `venueAddress`, and financial totals (`totalAmount`, `subtotal`, `taxAmount`) for unauthenticated viewers (`!isOwnerOrStaff`):
  ```ts
  // server/src/services/booking.service.ts
  import crypto from 'crypto';

  const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // 32 unambiguous chars (5 bits/char)

  export function generateTrackingCode(): string {
    const year = new Date().getUTCFullYear();
    const bytes = crypto.randomBytes(12); // 12 chars * 5 bits = 60 bits entropy (~1.15e18 combinations)
    let token = '';
    for (let i = 0; i < 12; i++) {
      token += ALPHABET[bytes[i] & 31];
    }
    return `ME-${year}-${token.slice(0, 6)}-${token.slice(6)}`;
  }
  ```
  In `server/src/routes/booking.routes.ts:L100-L112`, when `!isOwnerOrStaff`, omit `notes`, `subtotal`, `taxAmount`, `totalAmount`, `depositAmount`, and redact the street number portion of `venueAddress`.
- **Regression Test Specification:**
  1. Generate 1,000 tracking codes via `generateTrackingCode()` and assert every code matches `/^ME-\d{4}-[2-9A-HJ-NP-Z]{6}-[2-9A-HJ-NP-Z]{6}$/` with zero collisions.
  2. Call `GET /api/bookings/track/:trackingCode` without an `Authorization` header and assert `notes === null`, `totalAmount === undefined`, and `guestEmail`/`guestPhone` are masked, while an authenticated owner request receives full details (`isFullAccess: true`).

---
### [AUDIT-005] Hardcoded Fallback JWT Signing Secrets & Unconditionally Bundled Production Admin Credentials
- **Severity:** `P0 - Critical`
- **Pillar:** `Pillar 2: Authentication, Session Lifecycle & Cryptography`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `server/src/config/env.ts:L5-L13`
  - `server/.env:L1-L7`
  - `client/src/pages/LoginPage.tsx:L56-L65, L125-L148`
- **Observed Code:**
  ```ts
  // server/src/config/env.ts:L8-L10
  DATABASE_URL: process.env.DATABASE_URL || '',
  JWT_SECRET: process.env.JWT_SECRET || 'maison-eclat-dev-access-secret',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'maison-eclat-dev-refresh-secret',
  ```
  ```tsx
  // client/src/pages/LoginPage.tsx:L56-L65
  const fillDemo = (type: 'admin' | 'client') => {
    setMode('login');
    if (type === 'admin') {
      setValue('email', 'admin@maisoneclat.com', { shouldValidate: true });
      setValue('password', 'Admin123!', { shouldValidate: true });
    } else {
  ```
- **Root Cause & Failure / Exploit Scenario:**
  1. **Silent Fallback to Public Signing Secrets:** `server/src/config/env.ts` performs zero startup schema validation. If `JWT_SECRET` or `JWT_REFRESH_SECRET` is omitted, empty, or misspelled in a production container environment—or left set to the `.env.example` placeholder (`maison-eclat-super-secret-access-key-change-in-production`)—Express boots silently with a publicly known signing key, allowing any external party to offline-sign an `{ userId, role: 'ADMIN' }` JWT and gain full administrative control.
  2. **Bundled Admin Credentials:** `LoginPage.tsx` compiles the demo credential quick-fill card (`admin@maisoneclat.com` / `Admin123!`) unconditionally into production Vite builds (`npm run build`), advertising default seeded admin credentials (`server/prisma/seed.ts:L20-L34`) to every visitor.
- **Production-Grade Remediation:**
  Enforce fail-fast startup validation in `server/src/config/env.ts` using `zod` (rejecting known default/example strings and secrets `< 32` bytes in production), and gate the demo quick-fill UI behind `import.meta.env.DEV && import.meta.env.VITE_ENABLE_DEMO === 'true'`:
  ```ts
  // server/src/config/env.ts
  import dotenv from 'dotenv';
  import { z } from 'zod';

  dotenv.config();

  const FORBIDDEN_SECRETS = new Set([
    'maison-eclat-dev-access-secret',
    'maison-eclat-dev-refresh-secret',
    'maison-eclat-super-secret-access-key-change-in-production',
    'maison-eclat-super-secret-refresh-key-change-in-production',
  ]);

  const envSchema = z.object({
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    DATABASE_URL: z.string().min(12, 'DATABASE_URL is required'),
    JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
    JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
    CLIENT_URL: z.string().min(1).default('http://localhost:5173'),
    TURNAROUND_BUFFER_DAYS: z.coerce.number().int().min(0).max(30).default(1),
  }).superRefine((val, ctx) => {
    if (val.JWT_SECRET === val.JWT_REFRESH_SECRET) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['JWT_REFRESH_SECRET'], message: 'Refresh secret must differ from access secret' });
    }
    if (val.NODE_ENV === 'production') {
      if (FORBIDDEN_SECRETS.has(val.JWT_SECRET) || FORBIDDEN_SECRETS.has(val.JWT_REFRESH_SECRET)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['JWT_SECRET'], message: 'Default example JWT secrets are forbidden in production' });
      }
    }
  });

  export const env = envSchema.parse(process.env);
  ```
- **Regression Test Specification:**
  1. Spawn `envSchema.parse` with `NODE_ENV: 'production'` and `JWT_SECRET` unset or equal to `'maison-eclat-super-secret-access-key-change-in-production'`; assert startup throws a `ZodError` immediately.
  2. Run `vite build` with `NODE_ENV=production` and assert the compiled JS assets in `client/dist/assets/*.js` do **not** contain the string `'Admin123!'`.

---
### [AUDIT-006] Absent Multi-Tenant Schema Isolation (`tenantId` / `Organization`) in Claimed SaaS Platform
- **Severity:** `P0 - Critical`
- **Pillar:** `Pillar 1: Multi-Tenancy, Data Isolation & RBAC (Existential SaaS Risk)`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `L (> 1d)`
- **Affected Locations:**
  - `server/prisma/schema.prisma:L39-L199`
  - `server/src/middleware/auth.ts:L6-L15`
  - `server/src/routes/catalog.routes.ts:L7-L164`
  - `server/src/routes/booking.routes.ts:L12-L117`
  - `server/src/routes/admin.routes.ts:L25-L331`
  - `server/src/services/analytics.service.ts:L3-L25`
  - `server/src/sockets/io.ts:L30-L56`
- **Observed Code:**
  ```prisma
  // server/prisma/schema.prisma:L57-L69, L132-L135
  model Category {
    id            String          @id @default(cuid())
    slug          String          @unique
  ...
  model Booking {
    id              String          @id @default(cuid())
    trackingCode    String          @unique
  ```
  ```ts
  // server/src/routes/admin.routes.ts:L28, L91, L164, L268
  const bookings = await prisma.booking.findMany({ where: { ... } }); // Global unscoped query
  prisma.inventoryItem.findMany({ include: { category: true } });     // Global unscoped query
  const users = await prisma.user.findMany({ where: { role: 'CLIENT' } }); // Global unscoped query
  ```
- **Root Cause & Failure / Exploit Scenario:**
  Although `README.md:L1, L9` and `package.json:L5` position Maison Éclat as a *"Luxury Event Rentals SaaS & Turnkey Booking Platform"*, the data model is strictly **single-tenant**:
  1. Zero `Organization` / `Tenant` / `Membership` models exist, and zero tables carry a `tenantId` column.
  2. Unique indexes on `User.email`, `Category.slug`, `InventoryItem.sku`, `EventPackage.slug`, and `Booking.trackingCode` are global rather than tenant-compound (`@@unique([tenantId, sku])`).
  3. Every `/api/admin/*` endpoint, `getAdminAnalytics()`, and the Socket.io `admin:ops` room operates across the entire PostgreSQL database. Onboarding a second rental house onto the same deployment would expose 100% of Tenant A's bookings, inventory, pricing, revenue analytics, and VIP client CRM records to Tenant B's staff/admins.
- **Production-Grade Remediation:**
  - **If operating strictly as a Single-Tenant Turnkey Deployment per customer (DB-per-tenant):** Document single-tenant isolation explicitly and provision isolated PostgreSQL databases + separate container instances per customer.
  - **If operating as a Shared-Database Multi-Tenant B2B SaaS:**
    1. Introduce `Tenant` and `TenantMembership` (`userId`, `tenantId`, `role: OWNER | ADMIN | STAFF | VIEWER`) in `schema.prisma`, adding `tenantId String` and tenant-prefixed compound indexes (`@@unique([tenantId, sku])`, `@@unique([tenantId, slug])`, `@@index([tenantId, status, startDate, endDate])`) to `Category`, `InventoryItem`, `EventPackage`, `Booking`, `BookingItem`, and `TrackingEvent`.
    2. Resolve `req.tenantId` exclusively from verified server membership (`TenantMembership`) or verified tenant subdomain—never from unverified body/query params—and enforce tenant predicates via a Prisma Client Extension (`prisma.$extends`) + PostgreSQL Row-Level Security (`ENABLE ROW LEVEL SECURITY`) as defense-in-depth, while namespacing Socket.io rooms as `tenant:${tenantId}:admin:ops`.
- **Regression Test Specification:**
  Provision `Tenant_A` (`Admin_A`, `Item_A`, `Booking_A`) and `Tenant_B` (`Admin_B`, `Item_B`, `Booking_B`) in an integration test DB:
  1. Authenticate as `Admin_A` and call `GET /api/admin/bookings`, `GET /api/admin/clients`, `GET /api/admin/analytics`, `PATCH /api/admin/inventory/${Item_B.id}`, and `PATCH /api/admin/bookings/${Booking_B.id}/status`.
  2. Assert `GET` responses contain zero records from `Tenant_B` and cross-tenant `PATCH`/`DELETE` requests return `404 Not Found` with `Booking_B` and `Item_B` untouched in PostgreSQL.

---
### [AUDIT-007] Physical Inventory Overbooking via Unchecked Reverse Status Transitions & Unbounded Date Ranges
- **Severity:** `P0 - Critical`
- **Pillar:** `Pillar 3: SaaS Billing, Subscriptions, Quotas & Webhook Integrity`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Single Tenant`
- **Fix Effort:** `M (2h - 1d)`
- **Affected Locations:**
  - `server/src/services/booking.service.ts:L169-L218`
  - `server/src/services/availability.service.ts:L24-L46, L90-L107`
- **Observed Code:**
  ```ts
  // server/src/services/availability.service.ts:L95-L101
      booking: {
        status: {
          notIn: ['CANCELLED', 'COMPLETED'],
        },
        startDate: { lte: windowEnd },
        endDate: { gte: windowStart },
      },
  ```
  ```ts
  // server/src/services/booking.service.ts:L187-L190
  const updated = await prisma.booking.update({
    where: { id: input.bookingId },
    data: {
      status: input.status,
  ```
- **Root Cause & Failure / Exploit Scenario:**
  Two concrete flaws allow inventory locks to be corrupted or bypassed:
  1. **Reverse-Transition Physical Overbooking:** `computeAvailabilityMap` excludes `CANCELLED` and `COMPLETED` bookings from `bookedQuantity`. Because `COMPLETED` is an active column on the drag-and-drop Kanban board (`KanbanBoard.tsx:L142`), if an operator drags Booking A (4/4 Sailcloth Marquees) to `COMPLETED` (or transitions a `CANCELLED` booking via `PATCH /api/admin/bookings/:id/status`), all 4 marquees are immediately released and booked by Customer B (`CONFIRMED`). When the operator drags Booking A back from `COMPLETED` to `PREPPING` or `DISPATCHED`, `transitionBookingStatus` performs **zero `Serializable` availability check**—committing 8 booked marquees for the same weekend when only 4 physically exist.
  2. **Past-Date & Multi-Decade Lock Abuse:** `parseDateRange` (`availability.service.ts:L24-L46`) only checks `endDate < startDate`. It neither rejects `startDate` in the past (`1990-01-01`) nor caps `rentalDays` (e.g., `startDate: "2026-06-01", endDate: "2099-12-31"` = `26,876` days), allowing a single booking request to lock stock across 73 years.
- **Production-Grade Remediation:**
  1. Enforce date bounds in `parseDateRange` (e.g., `rentalDays <= 30`, and for new bookings `startDate >= todayUTC` and `endDate <= +730 days`).
  2. Wrap `transitionBookingStatus` inside a `Serializable` `$transaction`: Whenever `existing.status` is in `['CANCELLED', 'COMPLETED']` and `input.status` is an active stage (`notIn: ['CANCELLED', 'COMPLETED']`), re-verify stock availability for the booking's items before allowing reactivation:
  ```ts
  // server/src/services/booking.service.ts (inside transitionBookingStatus)
  const INACTIVE_STATUSES: BookingStatus[] = ['CANCELLED', 'COMPLETED'];

  const updated = await prisma.$transaction(
    async (tx) => {
      const existing = await tx.booking.findUnique({
        where: { id: input.bookingId },
        include: { items: { include: { inventoryItem: true } } },
      });
      if (!existing) throw new AppError(404, 'Booking not found', 'BOOKING_NOT_FOUND');

      const reactivating =
        INACTIVE_STATUSES.includes(existing.status) && !INACTIVE_STATUSES.includes(input.status);

      if (reactivating) {
        const itemIds = existing.items.map((i) => i.inventoryItemId);
        const availMap = await computeAvailabilityMap(tx, existing.startDate, existing.endDate, itemIds);
        const shortages = existing.items.filter(
          (i) => i.quantity > (availMap.get(i.inventoryItemId)?.availableQuantity ?? 0)
        );
        if (shortages.length > 0) {
          throw new AppError(
            409,
            'Cannot reactivate booking: required inventory has since been reserved for overlapping dates.',
            'INSUFFICIENT_INVENTORY_ON_REACTIVATE',
            shortages
          );
        }
      }

      const defaultNote = STATUS_DEFAULT_NOTES[input.status];
      return tx.booking.update({
        where: { id: input.bookingId },
        data: { ... },
        include: { ... },
      });
    },
    { isolationLevel: 'Serializable' }
  );
  ```
- **Regression Test Specification:**
  1. Seed an `InventoryItem` with `totalQuantity: 4`. Create Booking A for 4 units, transition Booking A to `COMPLETED`, create Booking B for 4 units on the same dates (succeeds), then call `PATCH /api/admin/bookings/${bookingA.id}/status` with `{ status: 'DISPATCHED' }`. Assert HTTP `409 INSUFFICIENT_INVENTORY_ON_REACTIVATE` and `bookingA.status === 'COMPLETED'`.
  2. Submit `POST /api/bookings` with `rentalDays > 30` or `startDate` in the past; assert HTTP `400`.

---
### [AUDIT-008] Missing RBAC Privilege Boundary Between `STAFF` and `ADMIN` Across Destructive Catalog, Financial Analytics & CRM Endpoints
- **Severity:** `P1 - High`
- **Pillar:** `Pillar 1: Multi-Tenancy, Data Isolation & RBAC (Existential SaaS Risk)`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Single Tenant`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `server/src/routes/admin.routes.ts:L22, L88-L331`
  - `client/src/components/admin/AdminDashboard.tsx:L42-L93`
- **Observed Code:**
  ```ts
  // server/src/routes/admin.routes.ts:L22
  router.use(requireAuth, requireRole('ADMIN', 'STAFF'));
  ```
  ```ts
  // server/src/routes/admin.routes.ts:L311-L325
  router.patch(
    '/clients/:id/notes',
    validateBody(updateClientNotesSchema),
    async (req: AuthRequest, res: Response, next: NextFunction) => {
      try {
        const id = paramId(req);
        const existing = await prisma.user.findUnique({ where: { id } });
        ...
        const updated = await prisma.user.update({
          where: { id },
          data: { notes: req.body.notes },
  ```
- **Root Cause & Failure / Exploit Scenario:**
  Trace path: `STAFF JWT (logistics@maisoneclat.com) -> /api/admin router.use(requireRole('ADMIN', 'STAFF')) -> Destructive Catalog / Financial Analytics / User Notes Mutation Sink`.
  1. Mounting `requireRole('ADMIN', 'STAFF')` once at line 22 with zero route-level `requireRole('ADMIN')` guards grants warehouse/delivery dispatch personnel (`STAFF`) full administrative privileges to:
     - Delete or soft-archive all catalog items and event packages (`DELETE /api/admin/inventory/:id`, `DELETE /api/admin/packages/:id`).
     - Reprice luxury packages/items to `$0` (`PATCH /api/admin/inventory/:id`, `PATCH /api/admin/packages/:id`).
     - Read confidential company revenue KPIs (`GET /api/admin/analytics`) and bulk-export the entire VIP client directory (`GET /api/admin/clients`).
  2. Additionally, `PATCH /api/admin/clients/:id/notes` (`L317-L325`) fails to scope `where: { id, role: 'CLIENT' }`, allowing a `STAFF` user to overwrite `User.notes` on `ADMIN` accounts (`admin@maisoneclat.com`).
- **Production-Grade Remediation:**
  Restrict `STAFF` strictly to logistics operations (`GET /api/admin/bookings`, `PATCH /api/admin/bookings/:id/status`, and read-only `GET /api/admin/inventory`), require `requireRole('ADMIN')` on all catalog mutations, financial analytics, and VIP CRM endpoints, and enforce `role === 'CLIENT'` when updating client notes:
  ```ts
  // server/src/routes/admin.routes.ts
  router.use(requireAuth, requireRole('ADMIN', 'STAFF'));

  // Operations routes accessible to both ADMIN and STAFF:
  // GET /bookings, PATCH /bookings/:id/status, GET /inventory, GET /packages

  // Restrict catalog mutations, financial analytics, and CRM directory strictly to ADMIN:
  router.post('/inventory', requireRole('ADMIN'), validateBody(createInventoryItemSchema), ...);
  router.patch('/inventory/:id', requireRole('ADMIN'), validateBody(updateInventoryItemSchema), ...);
  router.delete('/inventory/:id', requireRole('ADMIN'), ...);

  router.post('/packages', requireRole('ADMIN'), validateBody(createPackageSchema), ...);
  router.patch('/packages/:id', requireRole('ADMIN'), validateBody(updatePackageSchema), ...);
  router.delete('/packages/:id', requireRole('ADMIN'), ...);

  router.get('/analytics', requireRole('ADMIN'), ...);
  router.get('/clients', requireRole('ADMIN'), ...);
  router.patch('/clients/:id/notes', requireRole('ADMIN'), validateBody(updateClientNotesSchema), async (req, res, next) => {
    try {
      const id = paramId(req);
      const existing = await prisma.user.findFirst({ where: { id, role: 'CLIENT' } });
      if (!existing) throw new AppError(404, 'Client not found', 'CLIENT_NOT_FOUND');
      const updated = await prisma.user.update({
        where: { id },
        data: { notes: req.body.notes },
        select: { id: true, notes: true },
      });
      res.json({ client: updated });
    } catch (err) {
      next(err);
    }
  });
  ```
  Hide the `Inventory`, `Analytics`, and `Client CRM` tabs in `AdminDashboard.tsx` when `user.role !== 'ADMIN'`.
- **Regression Test Specification:**
  Authenticate as `STAFF` (`logistics@maisoneclat.com`):
  1. Assert `GET /api/admin/bookings` and `PATCH /api/admin/bookings/:id/status` return `200 OK`.
  2. Assert `DELETE /api/admin/inventory/:id`, `PATCH /api/admin/packages/:id`, `GET /api/admin/analytics`, `GET /api/admin/clients`, and `PATCH /api/admin/clients/:id/notes` all return `403 Forbidden`.
  3. Authenticate as `ADMIN` and call `PATCH /api/admin/clients/${adminUserId}/notes`; assert `404 CLIENT_NOT_FOUND`.

---
### [AUDIT-009] Cross-User Client Data Bleed via Unwiped TanStack Query Cache & Persisted `localStorage` Booking Store on Logout/User Switch
- **Severity:** `P1 - High`
- **Pillar:** `Pillar 6: React Frontend Architecture, State Isolation, Security & UX`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Single User`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `client/src/main.tsx:L8-L15`
  - `client/src/components/layout/Navbar.tsx:L42-L50`
  - `client/src/pages/LoginPage.tsx:L87-L99`
  - `client/src/lib/api.ts:L46-L48`
  - `client/src/hooks/useBookings.ts:L63-L72`
  - `client/src/hooks/useAdmin.ts:L13-L22, L52-L59, L96-L104, L128-L143`
  - `client/src/store/useBookingStore.ts:L76-L93, L195-L206`
- **Observed Code:**
  ```tsx
  // client/src/hooks/useBookings.ts:L63-L71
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
  ```
  ```tsx
  // client/src/components/layout/Navbar.tsx:L42-L50
  const handleLogout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    clearSession();
    navigate('/');
  };
  ```
- **Root Cause & Failure / Exploit Scenario:**
  Trace path: `User A views /dashboard (populates ['my-bookings'] with staleTime: 30_000 & saves estate address into localStorage 'maison-eclat-booking') -> Navbar.handleLogout() (never calls queryClient.clear() or resetAllBookingState()) -> User B logs in -> /dashboard renders User A's cached bookings & invoices immediately without network fetch`.
  1. None of the user-sensitive query keys (`['my-bookings']`, `['admin-bookings']`, `['admin-clients']`, `['admin-analytics']`, `['track-booking', code]`) include `user?.id`, and `queryClient` is confined inside `main.tsx` where neither `handleLogout`, `LoginPage`, nor `api.ts` 401 `clearSession()` clears it. Within the 30s `staleTime` window (and up to 5m `gcTime` while background-refetching), User B on a shared workstation or showroom tablet sees User A's private bookings and printable invoices.
  2. `useBookingStore` persists `venueAddress` and `notes` in `localStorage` (`maison-eclat-booking`) and even `resetWizard()` omits resetting `venueAddress`, `venueType`, `deliveryZone`, and dates—bleeding User A's private estate address into User B's checkout wizard.
- **Production-Grade Remediation:**
  1. Export a shared `queryClient` singleton from `client/src/lib/queryClient.ts`.
  2. Scope every user-authenticated query key by `user?.id` (e.g., `queryKey: ['my-bookings', user?.id]`).
  3. Centralize `performClientLogout()` to call `queryClient.clear()`, disconnect the active Socket.io instance, clear auth state, and reset `useBookingStore` (including `venueAddress`, `notes`, and `localStorage.removeItem('maison-eclat-booking')`):
  ```ts
  // client/src/hooks/useBookings.ts
  export function useMyBookings(enabled = true) {
    const userId = useAuthStore((s) => s.user?.id ?? 'anon');
    return useQuery({
      queryKey: ['my-bookings', userId],
      queryFn: ({ signal }) =>
        apiRequest<{ bookings: Booking[] }>('/api/bookings/my', { signal }).then((d) => d.bookings),
      enabled: enabled && userId !== 'anon',
    });
  }
  ```
  ```ts
  // Centralized session teardown invoked on logout and 401 expiry
  export function resetAllClientSessionState() {
    useAuthStore.getState().clearSession();
    useBookingStore.getState().fullReset();
    window.localStorage.removeItem('maison-eclat-booking');
    disconnectSocket();
    queryClient.clear();
  }
  ```
- **Regression Test Specification:**
  1. Render `<App />`, sign in as `User_A`, load `/dashboard` (populating `['my-bookings', User_A.id]`) and select a saved estate address in `/book`.
  2. Click Sign Out, immediately sign in as `User_B` within `< 5s`, and navigate to `/dashboard` and `/book`.
  3. Assert `User_B` never renders `User_A`'s bookings on first paint, `queryClient.getQueryData(['my-bookings', User_A.id])` is `undefined`, and `useBookingStore.getState().venueAddress === ''`.

---
### [AUDIT-010] Long-Lived Bearer `accessToken` Persisted in `localStorage` Alongside Broken Production `SameSite=None` Logout & Stateless Non-Revocable Refresh Tokens
- **Severity:** `P1 - High`
- **Pillar:** `Pillar 2: Authentication, Session Lifecycle & Cryptography`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `M (2h - 1d)`
- **Affected Locations:**
  - `client/src/store/useAuthStore.ts:L15-L37`
  - `server/src/routes/auth.routes.ts:L20-L28, L142-L181`
  - `server/src/middleware/auth.ts:L17-L47`
- **Observed Code:**
  ```ts
  // client/src/store/useAuthStore.ts:L27-L31
  name: 'maison-eclat-auth',
  partialize: (state) => ({
    user: state.user,
    accessToken: state.accessToken,
  }),
  ```
  ```ts
  // server/src/routes/auth.routes.ts:L20-L28 vs L178-L181
  function setRefreshCookie(res: Response, token: string): void {
    res.cookie(REFRESH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/api/auth',
    });
  }
  ...
  router.post('/logout', (_req, res: Response) => {
    res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });
    res.json({ ok: true });
  });
  ```
- **Root Cause & Failure / Exploit Scenario:**
  Four compounding session-lifecycle defects exist:
  1. **XSS Token Exfiltration:** `useAuthStore` persists a **2-hour** `accessToken` (`auth.ts:L18`) and full `user` PII in `window.localStorage`, even though an `HttpOnly` refresh cookie is already implemented.
  2. **Broken Production Logout (`clearCookie` Attribute Mismatch):** In `NODE_ENV === 'production'`, `setRefreshCookie` sets `secure: true, sameSite: 'none'`. `POST /api/auth/logout` calls `res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' })` **without passing `secure: true, sameSite: 'none'`**. Modern browsers reject clearing a `SameSite=None; Secure` cookie when those attributes are omitted—meaning **production users remain logged in via their refresh cookie even after clicking Sign Out**!
  3. **Zero Refresh-Token Revocation or Replay Detection:** `/api/auth/refresh` (`L149-L164`) verifies the JWT signature and mints a new refresh token without persisting token hashes/families (`jti`) in PostgreSQL. Stolen refresh tokens remain replayable for 7 full days across logouts, password resets, or staff terminations.
  4. **Missing `Origin` Check & JWT Algorithm/Claim Hardening:** `SameSite=None` cookies on `/api/auth/refresh` and `/api/auth/logout` lack `Origin` header verification against `env.CLIENT_URL`, and `jwt.verify` (`auth.ts:L26, L30`) omits explicit `{ algorithms: ['HS256'], issuer, audience }` constraints while trusting 2-hour cached JWT `role` claims for demoted staff.
- **Production-Grade Remediation:**
  1. Keep `accessToken` **in memory only** (do not persist in `localStorage`; reduce `expiresIn` to `'15m'`) and rehydrate on app mount via `POST /api/auth/refresh`.
  2. Pass identical cookie attributes to `res.clearCookie` and validate `Origin` on cookie-bearing `/api/auth/*` POST endpoints.
  3. Persist SHA-256 refresh token hashes with `familyId` and `revokedAt` in PostgreSQL to enforce one-time rotation and replay family revocation:
  ```ts
  // server/src/routes/auth.routes.ts
  const REFRESH_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: (env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax',
    path: '/api/auth',
  };

  function setRefreshCookie(res: Response, token: string): void {
    res.cookie(REFRESH_COOKIE_NAME, token, {
      ...REFRESH_COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  router.post('/logout', async (req, res: Response) => {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (token) {
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      await prisma.refreshSession.updateMany({
        where: { tokenHash, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    res.clearCookie(REFRESH_COOKIE_NAME, REFRESH_COOKIE_OPTIONS);
    res.json({ ok: true });
  });
  ```
- **Regression Test Specification:**
  1. Run `POST /api/auth/logout` with `NODE_ENV=production` and assert the `Set-Cookie` response header contains `Max-Age=0` (or past `Expires`), `Path=/api/auth`, `HttpOnly`, `Secure`, and `SameSite=None`.
  2. Capture `refreshToken_1` from login, rotate it via `POST /api/auth/refresh` (receiving `refreshToken_2`), then replay `refreshToken_1`; assert `401 INVALID_REFRESH_TOKEN` and assert subsequent use of `refreshToken_2` is also rejected (token-family replay revocation).
  3. Assert `window.localStorage.getItem('maison-eclat-auth')` never contains `accessToken`.

---
### [AUDIT-011] 401 Token Refresh Concurrency Storm — Missing Single-Flight Refresh Mutex in `apiRequest`
- **Severity:** `P1 - High`
- **Pillar:** `Pillar 6: React Frontend Architecture, State Isolation, Security & UX`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Single User`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `client/src/lib/api.ts:L34-L50`
- **Observed Code:**
  ```ts
  // client/src/lib/api.ts:L39-L49
  // Automatic silent refresh on 401 (except auth endpoints)
  if (res.status === 401 && !path.startsWith('/api/auth/')) {
    const refreshRes = await rawFetch('/api/auth/refresh', { method: 'POST' }, null);
    if (refreshRes.ok) {
      const refreshData = await refreshRes.json();
      setSession(refreshData.user, refreshData.accessToken);
      res = await rawFetch(path, options, refreshData.accessToken);
    } else {
      clearSession();
    }
  }
  ```
- **Root Cause & Failure / Exploit Scenario:**
  Trace path: `Expired accessToken -> Parallel mounts (e.g. StepSelection or AdminDashboard firing 3–5 concurrent queries) -> 5 simultaneous 401 responses -> 5 parallel POST /api/auth/refresh requests`.
  `apiRequest` has no shared in-flight Promise lock (`refreshMutex`). When a user returns to an open tab after `accessToken` expiry, every concurrent widget/hook receives `401` and fires its own `/api/auth/refresh` call simultaneously. Once server-side refresh-token rotation (`[AUDIT-010]`) is active, requests #2–#5 send the just-rotated old cookie, triggering refresh-token reuse detection and forcibly logging the user out mid-session.
- **Production-Grade Remediation:**
  Serialize all concurrent `401` refresh attempts behind a single shared module-scoped `refreshPromise`:
  ```ts
  // client/src/lib/api.ts
  let activeRefreshPromise: Promise<string | null> | null = null;

  async function refreshAccessTokenSingleFlight(): Promise<string | null> {
    if (!activeRefreshPromise) {
      activeRefreshPromise = (async () => {
        try {
          const refreshRes = await rawFetch('/api/auth/refresh', { method: 'POST' }, null);
          if (!refreshRes.ok) {
            useAuthStore.getState().clearSession();
            return null;
          }
          const refreshData = await refreshRes.json();
          useAuthStore.getState().setSession(refreshData.user, refreshData.accessToken);
          return refreshData.accessToken as string;
        } catch {
          useAuthStore.getState().clearSession();
          return null;
        } finally {
          activeRefreshPromise = null;
        }
      })();
    }
    return activeRefreshPromise;
  }

  export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
    const { accessToken } = useAuthStore.getState();
    let res = await rawFetch(path, options, accessToken);

    if (res.status === 401 && !path.startsWith('/api/auth/')) {
      const nextToken = await refreshAccessTokenSingleFlight();
      if (nextToken) {
        res = await rawFetch(path, options, nextToken);
      }
    }
    ...
  ```
- **Regression Test Specification:**
  Mock `fetch` so 5 parallel `apiRequest('/api/admin/...')` calls initially return `401`, and `/api/auth/refresh` resolves after `50ms` with `new_token`. Fire `Promise.all([...5 calls])` and assert `/api/auth/refresh` was invoked **exactly once** (`1` network call) while all 5 original requests retried with `Authorization: Bearer new_token` and resolved cleanly.

---
### [AUDIT-012] PostgreSQL `Serializable` Transaction Lacks `P2034` Retry Loop & Executes Tracking-Code Check Outside Transaction
- **Severity:** `P1 - High`
- **Pillar:** `Pillar 4: Database (PostgreSQL & Prisma) Security, Integrity & Performance`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Single Tenant`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `server/src/services/booking.service.ts:L42-L51, L73-L163`
- **Observed Code:**
  ```ts
  // server/src/services/booking.service.ts:L73-L79, L158-L163
  const trackingCode = await generateUniqueTrackingCode();

  // Serializable-grade atomic check-and-insert inside Prisma $transaction
  const booking = await prisma.$transaction(
    async (tx) => {
      const pricing = await calculateQuoteAndVerifyStock(tx, input);
  ...
    {
      isolationLevel: 'Serializable',
      maxWait: 5000,
      timeout: 10000,
    }
  );
  ```
- **Root Cause & Failure / Exploit Scenario:**
  1. **Unhandled PostgreSQL Serialization Aborts (`SQLSTATE 40001` / Prisma `P2034`):** PostgreSQL's `Serializable` Predicate Locking (`SSI`) intentionally aborts concurrent read-write transactions touching overlapping `InventoryItem` / `BookingItem` index pages with `P2034`—**even when plenty of inventory remains** (e.g., 500 Chiavari chairs in stock, and two brides simultaneously book 50 chairs each!). Both PostgreSQL and Prisma documentation mandate wrapping `Serializable` `$transaction` blocks in a bounded retry loop for `P2034`. Without retries, legitimate concurrent checkouts crash with `500 Internal server error`!
  2. **Tracking Code TOCTOU Outside Transaction:** `generateUniqueTrackingCode()` runs before `$transaction`, creating an unretried `P2002` unique-constraint crash on collision.
- **Production-Grade Remediation:**
  Wrap the `Serializable` `$transaction` in a bounded retry loop (up to 4 attempts with exponential jitter) specifically catching Prisma `P2034` (serialization conflict) and `P2002` on `trackingCode`, regenerating the CSPRNG tracking code per attempt:
  ```ts
  // server/src/services/booking.service.ts
  import { Prisma } from '@prisma/client';

  const MAX_TX_RETRIES = 4;

  for (let attempt = 1; attempt <= MAX_TX_RETRIES; attempt++) {
    const trackingCode = generateTrackingCode();
    try {
      const booking = await prisma.$transaction(
        async (tx) => {
          // ... existing stock check & tx.booking.create using trackingCode ...
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, maxWait: 5000, timeout: 10000 }
      );
      emitBookingCreated(booking);
      return booking;
    } catch (err) {
      const isRetryable =
        err instanceof Prisma.PrismaClientKnownRequestError &&
        (err.code === 'P2034' || err.code === 'P2002');
      if (isRetryable && attempt < MAX_TX_RETRIES) {
        const jitterMs = Math.floor(25 * Math.pow(2, attempt - 1) + Math.random() * 35);
        await new Promise((r) => setTimeout(r, jitterMs));
        continue;
      }
      throw err;
    }
  }
  ```
- **Regression Test Specification:**
  1. Seed an item with `totalQuantity: 100`. Fire 10 concurrent `createTransactionalBooking` requests for `quantity: 10` on identical dates via `Promise.all`. Assert **all 10 succeed (`201 Created`)** with zero `500`/`P2034` leaks, leaving `availableQuantity === 0`.
  2. Fire 10 concurrent requests for `quantity: 1` when `totalQuantity: 4`; assert **exactly 4 succeed (`201`)** and **6 fail cleanly with `409 INSUFFICIENT_INVENTORY`**.

---
### [AUDIT-013] UTC Midnight Date Parsing Shifts Displayed Event Start Dates Backwards by 1 Full Day Across North & South America
- **Severity:** `P1 - High`
- **Pillar:** `Pillar 3: SaaS Billing, Subscriptions, Quotas & Webhook Integrity`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `client/src/lib/format.ts:L16-L26`
  - `client/src/lib/utils.ts:L73-L77`
  - `server/src/services/availability.service.ts:L29-L38`
- **Observed Code:**
  ```ts
  // server/src/services/availability.service.ts:L29-L37
  const startDate = new Date(startStr);
  const endDate = new Date(endStr);
  ...
  startDate.setUTCHours(0, 0, 0, 0);
  endDate.setUTCHours(23, 59, 59, 999);
  ```
  ```ts
  // client/src/lib/format.ts:L16-L26
  export function formatDate(dateInput: string | Date, lang: string, includeTime = false): string {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (Number.isNaN(date.getTime())) return '';
    const locale = getLocaleCode(lang);
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    }).format(date);
  }
  ```
- **Root Cause & Failure / Exploit Scenario:**
  Trace path: `<input type="date" value="2026-06-20"> -> parseDateRange sets startDate = 2026-06-20T00:00:00.000Z & endDate = 2026-06-20T23:59:59.999Z -> Client in Montréal (America/Toronto, UTC-4) calls formatDate() without timeZone: 'UTC' -> Displays "Jun 19, 2026 – Jun 20, 2026"`.
  1. In ECMAScript, `new Date("2026-06-20")` and `2026-06-20T00:00:00.000Z` represent **UTC midnight**. When `Intl.DateTimeFormat` runs in any negative UTC timezone—including Maison Éclat's own Montréal headquarters (`UTC-5` / `UTC-4`)—`2026-06-20T00:00:00.000Z` is `2026-06-19 20:00 EDT`, shifting **every event `startDate` backwards by 1 calendar day** across the Booking Wizard sidebar, Cart Drawer, Client Dashboard, Printable Invoice, Live Tracker, and Admin Kanban cards!
  2. Simultaneously, because `endDate` is stored as `23:59:59.999Z` (`19:59 EDT`), `endDate` does *not* shift backwards in Montréal (though it shifts **forward** +1 day in Europe/Paris `UTC+2`!), turning a 1-day June 20 wedding into *"Jun 19, 2026 – Jun 20, 2026"* on the printed contract!
  3. In `client/src/lib/utils.ts:L73-L77`, `getFutureDateISO` mixes local `d.setDate(d.getDate() + daysFromNow)` with UTC `d.toISOString().split('T')[0]`, jumping an extra day forward after 19:00/20:00 local time in Montréal.
- **Production-Grade Remediation:**
  Format pure calendar event dates (`includeTime === false`) strictly in `timeZone: 'UTC'` (matching the backend's UTC day boundaries), while keeping local timezone formatting only for audit timestamps (`includeTime === true`, such as `TrackingEvent.createdAt`), and compute `getFutureDateISO` using local `YYYY-MM-DD` components:
  ```ts
  // client/src/lib/format.ts
  export function formatDate(dateInput: string | Date, lang: string, includeTime = false): string {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (Number.isNaN(date.getTime())) return '';
    const locale = getLocaleCode(lang);
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : { timeZone: 'UTC' }),
    }).format(date);
  }

  // client/src/lib/utils.ts
  export function getFutureDateISO(daysFromNow: number): string {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
  ```
- **Regression Test Specification:**
  Execute tests under `TZ=America/Toronto` (`UTC-4`) and `TZ=Europe/Paris` (`UTC+2`):
  1. Assert `formatDate('2026-06-20', 'en') === 'Jun 20, 2026'` in both timezones.
  2. Assert `formatDate('2026-06-20T00:00:00.000Z', 'en') === 'Jun 20, 2026'` and `formatDate('2026-06-20T23:59:59.999Z', 'en') === 'Jun 20, 2026'` in both timezones.

---
### [AUDIT-014] Full-Table In-Memory Analytics & Unbounded List Queries Trigger V8 Heap Exhaustion Under Scale & WebSocket Invalidation Storms
- **Severity:** `P1 - High`
- **Pillar:** `Pillar 4: Database (PostgreSQL & Prisma) Security, Integrity & Performance`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `M (2h - 1d)`
- **Affected Locations:**
  - `server/src/services/analytics.service.ts:L3-L25`
  - `server/src/routes/admin.routes.ts:L25-L64, L88-L102, L162-L176, L266-L309`
  - `server/src/routes/booking.routes.ts:L42-L66`
  - `server/src/routes/catalog.routes.ts:L23-L51`
  - `server/src/services/availability.service.ts:L90-L112`
  - `client/src/components/admin/AdminDashboard.tsx:L25-L33`
- **Observed Code:**
  ```ts
  // server/src/services/analytics.service.ts:L4-L16
  const [bookings, items, packages, clientsCount] = await Promise.all([
    prisma.booking.findMany({
      where: { status: { not: 'CANCELLED' } },
      include: {
        items: {
          include: {
            inventoryItem: { include: { category: true } },
            package: true,
          },
        },
      },
      orderBy: { startDate: 'asc' },
    }),
  ```
  ```tsx
  // client/src/components/admin/AdminDashboard.tsx:L25-L32
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
    queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
  };
  socket.on('admin:booking_created', refresh);
  socket.on('admin:booking_updated', refresh);
  ```
- **Root Cause & Failure / Exploit Scenario:**
  1. **Zero `.take` / Pagination Caps Across Every List Endpoint:** `getAdminAnalytics()`, `GET /api/admin/bookings`, `GET /api/admin/clients`, `GET /api/bookings/my`, and `GET /api/catalog/items` all run unbounded `findMany()` queries with 3-level nested `include` graphs.
  2. **WebSocket Read-Amplification Storm:** Whenever *any* Kanban card moves, `AdminDashboard.tsx` invalidates both `['admin-bookings']` and `['admin-analytics']` across *every* connected admin/staff browser simultaneously. With 10 connected staff tabs and 10,000 historical bookings (~60,000 `BookingItem` rows), a single status drag triggers 20 concurrent full-database object-graph hydrations into Node.js V8 memory, starving the Prisma connection pool and crashing the process with OOM.
  3. **In-Memory Sum Instead of SQL `GROUP BY`:** `computeAvailabilityMap` (`availability.service.ts:L90-L112`) fetches every overlapping `BookingItem` row into JS memory rather than using `db.bookingItem.groupBy({ by: ['inventoryItemId'], _sum: { quantity: true } })`.
- **Production-Grade Remediation:**
  1. Replace JS row-summing in `computeAvailabilityMap` with Prisma `groupBy` (`_sum: { quantity: true }`).
  2. Replace `getAdminAnalytics()` full-table loads with PostgreSQL `prisma.booking.aggregate()`, `prisma.booking.groupBy()`, and bounded `$queryRaw` monthly rollups (cached for 30s).
  3. Enforce cursor/offset pagination (`take: Math.min(limit, 100)`) on `/api/admin/bookings`, `/api/admin/clients`, `/api/bookings/my`, and `/api/catalog/items`:
  ```ts
  // server/src/services/availability.service.ts (SQL aggregation replacement for lines 90-112)
  const grouped = await db.bookingItem.groupBy({
    by: ['inventoryItemId'],
    where: {
      ...(inventoryItemIds && inventoryItemIds.length > 0
        ? { inventoryItemId: { in: inventoryItemIds } }
        : {}),
      booking: {
        status: { notIn: ['CANCELLED', 'COMPLETED'] },
        startDate: { lte: windowEnd },
        endDate: { gte: windowStart },
      },
    },
    _sum: { quantity: true },
  });

  const bookedByItem = new Map<string, number>(
    grouped.map((g) => [g.inventoryItemId, g._sum.quantity ?? 0])
  );
  ```
- **Regression Test Specification:**
  1. Request `GET /api/admin/bookings?limit=500` and assert the response enforces `bookings.length <= 100` and returns pagination metadata (`nextCursor` / `total`).
  2. Verify `computeAvailabilityMap` executes `GROUP BY "inventoryItemId"` rather than fetching individual `BookingItem` rows and produces identical `availableQuantity` values.

---
### [AUDIT-015] Unbounded Password Length Event-Loop DoS (`2MB` Payload into Pure-JS `bcryptjs`), 72-Byte Truncation, Cost Factor `10` & Missing Auth Brute-Force Rate Limit
- **Severity:** `P1 - High`
- **Pillar:** `Pillar 2: Authentication, Session Lifecycle & Cryptography`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `server/src/schemas/validation.ts:L3-L14`
  - `server/src/routes/auth.routes.ts:L65, L103-L140`
  - `server/src/app.ts:L28-L38`
- **Observed Code:**
  ```ts
  // server/src/schemas/validation.ts:L3-L14
  export const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
  ...
  export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
  });
  ```
  ```ts
  // server/src/routes/auth.routes.ts:L109-L120
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });
  if (!user) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }
  const valid = await bcrypt.compare(password, user.passwordHash);
  ```
- **Root Cause & Failure / Exploit Scenario:**
  1. **Node.js Event-Loop Blocking & Silent 72-Byte Truncation:** `express.json({ limit: '2mb' })` (`app.ts:L28`) combined with `z.string().min(1)` (no `.max(72)`) allows submitting 1.9MB strings as `password`. Because the server uses pure-JavaScript `bcryptjs` (`^2.4.3`) rather than worker-thread native C++ `bcrypt` or `argon2id`, synchronous UTF-8 preparation and key expansion run directly on the Node.js main thread, stalling concurrent requests—while legitimate passwords > 72 UTF-8 bytes are silently truncated so any suffix beyond byte 72 is ignored.
  2. **Missing Auth Rate Limit & Timing Enumeration Oracle:** `/api/auth/login` shares the global `600 req / 15 min` limiter (allowing 600 credential-stuffing attempts per IP every 15 minutes), uses cost factor `10` instead of `>= 12`, and returns in `< 2ms` when `!user` versus `~75–120ms` when `user` exists (timing user-enumeration oracle).
- **Production-Grade Remediation:**
  1. Cap `password` to `.max(72)` (or switch to `argon2` (`argon2id`) with `.max(256)`), increase `bcrypt` rounds to `12`, and execute a constant-time dummy hash comparison when `!user`.
  2. Mount a strict auth rate limiter (`10 attempts / 15 min` per IP + email key) on `/api/auth/login` and `/api/auth/register`:
  ```ts
  // server/src/schemas/validation.ts
  export const registerSchema = z.object({
    email: z.string().trim().email().max(254),
    password: z.string().min(8).max(72, 'Password must not exceed 72 characters'),
    fullName: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(6).max(30).optional(),
    preferredLang: z.enum(['en', 'fr']).default('en'),
  });

  export const loginSchema = z.object({
    email: z.string().trim().email().max(254),
    password: z.string().min(1).max(72),
  });
  ```
  ```ts
  // server/src/routes/auth.routes.ts
  const DUMMY_BCRYPT_HASH = '$2a$12$CwTycUXWue0Thq9StjUM0uJ8p4r1xY6Z7o1vV8K3l2M5n6P7q8R9S';

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many authentication attempts. Please try again in 15 minutes.' },
  });

  router.post('/login', authLimiter, validateBody(loginSchema), async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
      const targetHash = user?.passwordHash ?? DUMMY_BCRYPT_HASH;
      const valid = await bcrypt.compare(password, targetHash);
      if (!user || !valid) {
        throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
      }
      ...
  ```
- **Regression Test Specification:**
  1. Send `POST /api/auth/login` with a 100-character password; assert `400 Validation failed` before `bcrypt.compare` executes.
  2. Send 11 failed `POST /api/auth/login` requests from the same IP; assert the 11th returns `429 Too Many Requests`.

---
### [AUDIT-016] Missing `trust proxy` Configuration & Single-Instance Memory Rate-Limit / Socket.io Store Break Multi-Instance & Reverse-Proxy Deployments
- **Severity:** `P1 - High`
- **Pillar:** `Pillar 5: Express.js & Node.js Runtime Security, Resilience & Event Loop`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `M (2h - 1d)`
- **Affected Locations:**
  - `server/src/app.ts:L13-L38`
  - `server/src/sockets/io.ts:L7-L14, L46-L56`
- **Observed Code:**
  ```ts
  // server/src/app.ts:L13, L31-L38
  const app = express();
  // Note: app.set('trust proxy', ...) is completely absent!
  ...
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 600,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api', apiLimiter);
  ```
- **Root Cause & Failure / Exploit Scenario:**
  1. **Platform-Wide Self-DoS Behind Load Balancers:** Behind Nginx, Cloudflare, AWS ALB, Render, or Railway, `app.set('trust proxy', 1)` is required so `req.ip` reads the rightmost trusted proxy hop of `X-Forwarded-For`. Without it, `req.ip` equals the internal reverse-proxy IP for **every user on the internet**—causing all customers and admins globally to share a single `600 req / 15 min` bucket and receive `429 Too Many Requests` under normal traffic (`~40 req/min` across all visitors).
  2. **Horizontal Scaling Split-Brain:** Neither `express-rate-limit` nor `SocketIOServer` configures a Redis backing store/adapter (`rate-limit-redis`, `@socket.io/redis-adapter`). Across $N \ge 2$ container replicas, rate limits multiply by $N$, Socket.io HTTP long-polling upgrades fail with `400 Session ID unknown` without sticky sessions, and `emitBookingUpdate()` on Replica A never reaches live trackers or admin Kanban boards connected to Replica B.
- **Production-Grade Remediation:**
  1. Configure `app.set('trust proxy', env.TRUST_PROXY_HOPS)` (default `1` in production) in `server/src/app.ts`.
  2. Back `express-rate-limit` with `RedisStore` (`rate-limit-redis`) and attach `@socket.io/redis-adapter` to `SocketIOServer` whenever `REDIS_URL` is configured:
  ```ts
  // server/src/app.ts
  if (env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }
  ```
  ```ts
  // server/src/sockets/io.ts (multi-instance Redis pub/sub adapter)
  import { createAdapter } from '@socket.io/redis-adapter';
  import { createClient } from 'redis';

  if (env.REDIS_URL) {
    const pubClient = createClient({ url: env.REDIS_URL });
    const subClient = pubClient.duplicate();
    await Promise.all([pubClient.connect(), subClient.connect()]);
    io.adapter(createAdapter(pubClient, subClient));
  }
  ```
- **Regression Test Specification:**
  1. Start `app` with `NODE_ENV=production`, send requests from two distinct `X-Forwarded-For` client IPs through a single proxy socket IP, and assert `express-rate-limit` tracks separate rate-limit counters per client IP rather than collapsing them into one bucket.
  2. Launch two API worker processes sharing a test Redis instance; connect Socket Client 1 to Worker A (`booking:ME-2026-TEST`) and trigger `PATCH /api/admin/bookings/:id/status` on Worker B; assert Client 1 receives `booking:updated`.

---
### [AUDIT-017] IEEE-754 `Float` Monetary Columns & Package Line-Item Rounding Drift Cause Official Invoice Sums to Mismatch Subtotals
- **Severity:** `P1 - High`
- **Pillar:** `Pillar 3: SaaS Billing, Subscriptions, Quotas & Webhook Integrity`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Single Tenant`
- **Fix Effort:** `M (2h - 1d)`
- **Affected Locations:**
  - `server/prisma/schema.prisma:L80-L82, L106, L150-L156, L181`
  - `server/src/services/availability.service.ts:L238-L253, L282-L284`
  - `server/src/services/analytics.service.ts:L27, L42-L43, L143`
  - `client/src/components/dashboard/InvoiceModal.tsx:L102-L120`
  - `client/src/lib/format.ts:L7-L14`
- **Observed Code:**
  ```prisma
  // server/prisma/schema.prisma:L150-L156, L181
  subtotal        Float
  deliveryFee     Float
  setupFee        Float
  damageWaiverFee Float           @default(0)
  depositAmount   Float
  taxAmount       Float
  totalAmount     Float
  ...
  unitPrice       Float
  ```
  ```ts
  // server/src/services/availability.service.ts:L238-L253
  const packageTotal = Math.round(pkg.basePrice * scaleFactor * multiDayMultiplier * 100) / 100;
  subtotal += packageTotal;
  ...
  for (const pi of pkg.items) {
    const scaledQty = Math.max(1, Math.round(pi.quantity * scaleFactor));
    const itemShare =
      totalPkgItemWeight > 0
        ? ((pi.inventoryItem.pricePerDay * scaledQty) / totalPkgItemWeight) * packageTotal
        : packageTotal / Math.max(1, pkg.items.length);
    const unitPrice = Math.round((itemShare / scaledQty) * 100) / 100;
  ```
- **Root Cause & Failure / Exploit Scenario:**
  1. **Invoice Line-Sum Accounting Mismatch:** When expanding a package (e.g., *Corporate Gala*, `150` Chiavari Chairs + `150` Limoges Place Settings), `packageTotal` (`$9,800.00`) is added directly to `booking.subtotal`, while each constituent `BookingItem.unitPrice` is rounded to 2 decimals *per unit* (`Math.round((itemShare / 150) * 100) / 100`). When `InvoiceModal.tsx:L106` renders `line.unitPrice * line.quantity`, per-unit rounding errors multiply by `150`, causing the sum of printed invoice line items to diverge from `Subtotal` by up to **±$1.50 per package**!
  2. **IEEE-754 Binary Float Drift:** Every currency field in PostgreSQL uses binary `DOUBLE PRECISION` (`Float`), and `analytics.service.ts:L42, L143` accumulates `existing.revenue += Math.round(...) / 100` in loops without rounding the final bucket sum, emitting values like `14285.300000000001`. Additionally, `formatCurrency` (`client/src/lib/format.ts:L12`) uses `amount % 1 === 0 ? 0 : 2` (which breaks on unrounded floats like `19.99 * 3 = 59.970000000000006`) and hardcodes `currency: 'USD'` despite Montréal QC billing addresses.
- **Production-Grade Remediation:**
  1. Migrate monetary fields in `schema.prisma` to integer cents (`Int`, e.g., `subtotalCents`) or `@db.Decimal(12, 2)`, and store an explicit `lineTotal` (`Int` cents / `Decimal(12, 2)`) on `BookingItem` using largest-remainder cent allocation so $\sum \text{lineTotal} \equiv \text{packageTotal}$ to the exact cent:
  ```ts
  // Exact cent-allocation helper for package lines
  const packageTotalCents = Math.round(pkg.basePrice * scaleFactor * multiDayMultiplier * 100);
  let allocatedCents = 0;
  pkg.items.forEach((pi, idx) => {
    const scaledQty = Math.max(1, Math.round(pi.quantity * scaleFactor));
    const isLast = idx === pkg.items.length - 1;
    const lineTotalCents = isLast
      ? packageTotalCents - allocatedCents
      : Math.round(((pi.inventoryItem.pricePerDay * scaledQty) / totalPkgItemWeight) * packageTotalCents);
    allocatedCents += lineTotalCents;
    // Persist lineTotalCents alongside unitPriceCents so invoice line totals sum identically to subtotal
  });
  ```
  2. In `client/src/lib/format.ts`, enforce `minimumFractionDigits: 2, maximumFractionDigits: 2` on invoice currency columns and align `currency: 'CAD'` (or tenant-configured currency).
- **Regression Test Specification:**
  Compute quotes across all 4 seeded packages at `guestTier` values `[50, 85, 100, 140, 180, 200]` and `rentalDays` `[1, 2, 3]`; assert that for every generated booking, `Math.round(lines.reduce((s, l) => s + l.lineTotal, 0) * 100) === Math.round(quote.subtotal * 100)` with **zero** 1-cent discrepancy.

---
### [AUDIT-018] Frontend Package & Cart Price Estimators Ignore Multi-Day Multiplier & Guest-Tier Stock Scaling (`guestCount` → `guestTier` `400` Contract Drift)
- **Severity:** `P2 - Medium`
- **Pillar:** `Pillar 8: Architecture, API Contracts, Type Safety & Test Coverage`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `client/src/components/layout/CartDrawer.tsx:L29-L39`
  - `client/src/components/landing/PackagesBento.tsx:L104-L109, L154`
  - `client/src/components/booking/StepSelection.tsx:L109-L112, L166`
  - `client/src/components/booking/StepEventDetails.tsx:L104-L114`
  - `client/src/store/useBookingStore.ts:L111`
  - `client/src/components/booking/BookingWizard.tsx:L128-L137, L330`
  - `server/src/schemas/validation.ts:L45-L56`
  - `server/src/routes/catalog.routes.ts:L107-L115`
- **Observed Code:**
  ```tsx
  // client/src/components/booking/StepEventDetails.tsx:L105-L107
  <input type="number" min={10} max={1500} step={10} value={guestCount} ... />

  // client/src/components/booking/StepSelection.tsx:L166
  onClick={() => togglePackage(pkg, guestCount)}
  ```
  ```ts
  // server/src/schemas/validation.ts:L45-L48, L55
  export const bookingPackageInputSchema = z.object({
    packageId: z.string().min(1),
    guestTier: z.number().int().min(20).max(500).default(100),
  });
  ...
  guestCount: z.number().int().min(10).max(2000).default(100),
  ```
- **Root Cause & Failure / Exploit Scenario:**
  Three frontend-backend contract mismatches degrade checkout reliability:
  1. **Silent `400` Quote Failure on Valid Guest Counts:** `StepEventDetails` permits `guestCount` from `10` to `1500` (and backend `quotePreviewSchema` permits `10..2000`), yet `StepSelection` passes `guestCount` directly into `package.guestTier`, which backend `bookingPackageInputSchema` restricts to `min(20).max(500)`! Selecting `15` or `600` guests and clicking any package causes `POST /api/bookings/quote` to fail with `400`. Worse, because `BookingWizard.tsx:L133, L330` checks `if (quote && quote.shortages.length > 0)`, an errored (`undefined`) `quote` **fails open**, letting the user advance to Step 3 where checkout fails!
  2. **33%+ Multi-Day Price Under-Quoting in UI:** The default wizard dates (`+14d` to `+15d`) equal `2` rental days (`multiDayMultiplier = 1.5x` on the server), yet `PackagesBento.tsx`, `StepSelection.tsx`, and `CartDrawer.tsx` omit `multiDayMultiplier`, displaying `$5,400` on the card while the adjacent quote sidebar charges `$8,100`.
  3. **Unscaled Package Availability Badge:** `GET /api/catalog/packages` (`catalog.routes.ts:L109-L110`) checks `avail < pi.quantity` at `1.0x` base guests, ignoring the user's selected `150`/`200+` `guestTier` pill in `PackagesBento.tsx`—badging packages as *"Available"* in green when `2.0x` scaled stock is actually short.
- **Production-Grade Remediation:**
  1. Clamp `guestTier` in `useBookingStore.togglePackage` (or widen `bookingPackageInputSchema.guestTier` to `min(10).max(2000)` to match `guestCount`), and block advancing past Step 1 / submitting Step 3 whenever `!quote || quoteLoading || quoteIsError`.
  2. Share a single pure `computeMultiDayMultiplier(startDate, endDate)` helper across `CartDrawer`, `PackagesBento`, and `StepSelection`, and pass `guestTier` to `GET /api/catalog/packages`:
  ```ts
  // Shared frontend pricing multiplier matching availability.service.ts:L228
  export function getMultiDayMultiplier(startStr: string, endStr: string): number {
    const start = new Date(`${startStr}T00:00:00.000Z`);
    const end = new Date(`${endStr}T23:59:59.999Z`);
    const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86_400_000));
    return days <= 1 ? 1 : 1 + (days - 1) * 0.5;
  }
  ```
- **Regression Test Specification:**
  1. Set `guestCount = 600` (and `guestCount = 10`), select a package, and call `POST /api/bookings/quote`; assert `200 OK` with valid scaled pricing instead of `400 Validation failed`.
  2. Select a 2-day date range in `CartDrawer` and assert `estimatedSubtotal` matches `quote.subtotal` (`1.5x` 1-day rate).

---
### [AUDIT-019] Impossible Booking Cancellation in Admin & Client UI and Missing Inventory Stock-Floor Validation (`maintenanceQuantity > totalQuantity`)
- **Severity:** `P2 - Medium`
- **Pillar:** `Pillar 8: Architecture, API Contracts, Type Safety & Test Coverage`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Single Tenant`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `client/src/lib/utils.ts:L9-L17`
  - `client/src/components/admin/KanbanBoard.tsx:L142, L265-L269, L360-L364`
  - `client/src/components/admin/InventoryManager.tsx:L322-L372`
  - `server/src/schemas/validation.ts:L89-L106`
  - `server/src/routes/admin.routes.ts:L120-L159, L243-L253`
- **Observed Code:**
  ```tsx
  // client/src/components/admin/KanbanBoard.tsx:L360-L364
  {ACTIVE_LIFECYCLE_STAGES.map((st) => (
    <option key={st} value={st} className="bg-charcoal text-white">
      {t(`statuses.${st}.label`)} — {t(`statuses.${st}.short`)}
    </option>
  ))}
  ```
  ```ts
  // server/src/schemas/validation.ts:L99-L100, L106
  totalQuantity: z.number().int().min(0),
  maintenanceQuantity: z.number().int().min(0).default(0),
  ...
  export const updateInventoryItemSchema = createInventoryItemSchema.partial();
  ```
- **Root Cause & Failure / Exploit Scenario:**
  1. **Dead `CANCELLED` Lifecycle in UI:** `ACTIVE_LIFECYCLE_STAGES` omits `'CANCELLED'`, and `KanbanBoard.tsx` uses `ACTIVE_LIFECYCLE_STAGES` for both its Kanban columns and its status `<select>` dropdowns—while `ClientDashboard.tsx` has no Cancel button or endpoint at all. Operators have **zero UI mechanism to cancel a booking and release locked inventory**, and if a booking is cancelled via raw API, it disappears completely from Kanban Board View! (Similarly, `DELETE /api/admin/packages/:id` exists on the server at `admin.routes.ts:L243` but has no hook in `useAdmin.ts` and no Archive button in `InventoryManager.tsx`).
  2. **Invalid Stock Floor (`maintenanceQuantity > totalQuantity`):** Neither `createInventoryItemSchema` nor `PATCH /api/admin/inventory/:id` validates `maintenanceQuantity <= totalQuantity` or checks whether reducing `totalQuantity` below currently reserved upcoming bookings creates silent fulfillment deficits!
- **Production-Grade Remediation:**
  1. Add `'CANCELLED'` to the Edit Modal & Table View status options (plus a status filter pill for `CANCELLED` in `KanbanBoard.tsx`), and wire `useDeletePackage()` into `InventoryManager.tsx`.
  2. Add cross-field validation on inventory creation/updates so `maintenanceQuantity <= totalQuantity` and warn/reject reductions below active upcoming booked peak demand:
  ```ts
  // server/src/schemas/validation.ts
  export const createInventoryItemSchema = baseInventoryItemSchema.refine(
    (d) => d.maintenanceQuantity <= d.totalQuantity,
    { message: 'maintenanceQuantity cannot exceed totalQuantity', path: ['maintenanceQuantity'] }
  );
  ```
  In `PATCH /api/admin/inventory/:id`, load `existing` when only one of `totalQuantity` or `maintenanceQuantity` is patched, verifying `nextMaintenance <= nextTotal`.
- **Regression Test Specification:**
  1. Render `<KanbanBoard />`, open the Edit Dispatch Modal for an active booking, assert `'CANCELLED'` is selectable, submit, and verify the booking transitions to `CANCELLED` and releases stock.
  2. Send `POST /api/admin/inventory` with `{ totalQuantity: 5, maintenanceQuantity: 10 }` and assert `400 Validation failed`.

---
### [AUDIT-020] Unhandled Prisma Errors (`P2002`, `P2003`, `P2025`) & Unvalidated `req.query.status as never` Cast Leak `500` Failures
- **Severity:** `P2 - Medium`
- **Pillar:** `Pillar 5: Express.js & Node.js Runtime Security, Resilience & Event Loop`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Single Tenant`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `server/src/middleware/error.ts:L16-L35`
  - `server/src/routes/admin.routes.ts:L27-L31, L104-L159, L178-L253`
- **Observed Code:**
  ```ts
  // server/src/routes/admin.routes.ts:L27-L31
  const { status, search } = req.query as Record<string, string | undefined>;
  const bookings = await prisma.booking.findMany({
    where: {
      ...(status && status !== 'ALL' ? { status: status as never } : {}),
  ```
  ```ts
  // server/src/middleware/error.ts:L22-L34
  if (err instanceof AppError) { ... }
  console.error('[Server Error]', err);
  res.status(500).json({ error: 'Internal server error' });
  ```
- **Root Cause & Failure / Exploit Scenario:**
  1. `GET /api/admin/bookings?status=INVALID` bypasses Zod `validateQuery` via `status as never`, causing Prisma to throw `PrismaClientValidationError` (`500 Internal server error`).
  2. Admin CRUD handlers (`POST/PATCH/DELETE /api/admin/inventory` and `/api/admin/packages`) do not translate known Prisma request errors: duplicate `InventoryItem.sku` or `EventPackage.slug` (`P2002`), duplicate `inventoryItemId` entries inside `createPackageSchema.items` (`P2002` on `@@unique([packageId, inventoryItemId])`), invalid `categoryId`/`inventoryItemId` foreign keys (`P2003`), or non-existent `:id` targets (`P2025`) all crash into `errorHandler` as `500 Internal server error`.
- **Production-Grade Remediation:**
  Validate `GET /api/admin/bookings` query params with `validateQuery(...)`, enforce unique `inventoryItemId`s inside `createPackageSchema.items`, and map `Prisma.PrismaClientKnownRequestError` codes centrally in `errorHandler`:
  ```ts
  // server/src/middleware/error.ts
  import { Prisma } from '@prisma/client';

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({ error: 'A record with this unique identifier already exists', code: 'DUPLICATE_RECORD' });
      return;
    }
    if (err.code === 'P2025') {
      res.status(404).json({ error: 'Requested record was not found', code: 'NOT_FOUND' });
      return;
    }
    if (err.code === 'P2003') {
      res.status(400).json({ error: 'Referenced relation ID does not exist', code: 'INVALID_REFERENCE' });
      return;
    }
  }
  ```
- **Regression Test Specification:**
  1. Call `GET /api/admin/bookings?status=BOGUS` and assert `400 Invalid query parameters` (not `500`).
  2. Call `POST /api/admin/inventory` with an existing `sku` (`'ME-TNT-001'`) and assert `409 DUPLICATE_RECORD`; call `DELETE /api/admin/inventory/nonexistent_id` and assert `404 NOT_FOUND`.

---
### [AUDIT-021] High-Severity Dependency CVEs (`zod`, `ws`, `effect`, `deepmerge-ts`, `i18next`) Confirmed via `npm audit --omit=dev`
- **Severity:** `P2 - Medium`
- **Pillar:** `Pillar 10: DevOps, Supply Chain, Containers & Production Readiness`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `server/package.json:L19-L42` (`server/package-lock.json`)
  - `client/package.json:L12-L40` (`client/package-lock.json`)
- **Observed Code:**
  ```json
  // server/package.json:L20, L30, L36, L39
  "@prisma/client": "^6.4.1",
  "zod": "^3.24.2",
  "@types/express": "^5.0.0",
  "prisma": "^6.4.1"

  // client/package.json:L17, L25, L27
  "i18next": "^24.2.2",
  "socket.io-client": "^4.8.1",
  "zod": "^3.24.2"
  ```
- **Root Cause & Failure / Exploit Scenario:**
  Local read-only `npm audit --omit=dev` execution against `server` and `client` lockfiles confirmed **10 production vulnerabilities (9 High, 1 Moderate)**:
  - `zod < 4.6.6` (**High** — `GHSA-mrhx-c7xc-m3w5`: Memory exhaustion while validating oversized constrained collections—compounded by unbounded `.array(...)` schemas in `validation.ts:L20, L58, L59, L121`).
  - `ws 8.0.0 - 8.22.2` via `socket.io-client -> engine.io-client` (**High** — `GHSA-37g9-w4hg-h9qr`: Memory exhaustion DoS via unbounded automatic pong responses).
  - `effect <= 3.22.0` & `deepmerge-ts < 8.0.0` via `prisma / @prisma/config` (**High** — `GHSA-7589-6fvf-x4pw` ReDoS & `GHSA-ggr8-5vv4-36mx` recursive merge stack exhaustion; note `prisma` CLI is a build/dev tool, not needed at runtime if `prisma migrate deploy` runs in an init job).
  - `i18next < 26.3.4` (**Moderate** — `GHSA-6jcc-5g8w-32mx`: `deepExtend` recurses into inherited built-ins, enabling shared built-in corruption DoS).
  - Additionally, `server/package.json:L25, L36` pairs `express: "^4.21.2"` runtime with `@types/express: "^5.0.0"`, masking Express 4 vs Express 5 `req.params` and async promise rejection type differences!
- **Production-Grade Remediation:**
  1. Pin `@types/express` to `^4.17.21` to match Express 4.21.2 (or upgrade `express` to `^5.1.0`), add explicit `.max(100)` bounds on every `z.array(...)` in `server/src/schemas/validation.ts` (`savedAddresses`, `packages`, `items`), and apply `overrides` / upgrades for `ws >= 8.22.3`, `i18next >= 26.3.4`, `deepmerge-ts >= 8.0.0`, `effect >= 3.22.1`, and patched `zod`.
- **Regression Test Specification:**
  Run `npm --prefix server audit --omit=dev --audit-level=high` and `npm --prefix client audit --omit=dev --audit-level=moderate` in CI and assert exit code `0`, followed by `npm run build` succeeding cleanly.

---
### [AUDIT-022] Missing `SIGTERM`/`SIGINT` Graceful Shutdown, Superficial `/api/health` Readiness Probe, Absent Production `Dockerfile`s & Zero CI/CD Pipeline
- **Severity:** `P2 - Medium`
- **Pillar:** `Pillar 10: DevOps, Supply Chain, Containers & Production Readiness`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Internal / Ops`
- **Fix Effort:** `M (2h - 1d)`
- **Affected Locations:**
  - `server/src/index.ts:L1-L11`
  - `server/src/app.ts:L40-L46`
  - `docker-compose.yml:L1-L21`
  - `.gitignore:L1-L8`
- **Observed Code:**
  ```ts
  // server/src/index.ts:L6-L11
  const server = http.createServer(app);
  initSocketIO(server);

  server.listen(env.PORT, () => {
    console.log(`✨ Maison Éclat API & Live Socket Gateway listening on http://localhost:${env.PORT}`);
  });
  ```
  ```ts
  // server/src/app.ts:L40-L46
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'maison-eclat-api',
      timestamp: new Date().toISOString(),
    });
  });
  ```
- **Root Cause & Failure / Exploit Scenario:**
  1. **Abrupt Connection Drops on Deploy:** `server/src/index.ts` registers no `SIGTERM` or `SIGINT` handlers. During rolling container restarts, in-flight `Serializable` booking transactions, HTTP requests, and WebSocket connections are severed immediately without draining `server.close()`, `io.close()`, or `prisma.$disconnect()`.
  2. **Blind Readiness Probe:** `/api/health` returns `200 OK` even when PostgreSQL is unreachable, causing orchestrators (ECS/Kubernetes/Railway) to route live traffic to broken instances.
  3. **Missing Containerization, Secret Hygiene & CI Gates:** No multi-stage non-root `Dockerfile` exists for `server` or `client`; `.gitignore` misses `.env.*` variants (`.env.production`, `.env.staging`), while live `server/.env` and `client/.env` files sit in the workspace directory; and zero `.github/workflows` CI checks enforce typecheck, audit, lint, or tests.
- **Production-Grade Remediation:**
  Split `/api/healthz` (liveness) from `/api/readyz` (PostgreSQL `SELECT 1` readiness) and implement graceful shutdown with a bounded force-exit timeout in `server/src/index.ts`:
  ```ts
  // server/src/app.ts
  app.get('/api/readyz', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: 'ready', timestamp: new Date().toISOString() });
    } catch {
      res.status(503).json({ status: 'degraded', error: 'Database unreachable' });
    }
  });
  ```
  ```ts
  // server/src/index.ts
  const io = initSocketIO(server);

  async function shutdown(signal: string) {
    console.info(`[Shutdown] Received ${signal}, draining connections...`);
    const forceTimer = setTimeout(() => process.exit(1), 10_000).unref();
    io.close();
    server.close(async () => {
      await prisma.$disconnect();
      clearTimeout(forceTimer);
      process.exit(0);
    });
  }

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
  ```
- **Regression Test Specification:**
  1. Mock `prisma.$queryRaw` to reject and assert `GET /api/readyz` returns `503 Service Unavailable` while `GET /api/health` returns `200 OK`.
  2. Emit `SIGTERM` to a running server process with an open keep-alive request and assert `server.close` and `prisma.$disconnect` complete with exit code `0`.

---
### [AUDIT-023] Zero Automated Test Coverage Across Backend & Frontend (`0` Test Suites for Serializable Concurrency, Auth, RBAC, or Pricing)
- **Severity:** `P2 - Medium`
- **Pillar:** `Pillar 8: Architecture, API Contracts, Type Safety & Test Coverage`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Internal / Ops`
- **Fix Effort:** `L (> 1d)`
- **Affected Locations:**
  - `package.json:L6-L18`
  - `server/package.json:L5-L15`
  - `client/package.json:L6-L11`
- **Observed Code:**
  ```json
  // package.json:L16-L17 (no "test" script exists anywhere in root, server, or client)
  "typecheck": "npm --prefix server run typecheck && npm --prefix client run typecheck",
  "build": "npm --prefix server run build && npm --prefix client run build"
  ```
- **Root Cause & Failure / Exploit Scenario:**
  Not a single `.test.ts`, `.spec.ts`, Vitest, Jest, Supertest, or Playwright configuration exists in the repository. High-risk financial math (`calculateQuoteAndVerifyStock`), concurrent `Serializable` stock locking (`createTransactionalBooking`), RBAC role boundaries (`CLIENT` vs `STAFF` vs `ADMIN`), Socket.io room authorization, and timezone date formatting have zero automated regression protection.
- **Production-Grade Remediation:**
  Add `vitest` + `supertest` in `/server` (running against an isolated test PostgreSQL schema) and `vitest` + `@testing-library/react` in `/client`, wiring `"test": "npm --prefix server test && npm --prefix client test"` into root `package.json` and blocking merges in CI covering:
  1. Concurrent stock exhaustion + `P2034` retry matrix (`10` parallel bookings competing for `4` marquee tents).
  2. RBAC denial matrix (`CLIENT` and `STAFF` denied on `ADMIN`-only routes & `join:admin` socket room).
  3. Exact cent-level pricing, multi-day curve, damage-waiver deposit cap, and `TZ=America/Toronto` date formatting.
  4. Auth refresh-token rotation, replay family revocation, and client cache teardown on logout.
- **Regression Test Specification:**
  Execute `npm test` from the workspace root in CI against a clean ephemeral PostgreSQL container and assert `100%` pass rate across all 4 security/concurrency test suites.

---
### [AUDIT-024] Missing Structured Redacted Logging, Immutable B2B Audit Logs & GDPR Right-to-Erasure Lifecycle
- **Severity:** `P2 - Medium`
- **Pillar:** `Pillar 9: Observability, Audit Trails & SaaS Compliance (GDPR / SOC2)`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `M (2h - 1d)`
- **Affected Locations:**
  - `server/src/middleware/error.ts:L31`
  - `server/src/routes/admin.routes.ts:L66-L159, L178-L253, L311-L331`
  - `server/src/routes/auth.routes.ts:L52-L216`
  - `server/prisma/schema.prisma:L39-L55, L188-L199`
- **Observed Code:**
  ```ts
  // server/src/middleware/error.ts:L31
  console.error('[Server Error]', err);

  // server/src/routes/admin.routes.ts:L77
  actorName: req.user!.fullName,
  ```
- **Root Cause & Failure / Exploit Scenario:**
  1. **Unstructured & Unredacted Error Logging:** `console.error('[Server Error]', err)` dumps raw Error/Prisma objects (which can include query parameters containing customer PII) without JSON structure, `requestId` correlation, or PII redaction.
  2. **Zero Immutable Audit Trail for High-Risk Mutations:** Price changes (`PATCH /api/admin/inventory/:id`), item/package deletions, CRM note edits (`PATCH /api/admin/clients/:id/notes`), and failed/successful admin logins produce **zero audit records**. Even `TrackingEvent.createdBy` stores a mutable display string (`req.user!.fullName`) rather than an immutable `actorUserId` foreign key.
  3. **GDPR Right-to-Erasure & Data Portability Gap:** No endpoint or service exists to export a customer's personal data or anonymize PII (`User.email`, `User.fullName`, `User.phone`, `User.savedAddresses`, and denormalized `Booking.guestName` / `guestEmail` / `guestPhone` / `venueAddress`) while preserving anonymized financial ledger rows for tax retention.
- **Production-Grade Remediation:**
  1. Adopt `pino` + `pino-http` with `redact: ['req.headers.authorization', 'req.headers.cookie', 'req.body.password', 'res.headers["set-cookie"]']` and `crypto.randomUUID()` `requestId` propagation.
  2. Add an append-only `AuditLog` model (`id`, `actorUserId`, `actorRole`, `action`, `entityType`, `entityId`, `beforeJson`, `afterJson`, `ipAddress`, `createdAt`) recorded inside transactions for all `/api/admin/*` and `/api/auth/*` security events.
  3. Implement `DELETE /api/auth/account` (and admin GDPR erasure helper) that revokes sessions, deletes `savedAddresses`, and anonymizes `Booking` PII fields while retaining financial totals.
- **Regression Test Specification:**
  1. Execute `PATCH /api/admin/inventory/:id` changing `pricePerDay` from `2850` to `3100`; assert an `AuditLog` row is persisted with `actorUserId`, `action: 'INVENTORY_UPDATE'`, `beforeJson.pricePerDay === 2850`, and `afterJson.pricePerDay === 3100`.
  2. Invoke GDPR erasure for a test client and assert PII fields on `User` and linked `Booking` rows are anonymized while `Booking.totalAmount` and `taxAmount` remain intact.

---
### [AUDIT-025] Monolithic Client Bundle (Zero `React.lazy` Code-Splitting), Missing `ErrorBoundary` & Missing `AbortSignal` / Debounce on Search & Quote Queries
- **Severity:** `P3 - Low`
- **Pillar:** `Pillar 6: React Frontend Architecture, State Isolation, Security & UX`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Platform-Wide / Cross-Tenant`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `client/src/App.tsx:L10-L15, L103-L124`
  - `client/src/main.tsx:L17-L23`
  - `client/src/hooks/useCatalog.ts:L16-L53`
  - `client/src/hooks/useBookings.ts:L17-L30, L63-L85`
  - `client/src/hooks/useAdmin.ts:L13-L22`
  - `client/src/components/landing/CatalogSection.tsx:L89-L95`
  - `client/src/components/booking/StepSelection.tsx:L202-L207, L259-L271`
  - `client/src/components/admin/KanbanBoard.tsx:L93-L98`
- **Observed Code:**
  ```tsx
  // client/src/App.tsx:L10-L15
  import { HomePage } from '@/pages/HomePage';
  import { BookPage } from '@/pages/BookPage';
  import { TrackPage } from '@/pages/TrackPage';
  import { LoginPage } from '@/pages/LoginPage';
  import { DashboardPage } from '@/pages/DashboardPage';
  import { AdminPage } from '@/pages/AdminPage';
  ```
  ```ts
  // client/src/hooks/useCatalog.ts:L28-L35 (signal ignored; search undebounced)
  return useQuery({
    queryKey: ['catalog-items', params],
    queryFn: async () => {
      const data = await apiRequest<{ items: InventoryItem[] }>(...);
  ```
- **Root Cause & Failure / Exploit Scenario:**
  1. Static imports in `App.tsx` force every mobile visitor opening `/track/:code` or `/` to download `recharts` (~400KB+), the entire `AdminDashboard` (`KanbanBoard`, `InventoryManager`, `AnalyticsView`, `ClientCrmView`), `gsap` + `ScrollTrigger`, and `react-hook-form` upfront.
  2. Zero `ErrorBoundary` exists in `main.tsx` or `App.tsx`; an unexpected runtime exception in Recharts or a malformed `specsJson` field white-screens the entire SPA.
  3. None of the 10 `useQuery` hooks forward TanStack Query's `{ signal }` to `apiRequest(path, { signal })`, and search inputs fire full un-cancelled Prisma `ILIKE` / `POST /api/bookings/quote` requests on every single keystroke.
- **Production-Grade Remediation:**
  1. Lazy-load route pages (`AdminPage`, `BookPage`, `DashboardPage`, `TrackPage`, `LoginPage`) via `React.lazy` + `<Suspense>` wrapped in a Luxury Glass `<ErrorBoundary>`.
  2. Forward `{ signal }` in all `queryFn` callbacks and debounce search/quantity inputs by `250ms`:
  ```tsx
  // client/src/App.tsx
  const AdminPage = React.lazy(() => import('@/pages/AdminPage').then((m) => ({ default: m.AdminPage })));
  const BookPage = React.lazy(() => import('@/pages/BookPage').then((m) => ({ default: m.BookPage })));
  const DashboardPage = React.lazy(() => import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
  const TrackPage = React.lazy(() => import('@/pages/TrackPage').then((m) => ({ default: m.TrackPage })));
  ```
- **Regression Test Specification:**
  1. Run `npm --prefix client run build` and assert `recharts` and `AdminPage` emit into separate async chunks rather than the main entry bundle.
  2. Render a throwing child inside `<ErrorBoundary>` and assert the fallback recovery UI renders instead of unmounting the root app.

---
### [AUDIT-026] Protocol-Permissive `z.string().url()` Image Fields (`javascript:` / `data:` / Internal HTTP), Unvalidated Post-Login `from` Redirect & `localhost:4000` Build Fallback
- **Severity:** `P3 - Low`
- **Pillar:** `Pillar 5: Express.js & Node.js Runtime Security, Resilience & Event Loop`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Single User`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `server/src/schemas/validation.ts:L101-L102, L118-L119`
  - `client/src/pages/LoginPage.tsx:L92-L99`
  - `client/src/lib/api.ts:L3`
  - `client/src/lib/socket.ts:L3`
  - `client/vite.config.ts:L5-L25`
- **Observed Code:**
  ```ts
  // server/src/schemas/validation.ts:L101-L102
  imageUrl: z.string().url(),
  specsJson: z.record(z.any()).default({}),

  // client/src/pages/LoginPage.tsx:L92-L94
  const from = (location.state as { from?: string } | null)?.from;
  if (from) {
    navigate(from, { replace: true });
  }

  // client/src/lib/api.ts:L3
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';
  ```
- **Root Cause & Failure / Exploit Scenario:**
  1. Zod's `z.string().url()` uses `new URL()`, which accepts `javascript:`, `data:`, `ftp:`, and internal `http://169.254.169.254/...` / `http://192.168.x.x/...` URLs (causing every visitor's browser to issue intranet HTTP requests via `<img src>`), while `specsJson: z.record(z.any())` permits arbitrarily deep nested JSON payloads.
  2. `LoginPage.tsx` does not sanitize `location.state.from` to ensure a single-slash internal path (`from.startsWith('/') && !from.startsWith('//')`).
  3. `API_BASE` and `SOCKET_URL` fall back to `'http://localhost:4000'` even in production builds (`import.meta.env.PROD`), sending credentialed cross-origin requests (`credentials: 'include'`) to the end-user's loopback interface if `VITE_API_URL` is unset during a same-origin build, and `vite.config.ts` does not explicitly lock `build: { sourcemap: false }`.
- **Production-Grade Remediation:**
  ```ts
  // server/src/schemas/validation.ts
  const httpsUrlSchema = z
    .string()
    .url()
    .max(2048)
    .refine((val) => {
      const parsed = new URL(val);
      return parsed.protocol === 'https:';
    }, 'Only https:// image URLs are permitted');

  const safeSpecsSchema = z.record(
    z.string().max(60),
    z.union([z.string().max(300), z.number(), z.boolean()])
  ).default({});
  ```
  ```ts
  // client/src/lib/api.ts
  const API_BASE =
    import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:4000' : '');

  // client/src/pages/LoginPage.tsx
  const rawFrom = (location.state as { from?: string } | null)?.from;
  const safeFrom =
    typeof rawFrom === 'string' && rawFrom.startsWith('/') && !rawFrom.startsWith('//')
      ? rawFrom
      : null;
  ```
- **Regression Test Specification:**
  1. Submit `POST /api/admin/inventory` with `imageUrl: 'javascript:alert(1)'` and `imageUrl: 'http://169.254.169.254/latest/meta-data/'`; assert both fail with `400 Validation failed`.
  2. Pass `location.state = { from: '//evil.example' }` to `<LoginPage />` and assert post-login navigation falls back to `/dashboard` or `/admin`.

---
### [AUDIT-027] Redundant Duplicate B-Tree Indexes & Missing Composite Availability Index (`[status, startDate, endDate]`) in Prisma Schema
- **Severity:** `P3 - Low`
- **Pillar:** `Pillar 4: Database (PostgreSQL & Prisma) Security, Integrity & Performance`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Single Tenant`
- **Fix Effort:** `S (< 2h)`
- **Affected Locations:**
  - `server/prisma/schema.prisma:L41, L53-L54, L134, L165-L170`
- **Observed Code:**
  ```prisma
  // server/prisma/schema.prisma:L41, L53-L54
  email          String    @unique
  ...
  @@index([role])
  @@index([email])

  // server/prisma/schema.prisma:L134, L165-L170
  trackingCode    String          @unique
  ...
  @@index([trackingCode])
  @@index([status])
  @@index([startDate, endDate])
  @@index([userId])
  @@index([guestEmail])
  ```
- **Root Cause & Failure / Exploit Scenario:**
  1. PostgreSQL automatically creates unique B-tree indexes for `User.email @unique` and `Booking.trackingCode @unique`. Declaring `@@index([email])` and `@@index([trackingCode])` creates **duplicate B-tree indexes** on the exact same single columns, wasting RAM buffer cache and doubling index-maintenance I/O on every user/booking insert.
  2. Conversely, the hottest query in the application—`computeAvailabilityMap` (`availability.service.ts:L96-L101`), executed on every catalog browse, quote preview, and booking transaction—filters `Booking` by `status NOT IN ('CANCELLED', 'COMPLETED') AND startDate <= windowEnd AND endDate >= windowStart`, yet lacks a composite `@@index([status, startDate, endDate])` (and `BookingItem` lacks `@@index([inventoryItemId, bookingId])` for index-only join scans).
- **Production-Grade Remediation:**
  Remove the two duplicate single-column indexes and add composite indexes aligned with `computeAvailabilityMap`:
  ```prisma
  // server/prisma/schema.prisma
  model User {
    ...
    @@index([role])
    // Remove redundant @@index([email]) — covered by @unique
  }

  model Booking {
    ...
    // Remove redundant @@index([trackingCode]) — covered by @unique
    @@index([status, startDate, endDate])
    @@index([startDate, endDate])
    @@index([userId, startDate])
    @@index([guestEmail])
  }

  model BookingItem {
    ...
    @@index([inventoryItemId, bookingId])
    @@index([bookingId])
    @@index([packageId])
  }
  ```
- **Regression Test Specification:**
  Run `EXPLAIN (ANALYZE, BUFFERS)` on the `computeAvailabilityMap` overlap query with 10,000 seeded bookings (70% `COMPLETED`/`CANCELLED`) and verify PostgreSQL uses `Booking_status_startDate_endDate_idx` + `BookingItem_inventoryItemId_bookingId_idx` without sequential heap scans.

---
### [AUDIT-028] WCAG 2.2 AA Accessibility Blockers (Keyboard-Inoperable Logistics Switches, Untrapped Modals/CartDrawer), Broken Print Pagination & Missed Socket Reconnect Resync
- **Severity:** `P3 - Low`
- **Pillar:** `Pillar 6: React Frontend Architecture, State Isolation, Security & UX`
- **Confidence:** `CONFIRMED`
- **Blast Radius:** `Single User`
- **Fix Effort:** `M (2h - 1d)`
- **Affected Locations:**
  - `client/src/components/booking/StepLogistics.tsx:L103-L176`
  - `client/src/components/ui/Modal.tsx:L23-L85`
  - `client/src/components/layout/CartDrawer.tsx:L43-L226`
  - `client/src/components/dashboard/InvoiceModal.tsx:L20-L23, L159`
  - `client/src/index.css:L130-L144`
  - `client/src/components/admin/AdminDashboard.tsx:L20-L40, L63-L66`
  - `client/src/components/tracker/LiveTrackerView.tsx:L54-L93`
  - `client/src/components/layout/Navbar.tsx:L87-L96`
  - `client/src/components/layout/ProtectedRoute.tsx:L11-L23`
- **Observed Code:**
  ```tsx
  // client/src/components/booking/StepLogistics.tsx:L103-L105 (no <input> or <button role="switch">!)
  <label
    onClick={() => setEventMeta({ whiteGloveSetup: !whiteGloveSetup })}
    className={cn('cursor-pointer rounded-2xl p-5 border ...')}
  >
  ```
  ```tsx
  // client/src/components/ui/Modal.tsx:L48, L61-L64 (missing role="dialog", aria-modal, focus trap & breaks @media print)
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    ...
    <motion.div className={cn('relative z-10 w-full max-h-[90vh] overflow-y-auto ...', widthClass)}>
  ```
- **Root Cause & Failure / Exploit Scenario:**
  1. **Keyboard & Screen-Reader Blockers (WCAG 2.2 AA 2.1.1 / 4.1.2):** Both add-on toggles in `StepLogistics.tsx` (`whiteGloveSetup` and `damageWaiver`) are `<label onClick>` wrapping `<div>`s with no focusable control—completely inoperable via keyboard `Tab`/`Space`. Neither `Modal.tsx` nor `CartDrawer.tsx` sets `role="dialog"` / `aria-modal="true"` or traps keyboard focus (`CartDrawer` also lacks an `Escape` key listener and `aria-label`s on icon buttons).
  2. **Clipped Multi-Page Invoice Printing:** Calling `window.print()` inside `InvoiceModal` prints background `ClientDashboard` content (missing `.no-print`) while `Modal`'s `fixed inset-0` + `max-h-[90vh] overflow-y-auto` + `body { overflow: hidden }` clips long invoices to 90% of Page 1.
  3. **Socket Reconnect Staleness, Hydration Race & Hash Scroll Race:** Neither `LiveTrackerView.tsx` nor `AdminDashboard.tsx` refetches queries on socket `connect` after an offline drop (`AdminDashboard.tsx:L63-L66` also hardcodes a pulsing green *"Live Socket Feed Connected"* pill even when offline); `ProtectedRoute.tsx:L12` checks `!user` before `isHydrated === true`; and `Navbar.tsx:L91-L95` fires `querySelector('#packages')` at `120ms` before `AnimatePresence`'s `250ms` exit transition mounts `HomePage`.
- **Production-Grade Remediation:**
  1. Convert `StepLogistics` add-on cards to `<button type="button" role="switch" aria-checked={whiteGloveSetup}>`, add `role="dialog" aria-modal="true"` + focus trap to `Modal.tsx` and `CartDrawer.tsx`, and wait for `isHydrated` in `ProtectedRoute.tsx`.
  2. In `@media print` (`client/src/index.css`), reset modal positioning (`position: static !important; max-height: none !important; overflow: visible !important;`) and mark `<ClientDashboard>` chrome `.no-print` when `invoiceBooking` is open.
  3. In `LiveTrackerView.tsx` and `AdminDashboard.tsx`, call `queryClient.invalidateQueries(...)` inside the socket `connect` listener and bind the status badge to live `socketConnected` state.
- **Regression Test Specification:**
  1. Tab through `StepLogistics` using keyboard-only navigation and press `Space` on both switches; assert `whiteGloveSetup` and `damageWaiver` toggle and announce `aria-checked`.
  2. Simulate a Socket.io `disconnect` → server status update → `connect` sequence on `<LiveTrackerView />` and assert `['track-booking', code]` automatically refetches and renders the updated status.

---

# 4. External & Runtime Verification Checklist

Because static git/source inspection cannot verify cloud control-plane and infrastructure settings, validate every item below in staging/production before cutover (`NEEDS_RUNTIME_VERIFICATION`):

- [ ] **PostgreSQL Network Isolation, TLS & Backups (RDS / Cloud SQL / Supabase / Neon):**
  - Confirm PostgreSQL port `5432` is isolated inside a private VPC subnet (never publicly exposed like `5433:5432` in local `docker-compose.yml`), enforces `sslmode=verify-full` in `DATABASE_URL`, uses unique least-privilege credentials (not `eclat_luxury_password`), and has automated daily snapshots + Point-in-Time Recovery (PITR) enabled with a 14–35 day window.
  - Verify `connection_limit` & PgBouncer pooling parameters in `DATABASE_URL` match `(max_connections / replica_count)` so horizontal scaling cannot exhaust PostgreSQL connections.
- [ ] **Payment Gateway & Webhook Controls (Stripe Dashboard):**
  - Verify live-mode API keys (`sk_live_*`, `pk_live_*`) and endpoint-specific signing secret (`whsec_*`) are stored exclusively in secret manager (AWS Secrets Manager / Doppler / Railway Encrypted Vars), never mixed with `sk_test_*`, and Stripe Radar fraud rules + 3D Secure (SCA) are enabled for high-ticket luxury deposits (`$5,000–$30,000+`).
- [ ] **Edge WAF, TLS & Reverse Proxy Topology (Cloudflare / AWS ALB / Nginx):**
  - Confirm the exact number of trusted reverse-proxy hops in front of Express matches `app.set('trust proxy', N)` so client IPs can neither be spoofed via injected `X-Forwarded-For` headers nor collapsed into the load balancer's IP.
  - Enable TLS 1.2+/1.3 + HSTS preload at the edge, WebSocket sticky-session routing (if polling transport remains enabled alongside Redis pub/sub), and WAF rate rules on `/api/auth/*` and `/api/bookings/*`.
- [ ] **Cross-Origin Cookie & Domain Topology:**
  - Prefer hosting API and SPA under the same registrable eTLD+1 (e.g., `app.maisoneclat.com` and `api.maisoneclat.com`) with `SameSite=Lax; Secure; HttpOnly` cookies instead of cross-site `SameSite=None`, avoiding Safari ITP third-party cookie blocking on iOS/macOS devices!
- [ ] **Redis Security & Eviction Policy (For Rate Limiting & Socket.io Adapter):**
  - Confirm Redis uses TLS (`rediss://`), ACL authentication, and `noeviction` or dedicated logical DBs so rate-limit counters are not silently evicted under memory pressure.
- [ ] **CDN & Asset Integrity:**
  - Host product & package photography on a first-party S3/R2 + CloudFront/Cloudflare CDN bucket with strict bucket CORS & public-access-block policies rather than hotlinking third-party `images.unsplash.com` URLs in production.

---

# 5. Dependency-Ordered Remediation Roadmap

### Phase 1 — Immediate Hotfixes (24–48 Hours / All `P0` Blockers + Critical Auth/RBAC `P1`s)
*Ordered to eliminate existential data leaks, unpaid stock lockups, and broken logout without breaking active sessions:*

1. **Lock Down Secrets & Startup Validation (`[AUDIT-005]`):** Add fail-fast Zod validation to `server/src/config/env.ts`, rotate `JWT_SECRET` and `JWT_REFRESH_SECRET` to distinct 64-byte CSPRNG secrets, and gate demo credentials out of `LoginPage.tsx` production builds.
2. **Authenticate Socket.io & Mask Public Broadcasts (`[AUDIT-001]`):** Add JWT verification middleware to `initSocketIO`, gate `join:admin` strictly to `ADMIN`/`STAFF`, cap `join:tracking` rooms per socket, and apply PII masking to `booking:updated` events.
3. **Upgrade Tracking Codes to 60-Bit CSPRNG & Tighten Public Masking (`[AUDIT-004]`):** Replace 4-digit `Math.random()` codes with `crypto.randomBytes` Base32 codes (`ME-YYYY-XXXXXX-XXXXXX`) and redact exact street numbers, notes, and financial totals for unauthenticated tracker lookups. *(Backward-compatible: existing `ME-2026-1001` codes continue resolving while all new bookings use high-entropy codes).*
4. **Stop Unverified Guest-Booking Hijacking (`[AUDIT-003]`):** Add `emailVerifiedAt` to `User` and gate retroactive `booking.updateMany({ guestEmail })` + `/api/bookings/my` email matching behind verified email ownership.
5. **Enforce `ADMIN` vs `STAFF` RBAC & Auth Hardening (`[AUDIT-008]`, `[AUDIT-015]`):** Add `requireRole('ADMIN')` to catalog CRUD, analytics, and VIP CRM endpoints; cap password schema at `.max(72)`; upgrade `bcrypt` cost to `12` with dummy-hash timing protection; and mount `authLimiter` (`10 req / 15m`).
6. **Guard Reverse Status Transitions & Date Bounds (`[AUDIT-007]`, `[AUDIT-012]`):** Add `Serializable` stock re-verification when reactivating `CANCELLED`/`COMPLETED` bookings, enforce max rental duration + non-past `startDate`, and wrap `Serializable` booking transactions in a `P2034`/`P2002` retry loop.
7. **Eliminate Raw Card Inputs & Integrate Verified Stripe Payment Holds (`[AUDIT-002]`):** Remove raw card inputs from `StepCheckout.tsx` immediately, replace with Stripe Elements + `PENDING_PAYMENT` holds, and confirm bookings exclusively via idempotent signature-verified Stripe webhooks.
8. **Resolve Tenancy Deployment Boundary (`[AUDIT-006]`):** Enforce dedicated DB-per-tenant isolation immediately, or execute the `Tenant` / `tenantId` + PostgreSQL RLS schema migration before onboarding multiple organizations.

### Phase 2 — Pre-Scale Hardening (Week 1 / Remaining `P1`s & Core Operational `P2`s)
1. **Fix Session Storage, Production `clearCookie`, Refresh Rotation & Client Cache Purge (`[AUDIT-010]`, `[AUDIT-011]`, `[AUDIT-009]`):** Move `accessToken` out of `localStorage` into memory, pass matching `SameSite`/`Secure` flags to `res.clearCookie`, persist hashed `RefreshSession` rows with replay family revocation, add the single-flight `refreshPromise` mutex in `client/src/lib/api.ts`, and purge `queryClient` + `useBookingStore` + Socket connection on logout.
2. **Fix UTC Calendar Date Shift & Financial Decimal Precision (`[AUDIT-013]`, `[AUDIT-017]`, `[AUDIT-018]`):** Add `timeZone: 'UTC'` to calendar `formatDate()`, migrate monetary `Float` columns to integer cents / `Decimal(12, 2)` with exact line-total cent allocation, and align frontend multi-day/guest-tier estimators with backend rules.
3. **Eliminate Full-Table RAM Aggregations & Configure Proxy/Redis Infrastructure (`[AUDIT-014]`, `[AUDIT-016]`, `[AUDIT-027]`):** Rewrite `computeAvailabilityMap` and `getAdminAnalytics` using SQL `GROUP BY`/`aggregate`, add cursor pagination (`take <= 100`) to all list endpoints, drop duplicate indexes while creating `CREATE INDEX CONCURRENTLY` on `(status, "startDate", "endDate")`, enable `app.set('trust proxy', 1)`, and attach Redis stores for rate limiting and Socket.io pub/sub.
4. **Restore Admin Cancellation UI & Prisma Error Mapping (`[AUDIT-019]`, `[AUDIT-020]`):** Surface `CANCELLED` transitions in `KanbanBoard.tsx`, validate `maintenanceQuantity <= totalQuantity`, and map Prisma `P2002`/`P2003`/`P2025` errors in `errorHandler`.

### Phase 3 — Architectural, Compliance & UX Debt (Sprint Backlog / Remaining `P2`–`P3`s)
1. **Supply Chain, Containers, Health Probes & Graceful Shutdown (`[AUDIT-021]`, `[AUDIT-022]`):** Patch all 10 `npm audit` vulnerabilities, align `@types/express` v4, wire `SIGTERM`/`SIGINT` graceful shutdown + `/api/readyz` DB readiness check, author non-root multi-stage `Dockerfile`s, and add GitHub Actions CI gates.
2. **Automated Security & Concurrency Regression Suite (`[AUDIT-023]`):** Land Vitest + Supertest integration suites covering concurrent `Serializable` booking races, RBAC matrices, webhook idempotency, and timezone/pricing invariants.
3. **Structured Redacted Logging, Immutable `AuditLog` & GDPR Lifecycle (`[AUDIT-024]`):** Replace `console.*` with redacted `pino` JSON logs, record append-only `AuditLog` entries for admin/auth mutations, and implement GDPR PII erasure/export endpoints.
4. **Frontend Code-Splitting, Error Boundaries, Print Styles & WCAG 2.2 AA Polish (`[AUDIT-025]`, `[AUDIT-026]`, `[AUDIT-028]`):** Lazy-load routes (`React.lazy`), add `<ErrorBoundary>`, forward `AbortSignal` with debounced inputs, restrict image URLs to `https://`, fix `@media print` multi-page invoice clipping, resync queries on Socket reconnect, and add accessible `role="switch"` + modal focus traps.
