# WedPlan Pro - Backend

Express + Prisma API for the WedPlan Pro wedding planner management system.

## Setup

```bash
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed
npm run dev
```

The API server runs on `http://localhost:5000`.

## Test accounts (password: `Skm@#$#1`)

- Admin: admin@wedplan.local
- Planner: planner@wedplan.local
- Employees: employee1@wedplan.local ... employee5@wedplan.local

## API documentation

API docs: `../docs/API.md`  
Postman collection: `../docs/postman_collection.json`
