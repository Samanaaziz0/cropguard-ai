# CropGuard AI 🌾🛰️

<div align="center">

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Try_It_Now-2EC4B6?style=for-the-badge)](https://cropguard-ai-murex.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-Repo-181717?style=for-the-badge&logo=github)](https://github.com/Samanaaziz0/cropguard-ai)

**Satellite crop-health monitoring with automatic drought damage detection, Urdu SMS alerts and instant relief disbursement — built for Pakistan's farmers.**

[**→ Try it live**](https://cropguard-ai-murex.vercel.app) · **Demo account:** CNIC `3520212345671` · password `demo1234`

</div>

---

> A farmer registers once, pins every field on a map, and CropGuard AI watches it from space. The moment drought damage is detected in the satellite data, three things happen automatically: an **SMS alert in Urdu** lands on the farmer's phone, **PKR 45,000 relief** is recorded against their verified CNIC, and a **field-specific recovery plan** appears on their dashboard.

---

## What it does

| Feature | Details |
|---|---|
| 👤 **Accounts** | Signup/login with CNIC + password. Passwords hashed with scrypt, sessions via signed HMAC tokens. Every account's data is private — no farmer can ever see another's fields. |
| 🗺️ **Unlimited fields** | Pin any number of fields by map click or place search (Nominatim geocoding). Each field gets its own monitoring dashboard. |
| 🛰️ **Satellite NDVI monitoring** | 30-day vegetation-index history per field with trend charts — no sensors, no drones, no field visits. |
| 🚨 **Automatic damage detection** | When NDVI drops below the critical threshold (0.4), the alert → relief → SMS pipeline fires with zero human intervention. |
| 📱 **Urdu SMS alerts** | Registration confirmations and damage alerts in Urdu. Three delivery modes: local SIM gateway (free), Twilio, or simulated logging. |
| 💰 **Automatic relief** | PKR 45,000 recorded per damaged field against the farmer's verified CNIC — a complete audit trail per claim. |
| 🏜️ **Region-aware drought zones** | Fields pinned inside Pakistan's documented drought belts (Thar, Cholistan, Kharan, Quetta highlands, D.I. Khan) open with damage already detected. Pin one near "Mithi" to see it live. |
| 🧠 **Smart recommendations** | Prevention plans for healthy fields (irrigation advisories, heat-stress watch) and recovery plans for damaged ones (drought-tolerant varieties, soil recovery) — tailored to crop type and growth stage. |
| 🎛️ **Demo controls** | "Simulate Drought" / "Reset Field" buttons replay any field's story live — damage detection, relief and SMS fire in front of you. |

## Tech stack

- **Frontend:** React 18 + Vite, Tailwind CSS (custom agriculture palette), react-leaflet maps, Recharts analytics
- **Backend:** Node.js + Express 4, MongoDB + Mongoose 8, account auth (scrypt hashing, HMAC-signed tokens)
- **SMS:** local SIM gateway / Twilio REST / simulated console fallback
- **Deployment:** Vercel (static frontend with a browser-local fallback backend so the public link stays fully interactive)

## Project structure

```
cropguard-ai/
├── src/                    # React frontend
│   ├── pages/              # Landing, Login, Signup, Add Field, Dashboard
│   ├── components/         # Map, charts, banners, recommendations, auth UI
│   ├── services/           # API client, store facade, browser-local backend
│   └── auth/               # AuthContext + session state
├── server/                 # Express + MongoDB backend
│   ├── models/             # User, Field, HealthData, Alert
│   ├── controllers/        # Auth + field + alert controllers
│   ├── services/           # Data generator, dashboard, recommendations, SMS
│   └── routes/             # /api/auth, /api/fields, /api/alerts
├── shared/                 # Code shared by frontend + backend (drought zones)
└── public/                 # Static assets
```

## Running locally

**Prerequisites:** Node.js 16+, MongoDB running on `localhost:27017`

```bash
# 1. Backend
cd server
cp .env.example .env        # fill in values (a local MongoDB URI works out of the box)
npm install
node server.js              # → http://localhost:5000 (auto-seeds the demo account)

# 2. Frontend (new terminal)
npm install
npm run dev                 # → http://localhost:5173
```

The Vite dev server proxies `/api` to the backend. When a backend is not reachable (e.g. the deployed static site), the app automatically switches to a browser-local backend so every feature still works — the dashboard badge shows **Live API** vs **Demo data**.

### Environment variables (`server/.env`)

Copy `server/.env.example` → `server/.env`. See the example file for the full list:
- `MONGODB_URI` — database connection
- `AUTH_SECRET` — random string for signing login tokens
- `SMS_GATEWAY_URL` / `TWILIO_*` — optional; leave empty for simulated SMS

## API overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Create account (name, CNIC, phone, password) |
| POST | `/api/auth/login` | Login with CNIC + password → token |
| GET | `/api/auth/me` | Current account |
| POST | `/api/fields` | Add a field to your account (owner-scoped) |
| GET | `/api/fields` | List YOUR fields only |
| GET | `/api/fields/:id/dashboard` | Full dashboard payload (history, status, recommendations, alert) |
| POST | `/api/fields/:id/simulate-drought` | Demo: replay field story with a drought event |
| POST | `/api/fields/:id/regenerate` | Demo: reset field to healthy |
| DELETE | `/api/fields/:id` | Remove a field |
| GET | `/api/alerts` | Alerts for your fields |
| GET | `/api/health` | Liveness probe |

## Security notes

- Real credentials never live in this repository — `.env` files are gitignored; `.env.example` documents the required variables with placeholders.
- Passwords are hashed with per-user salts (scrypt + timing-safe comparison).
- Every field/alert query is scoped to the authenticated owner; another user's field ID returns a plain 404 (no existence leak).
- The demo account is intentionally public (`demo1234`) and holds only sample data.

## Roadmap

- Live Sentinel-2/Landsat NDVI ingestion (currently a deterministic generator stands in for the feed)
- Payment-rail integration (e.g. BISP/PSPA) for real relief disbursement
- Mobile app / USSD channel for feature-phone users

---

*Hackathon prototype — built with care for Pakistan's farmers.* 🇵🇰
