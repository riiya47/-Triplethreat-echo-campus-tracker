# ECHO — Campus Issue Clustering & Hotspot Tracker

DSATM Bengaluru · Campus Issue Clustering & Hotspot Tracker

ECHO is an offline-first, client-side operations dashboard for clustering anonymous campus complaints into actionable facility hotspots. It runs with zero backend server, zero auth wall, and zero external database setup so it stays reliable even on flaky campus Wi-Fi.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Optional AI Summary Enhancement

By default, every hotspot card uses an instant deterministic local summary (`summarizeHotspot()` in `src/utils/clustering.ts`). To enable the optional per-card **AI Summary** button backed by Google Gemini, copy `.env.example` to `.env.local` and set:

```env
VITE_GEMINI_API_KEY=your_key_here
```

If the key is missing, rate-limited, or offline, ECHO automatically falls back to the local summary without crashing or blocking the UI.

## Deterministic Clustering Rules

- **Water:** `water`, `tap`, `pressure`, `washroom`, `leak`, `dry`, `drink`
- **Wi-Fi:** `wifi`, `wi-fi`, `internet`, `network`, `slow`, `disconnect`
- **Power:** `power`, `light`, `electricity`, `fan`, `cut`, `outage`
- **Maintenance:** `lift`, `elevator`, `door`, `bench`, `ac`, `broken`
- **Other:** anything else

Groups with **2+ linked reports** become **Hotspot Cards** (`High` for 2 reports, `Critical` for 3+ reports). Single ungrouped reports appear under **Single Reports / Monitoring** so nothing disappears.

## Data & Privacy

- Persisted locally in `localStorage` under versioned key `echo_dsatm_reports_v1` with safe JSON validation.
- Sample data is simulated for the hackathon showcase. No personally identifiable information (names, emails, or roll numbers) is collected or stored.
