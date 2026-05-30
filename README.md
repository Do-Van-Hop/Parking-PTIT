# PTIT Smart Parking

> Repo: https://github.com/Do-Van-Hop/Parking-PTIT | Generated: 2024-12-19

## Overview

PTIT Smart Parking is a full-stack web application built to manage campus parking operations for PTIT (Posts and Telecommunications Institute of Technology). It provides a React-based single-page application for parking guards and administrators, paired with an Express REST API backend. The system tracks two floors of parking slots, handles vehicle check-in and check-out workflows, and offers occupancy analytics through an admin dashboard. Designed for local campus deployment, the interface is primarily in Vietnamese and delivers real-time slot availability and structured daily parking history. No live production URL is present in the repository; all configuration targets local development.

## Tech Stack

- **Frontend** — React ^19.2.6 with TypeScript, Vite ^8.0.12, react-router-dom ^7.16.0, axios ^1.16.1, Tailwind CSS ^3.4.19, chart.js ^4.5.1, react-chartjs-2 ^5.3.1, lucide-react ^1.17.0, react-hot-toast ^2.6.0, ESLint ^10.3.0, typescript-eslint ^8.59.2
- **Backend** — Node.js (CommonJS), Express ^4.18.2, better-sqlite3 ^12.10.0, bcrypt ^5.1.1, jsonwebtoken ^9.0.2, cors ^2.8.5, dotenv ^16.3.1, nodemon ^3.0.1
- **Database** — SQLite file-based via better-sqlite3; no ORM (direct SQL in route handlers)
- **Infrastructure** — No production hosting or CI/CD detected; designed for local development with Vite dev server and Node.js
- **Auth** — JWT Bearer tokens (jsonwebtoken) with bcrypt-hashed passwords and role-based access control (`admin` / `guard`)

## Key Features

- **Login & Role-based Access** — Users submit username and password on the login page; the system returns a JWT and redirects guards to the check-in view and admins to the dashboard.
- **Real-time Slot Map** — Authenticated users open the slot map to view a grid of 30 slots across two floors; guards use it to select available slots for check-in, while admins can manually toggle slot status.
- **Vehicle Check-in** — Guards navigate to the check-in page, select an available slot, enter a plate number and optional owner name, and submit to create an active parking log and mark the slot as occupied.
- **Vehicle Check-out** — Guards view the list of active vehicles and click a checkout button to complete a parking session, which updates the log status and frees the slot.
- **Parking History** — Users switch to the history tab on the vehicles page to view today’s completed and active parking sessions with calculated duration in minutes.
- **Admin Analytics Dashboard** — Admins load the dashboard to see summary stat cards (total slots, available, occupied, vehicles today) alongside an hourly check-in line chart and a 7-day occupancy bar chart using the PTIT brand color palette.
- **Manual Slot Override** — Admins can click any slot on the slot map to directly set its status to available or occupied, bypassing the normal log workflow for maintenance or corrections.

## Architecture

- **Pattern** — Client–server monolith split into two deployable units (React SPA + Express API), chosen for simplicity and independent local dev servers without microservice overhead.
- **System diagram:**
```
┌─────────────┐         ┌─────────────┐
│  React SPA  │◄───────►│ Express API │
│  (Vite)     │  /api   │  (Node.js)  │
│  :5173      │  proxy  │  :5000      │
└─────────────┘         └─────────────┘
       │                      │
       │ localStorage         │ better-sqlite3
       │ (JWT token)          │ (each route)
       │                      ▼
       │               ┌─────────────┐
       │               │  SQLite DB  │
       │               │ parking.db  │
       │               └─────────────┘
       ▼
┌─────────────┐
│   Browser   │
└─────────────┘
```
- **Request lifecycle:**
1. User submits credentials on `/login`; frontend calls `POST /api/auth/login`.
2. Backend validates the password with bcrypt and returns a JWT (8h expiry) containing id, username, and role.
3. Frontend stores the token, role, and username in `localStorage`, then redirects based on role (guard → `/checkin`, admin → `/dashboard`).
4. Subsequent requests attach the token via an Axios interceptor (`Authorization: Bearer <token>`).
5. Guard selects an available slot and submits check-in with plate number and slot ID to `POST /api/checkin`.
6. Backend validates slot availability, creates or updates the vehicle record, inserts an active `parking_log`, and sets the slot to `occupied`.
7. Frontend displays a success toast and refreshes the slot list; the guard can later check out the vehicle via the active vehicles list to complete the log and free the slot.

## Data Model

```
  user              vehicle
  ───────           ───────
  id (PK)           id (PK)
  username          plate_number
  role              vehicle_type
  ───────           ────────▲
                          │
           ┌─────────────┴────────┐
           │     parking_log      │
           ├──────────────────────┤
           │ id (PK)              │
           │ vehicle_id ──────────┘
           │ slot_id ────┐
           │ status      │
           └─────────────┘
                 ▲
                 │
           ┌─────┴────┐
           │parking_slot│
           ├────────────┤
           │ id (PK) ◄──┘
           │ status     │
           └────────────┘
```

- `user` — `id` (PK, auto-increment), `username` (unique), `password` (bcrypt hash), `role` (`admin`|`guard`), `created_at`
- `parking_slot` — `id` (PK, auto-increment), `slot_name`, `status` (`available`|`occupied`), `floor`
- `vehicle` — `id` (PK, auto-increment), `plate_number` (unique), `owner_name`, `vehicle_type`
- `parking_log` — `id` (PK, auto-increment), `vehicle_id` (FK), `slot_id` (FK), `checkin_time`, `checkout_time`, `status` (`active`|`completed`)

Conventions:
- ID strategy: `INTEGER PRIMARY KEY AUTOINCREMENT`
- Timestamps: `created_at` on user; `checkin_time` and `checkout_time` on logs
- Soft deletes: None; completion is modeled via `status = 'completed'` and `checkout_time`
- Naming: Singular snake_case table names and columns

## API & Integrations

- **Base path:** `/api`
- **Auth conventions:** Bearer JWT in `Authorization` header; 8-hour expiry; roles (`admin`, `guard`) enforced via middleware

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/health` | None | Health check returning status and timestamp |
| POST | `/api/auth/login` | None | Authenticate and return JWT with role |
| POST | `/api/auth/logout` | Bearer JWT | Logout acknowledgment |
| GET | `/api/auth/me` | Bearer JWT | Return current user profile |
| GET | `/api/slots` | Bearer JWT | List all parking slots |
| PATCH | `/api/slots/:id/status` | Bearer JWT (Admin) | Toggle slot status manually |
| POST | `/api/checkin` | Bearer JWT (Guard/Admin) | Check in a vehicle to a slot |
| POST | `/api/checkout/:logId` | Bearer JWT (Guard/Admin) | Check out a vehicle by log ID |
| GET | `/api/vehicles/active` | Bearer JWT | List currently parked vehicles |
| GET | `/api/vehicles/history` | Bearer JWT | Today's completed and active logs with durations |
| GET | `/api/stats/summary` | Bearer JWT | Summary counts for slots and vehicles |
| GET | `/api/stats/hourly` | Bearer JWT (Admin) | Hourly check-in distribution (06:00–18:00) |
| GET | `/api/stats/occupancy` | Bearer JWT (Admin) | 7-day slot occupancy rates |

No external integrations detected.

## Environment Variables

```bash
PORT=  # Express HTTP server port (defaults to 5000)
JWT_SECRET=  # Secret key for JWT signing and verification (required, no default)
VITE_API_BASE_URL=  # Frontend Axios base URL (defaults to /api; Vite proxy handles dev routing)
```

## How to Rebuild

Phase 1 — Project scaffold
  [ ] Create a root project folder with `backend` and `frontend` subdirectories.
  [ ] In the backend directory, initialize an npm project and install Express ^4.18.2, better-sqlite3 ^12.10.0, bcrypt ^5.1.1, jsonwebtoken ^9.0.2, cors ^2.8.5, dotenv ^16.3.1, and nodemon ^3.0.1 as a dev dependency.
  [ ] In the frontend directory, scaffold a React + TypeScript project with Vite ^8.0.12, then install react-router-dom ^7.16.0, axios ^1.16.1, Tailwind CSS ^3.4.19, chart.js ^4.5.1, react-chartjs-2 ^5.3.1, lucide-react ^1.17.0, react-hot-toast ^2.6.0, ESLint ^10.3.0, and typescript-eslint ^8.59.2.

Phase 2 — Core backend and database
  [ ] Add a backend initialization script that creates the SQLite schema (`user`, `parking_slot`, `vehicle`, `parking_log` tables with `INTEGER PRIMARY KEY AUTOINCREMENT`), seeds 30 slots across two floors, and inserts default `admin` and `guard1` users with bcrypt-hashed passwords via `INSERT OR IGNORE`; ensure it runs automatically when the Node process starts.
  [ ] Configure the Express app to use CORS for `http://localhost:5173`, JSON body parsing, and mount route modules under `/api` for authentication, slots, vehicles, and statistics.
  [ ] Implement JWT login returning an 8-hour token containing user id, username, and role; add middleware to verify the Bearer token and enforce `admin` or `guard` role restrictions on sensitive endpoints.
  [ ] Build the check-in endpoint to validate slot availability, upsert vehicles by plate number, reject duplicate active logs, create an active `parking_log`, and mark the slot `occupied`; build the checkout endpoint to complete the log, record checkout time, and mark the slot `available`. Ensure each route module connects to the same SQLite database file.

Phase 3 — Integrations & polish
  [ ] Configure the Vite dev server to proxy `/api` requests to `http://localhost:5000`, and extend Tailwind configuration with the PTIT brand colors (`ptit-red` `#D51C39`, `ptit-lightRed` `#FF6060`, `ptit-darkRed` `#760031`) and fonts (`Inter`, `Be Vietnam Pro`).
  [ ] Create an auth context provider that stores JWT token, role, and username in `localStorage` on login, attaches the Bearer token via an Axios interceptor, restores sessions from storage on refresh, and redirects guards to the check-in view and admins to the dashboard.
  [ ] Implement the six page views (Login, Dashboard, Slot Map, Check-In, Check-Out, Vehicle List) and shared layout components with role-based route guards; use green and red badge colors for slot status, render Chart.js line and bar charts on the admin dashboard, and keep the UI primarily in Vietnamese.
  [ ] Set the backend environment variables `JWT_SECRET` (required strong random string) and `PORT` (5000), start the backend dev server with nodemon, then start the frontend Vite dev server on port 5173. Verify the end-to-end login flow, vehicle check-in to check-out lifecycle, real-time slot map updates, and admin dashboard statistics before completing the rebuild.
