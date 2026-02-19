# Mini Expense Manager Frontend

React + TypeScript frontend for the Mini Expense Manager backend.

## Stack

- React 18
- TypeScript
- Vite
- Plain CSS

## Setup

1. Go to the frontend directory:

```bash
cd /Users/lushcoder/Documents/New\ project/frontend
```

2. Create env file:

```bash
cp .env.example .env
```

3. Install dependencies:

```bash
npm install
```

4. Start dev server:

```bash
npm run dev
```

The app runs on Vite default URL (usually [http://localhost:5173](http://localhost:5173)).

## Environment

Set API base URL in `.env`:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

## Features

- Add Expense: create a manual expense with validation
- Upload CSV: upload expenses CSV and view import summary
- Rules: list and upsert vendor category rules
- Dashboard: monthly totals, top 5 vendors, anomaly count and anomaly list
- Route-based navigation with shareable URLs:
  - `/expenses`
  - `/upload-csv`
  - `/rules`
  - `/dashboard`
- Shared API client with typed models and error handling
- Loading, empty, and error states across all views
- Toast notifications for success/failure feedback

## API Endpoints Used

- `GET /health`
- `POST /expenses`
- `POST /expenses/upload-csv` (multipart field: `file`)
- `GET /rules`
- `POST /rules`
- `GET /dashboard?month=YYYY-MM`

## Netlify Deployment

This repo includes `netlify.toml` with:

- Build command: `npm run build`
- Publish directory: `dist`
- SPA redirect: `/* -> /index.html` (HTTP 200)

In Netlify:

1. Import this GitHub repository.
2. Set environment variable:
   - `VITE_API_BASE_URL=https://<your-backend-domain>/api/v1`
3. Deploy.

After deploy, open your Netlify URL and verify:

- `/expenses`
- `/upload-csv`
- `/rules`
- `/dashboard`
