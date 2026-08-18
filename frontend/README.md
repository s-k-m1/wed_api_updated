# WedPlan Pro - Frontend

React + Vite + Tailwind CSS v4 frontend for the WedPlan Pro wedding planner management system.

## Setup

```bash
cp .env.example .env
npm install
npm run dev
```

The dev server runs on `http://localhost:5173` (auto-increments if the port is busy).

## Scripts

- `npm run dev` - start the development server
- `npm run build` - create a production build in `dist/`

## Pages

- `/` - public landing page
- `/login`, `/register`, `/forgot-password` - authentication
- `/dashboard` and `/weddings`, `/guests`, `/budget`, `/timeline`, `/calendar`, `/reports` etc. - protected dashboard pages
