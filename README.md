# Maison Éclat — Luxury Event Rentals SaaS & Turnkey Booking Platform

> **English** | **Français** (ci-dessous)

---

## English Overview & Setup

**Maison Éclat** is a production-ready luxury party, wedding, and corporate event rentals SaaS & turnkey booking platform built on the **PERN Stack** (**PostgreSQL, Express.js, React 18, Node.js**) with **TypeScript** end-to-end.

### Key Architectural Highlights
- **Luxury Spatial Glassmorphism:** Dark Obsidian (`#09090B`) & Warm Alabaster (`#FAF8F5`) themes, Champagne Gold accents (`#D4AF37`), Cormorant Garamond editorial typography paired with Plus Jakarta Sans.
- **Motion Choreography:** GSAP (`gsap` + `ScrollTrigger`) hero reveals, parallax imagery, metric counters, and magnetic CTA buttons paired with Framer Motion wizard transitions, cart drawer, modals, and Kanban `layoutId` animations.
- **Date-Aware Transactional Booking Engine:** Atomic PostgreSQL `Serializable` `$transaction` availability checks across `[startDate - buffer, endDate + buffer]` to prevent double-booking, dynamic guest-tier package scaling, venue anchoring rules, delivery zone calculator, White-Glove Setup, and Damage Waiver deposit reduction.
- **Uber-Style Live Event Logistics Tracker (`/track/:trackingCode`):** Real-time WebSocket (`Socket.io`) updates across 7 lifecycle stages (`CONFIRMED` → `COMPLETED`) synced instantaneously when an admin moves a card in the CRM.
- **Authenticated Client Portal (`/dashboard`):** Upcoming & past bookings, printable bilingual quote/invoice view, saved venue addresses, and EN/FR language preferences.
- **Admin CRM & Operations Command Center (`/admin`):** 7-stage Drag-and-Drop Kanban + Table View, bilingual Inventory & Package CRUD, Recharts Financial & Utilization Analytics, and VIP Client CRM Directory with LTV & notes.
- **100% Bilingual (`en` / `fr`):** Complete `react-i18next` translation dictionaries, localized PostgreSQL content fields, and `Intl` date/currency formatting.

### Quick Start (English)

1. **Prerequisites:** Node.js `>= 20`, Docker (or a local PostgreSQL 15+ instance).
2. **Install dependencies across root, `/server`, and `/client`:**
   ```bash
   npm run install:all
   ```
3. **Configure environment variables:**
   Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env` (already pre-configured for the included Docker PostgreSQL on port `5433`).
4. **Start PostgreSQL, push Prisma schema, and seed demo data:**
   ```bash
   docker compose up -d
   npm run db:push
   npm run db:seed
   ```
5. **Run both backend (`:4000`) and frontend (`:5173`) concurrently:**
   ```bash
   npm run dev
   ```

### Demo Credentials & Live Showcase
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin CRM** | `admin@maisoneclat.com` | `Admin123!` |
| **Client Portal** | `client@maisoneclat.com` | `Client123!` |
| **Staff Dispatch** | `logistics@maisoneclat.com` | `Staff123!` |

- **Live Tracker Demo:** Open `http://localhost:5173/track/ME-2026-1001` in one browser tab and `http://localhost:5173/admin` in another—drag `ME-2026-1001` across Kanban columns to watch the client tracker animate live via Socket.io!

---

## Présentation & Installation (Français)

**Maison Éclat** est une plateforme SaaS et de réservation clés en main de location de réception d’exception (mariages, galas d’entreprise, soirées privées) développée en **PERN Stack** (**PostgreSQL, Express.js, React 18, Node.js**) avec **TypeScript** de bout en bout.

### Fonctionnalités Clés
- **Design Glassmorphism Haute Couture :** Mode Sombre Obsidienne & Mode Clair Albâtre, accents Or Champagne, typographie éditoriale Cormorant Garamond & Plus Jakarta Sans.
- **Chorégraphie GSAP + Framer Motion :** Apparitions au défilement, parallaxe, compteurs animés, boutons magnétiques, tiroir de sélection et transitions Kanban.
- **Moteur de Réservation Intelligent par Dates :** Vérification transactionnelle atomique dans PostgreSQL avec délai tampon de nettoyage/préparation pour éliminer tout risque de surréservation, ajustement dynamique par nombre de convives, calcul des frais de livraison, Montage Gants Blancs et Protection Sérénité.
- **Suivi Logistique en Temps Réel (`/track/:trackingCode`) :** Synchronisation WebSocket (`Socket.io`) en direct sur les 7 étapes opérationnelles.
- **Espace Client Privé (`/dashboard`) & CRM Admin (`/admin`) :** Devis/factures bilingues imprimables, tableau Kanban glisser-déposer, gestion complète d’inventaire/forfaits EN/FR, analyses financières Recharts et répertoire clients VIP.

### Démarrage Rapide (Français)

1. **Installer toutes les dépendances :**
   ```bash
   npm run install:all
   ```
2. **Configurer l’environnement :**
   Copiez `server/.env.example` vers `server/.env` et `client/.env.example` vers `client/.env`.
3. **Lancer PostgreSQL, synchroniser le schéma Prisma et injecter les données de démonstration :**
   ```bash
   docker compose up -d
   npm run db:push
   npm run db:seed
   ```
4. **Démarrer le serveur API (`:4000`) et l’interface React (`:5173`) :**
   ```bash
   npm run dev
   ```

### Scripts Utiles
- `npm run dev` — Démarre le backend et le frontend simultanément
- `npm run typecheck` — Vérifie la compilation TypeScript (`tsc --noEmit`) sur `/server` et `/client`
- `npm run build` — Compile `/server` et `/client` pour la production
- `npm run db:push` — Synchronise le schéma Prisma avec PostgreSQL
- `npm run db:seed` — Réinitialise et peuple la base avec le catalogue, les forfaits et les réservations de démonstration
