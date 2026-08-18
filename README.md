# WedPlan Pro - Wedding Planner Management System

A full-stack wedding planning management application with Express.js backend and React.js frontend.

## Setup

A single environment template covering both apps is provided at `.env.example`. Copy the relevant blocks into `backend/.env` and `frontend/.env`.

### Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed
npm run dev
```

The API server runs on `http://localhost:5000`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend dev server runs on `http://localhost:5173`.

## Environment Variables

### Backend (`backend/.env`)

```
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/wedding_planner_db
CLIENT_URL=http://localhost:5173,http://localhost:5174
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=12
UPLOAD_DIR=uploads
MAX_FILE_SIZE_MB=5
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
MAIL_FROM="Wedding Planner <your_email@gmail.com>"
```

### Frontend (`frontend/.env`)

```
VITE_API_URL=http://localhost:5000/api/v1
```

## Seeding

```bash
cd backend
npm run seed
```

Default credentials (password: `Skm@#$#1`):

- Admin: admin@wedplan.local
- Planner: planner@wedplan.local
- Employees: employee1@wedplan.local, employee2@wedplan.local, employee3@wedplan.local, employee4@wedplan.local, employee5@wedplan.local

## Folder Structure

```
backend/
├── src/
│   ├── config/          # Environment and database config
│   ├── controllers/     # Route handlers
│   ├── middleware/       # Auth, validation, error handling
│   ├── models/          # Prisma schema
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic
│   ├── validations/     # Request validation rules
│   ├── utils/           # Helpers
│   ├── app.js           # Express app setup
│   └── server.js        # Server entry point
├── prisma/              # Schema and migrations
└── uploads/             # File uploads

frontend/
├── src/
│   ├── components/      # Reusable UI components
│   │   ├── common/      # Shared components (Modal, Badge, etc.)
│   │   ├── layouts/     # Layout components (Sidebar, DashboardLayout)
│   │   └── ui/          # shadcn-style UI primitives
│   ├── pages/           # Page components
│   │   └── auth/        # Authentication pages
│   ├── context/         # React context providers
│   ├── hooks/           # Custom React hooks
│   ├── routes/          # React Router configuration
│   ├── services/        # API service layer (Axios)
│   ├── utils/           # Utility functions
│   └── styles/          # CSS files
└── vite.config.js       # Vite configuration
```

## Technologies

- **Backend:** Express.js, Prisma ORM, PostgreSQL, JWT Authentication, Nodemailer
- **Frontend:** React.js, Vite, Tailwind CSS v4, React Router v7, Axios, Recharts, Lucide React

## Features

- Authentication (Login, Register, Forgot/Reset Password)
- Public landing page (Hero, About, Services, Why Us, Gallery, Testimonials, Contact)
- Dashboard with statistics and charts
- Wedding management (CRUD)
- Couple profiles
- Guest management with RSVP tracking
- Invitation design and sending
- Vendor management
- Venue management
- Seating planner
- Budget and expense tracking
- Timeline and task management (Kanban)
- Calendar view
- Reports and analytics
- Notifications
- Profile and settings
- Fully responsive design
