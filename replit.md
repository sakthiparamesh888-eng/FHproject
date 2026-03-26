# LogiERP - Logistics Enterprise Resource Planning System

## Overview
A full-stack Logistics ERP system built with React (Vite) + Express + PostgreSQL. Features a comprehensive logistics management interface with job booking, customer management, billing, accounts, and more.

## Tech Stack
- **Frontend**: React 18, TypeScript, Vite, TanStack Query, Wouter, Shadcn UI, Tailwind CSS
- **Backend**: Express.js (TypeScript), Drizzle ORM
- **Database**: PostgreSQL (via Neon/Replit DB)
- **Auth**: Session-based auth stored in localStorage

## Architecture

### Frontend (`client/src/`)
- `App.tsx` — Main app with routing, protected layout
- `components/app-sidebar.tsx` — Collapsible sidebar with all modules
- `pages/login.tsx` — Login with Branch & Financial Year selection
- `pages/register.tsx` — User registration
- `pages/dashboard.tsx` — Stats cards, recent activity, quick actions
- `pages/export/sea-job-booking.tsx` — Complex job booking with 7 tabs
- `pages/masters/customers.tsx` — Customer/Vendor CRUD
- `pages/generic-module.tsx` — Reusable module pages for all other sections
- `lib/auth.ts` — LocalStorage-based authentication utilities

### Backend (`server/`)
- `index.ts` — Express server, seeds on startup
- `routes.ts` — All API endpoints
- `storage.ts` — Database storage layer (Drizzle ORM)
- `seed.ts` — Sample data seeder

### Shared (`shared/`)
- `schema.ts` — All Drizzle table definitions, Zod schemas, TypeScript types

## Sidebar Modules
- **Dashboard** — Job stats, recent activity, quick actions
- **Administrator** — Users, Branches, Financial Years
- **Masters** — Customers, Vendors, Ports, Carriers, Container Types, Currencies
- **CRM** — Leads, Contacts, Follow Up
- **Export** — Sea Job Booking (7 tabs), Air Job Booking, Draft, LR Entry, MIS Reports, Expenses, Mail
- **Import** — Sea & Air Job Booking, MIS Reports
- **Other Services** — Courier, Transport
- **Billing** — Invoice, Credit Note, Debit Note
- **Accounts** — Journal Entry, Ledger, Trial Balance
- **Utility** — Backup, Email Config

## Export Sea Job Booking Tabs
1. **General** — Job info, parties, routes, BL details
2. **Operation Details** — Checklist statuses, key milestone dates
3. **Invoice Details** — CRUD table with invoice/SB/cargo details
4. **Container Details** — CRUD table with container/transport info
5. **Vessel Details** — Vessel, voyage, ETD/ETA
6. **Cost Estimate** — Sales vs. Purchase margin calculation
7. **Mail** — Email composition with pre-defined templates

## Default Login Credentials
- **Username**: `admin` / **Password**: `admin123`
- **Username**: `operator` / **Password**: `op123`

## Running
```
npm run dev
```
Server starts on port 5000 (Express API + Vite frontend)

## Database
```
npm run db:push
```
Syncs Drizzle schema to PostgreSQL. Seed data auto-inserted on first startup.
