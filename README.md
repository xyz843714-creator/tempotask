# TempoTask — Task Management App

## Project Structure
```
tempotask/
├── frontend/          ← React + TypeScript + Vite + Tailwind + shadcn/ui
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/          ← Login & SignUp forms
│   │   │   ├── company/       ← Company components
│   │   │   ├── dashboard/     ← Dashboard widgets
│   │   │   ├── layout/        ← AppLayout wrapper
│   │   │   ├── shared/        ← Sidebar, Icons, PageHeader
│   │   │   ├── tasks/         ← TaskCard, TaskFilters
│   │   │   └── ui/            ← shadcn/ui components
│   │   ├── context/           ← AuthContext, ThemeContext
│   │   ├── hooks/             ← use-toast, use-mobile, use-search
│   │   ├── integrations/
│   │   │   └── supabase/      ← client.ts (now uses local API)
│   │   ├── lib/               ← utils
│   │   ├── pages/             ← All pages
│   │   ├── services/          ← mockData
│   │   ├── types/             ← task, company, team, auth types
│   │   └── utils/             ← supabaseAdapters
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   └── tsconfig.json
└── backend/           ← Node.js + Express + SQLite
    ├── src/
    │   └── server.js
    └── package.json
```

## Setup Instructions

### Step 1 — Start the Backend
```bash
cd backend
npm install
npm start
```
Backend runs at: http://localhost:3001

### Step 2 — Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at: http://localhost:8080

## Demo Accounts
| Role       | Email              | Password  |
|------------|--------------------|-----------|
| SuperAdmin | admin@demo.com     | admin123  |
| Admin      | manager@demo.com   | admin123  |
| User       | user@demo.com      | admin123  |

## Tech Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router v6
- **Backend**: Node.js, Express, better-sqlite3, bcryptjs, JWT
- **No Supabase required** — fully local, no cloud dependencies
