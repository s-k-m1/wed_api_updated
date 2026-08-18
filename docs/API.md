# API Documentation

Base URL: `/api/v1`

All protected endpoints require `Authorization: Bearer <accessToken>`. Responses follow `{ success, message, data, meta? }`.

## Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/auth/register` | Register CLIENT or PLANNER |
| POST | `/auth/login` | Login and receive access/refresh tokens |
| POST | `/auth/refresh` | Refresh tokens |
| POST | `/auth/logout` | Client-side logout acknowledgement |
| POST | `/auth/forgot-password` | Generate OTP using User.otp/User.otpExpiry |
| POST | `/auth/reset-password` | Reset password using OTP |
| POST | `/auth/change-password` | Change current password |
| GET | `/auth/me` | Current user profile |
| PATCH | `/auth/profile` | Update own profile |
| PATCH | `/auth/profile/photo` | Upload profile image |

## CRUD Endpoints

Every module below supports list, create, detail, update and delete where permitted by role. List supports `q`, `page`, `limit`, `sortBy`, `sortOrder`, plus field-based filters.

### User

`GET /users` · `POST /users` · `GET /users/:id` · `PATCH /users/:id` · `DELETE /users/:id`

### Booking Request

`GET /booking-requests` · `POST /booking-requests` · `GET /booking-requests/:id` · `PATCH /booking-requests/:id` · `DELETE /booking-requests/:id`

### Wedding

`GET /weddings` · `POST /weddings` · `GET /weddings/:id` · `PATCH /weddings/:id` · `DELETE /weddings/:id`

### Couple

`GET /couples` · `POST /couples` · `GET /couples/:id` · `PATCH /couples/:id` · `DELETE /couples/:id`

### Venue

`GET /venues` · `POST /venues` · `GET /venues/:id` · `PATCH /venues/:id` · `DELETE /venues/:id`

### Guest

`GET /guests` · `POST /guests` · `GET /guests/:id` · `PATCH /guests/:id` · `DELETE /guests/:id`

### Invitation Template

`GET /invitation-templates` · `POST /invitation-templates` · `GET /invitation-templates/:id` · `PATCH /invitation-templates/:id` · `DELETE /invitation-templates/:id`

### Invitation

`GET /invitations` · `POST /invitations` · `GET /invitations/:id` · `PATCH /invitations/:id` · `DELETE /invitations/:id`

### RSVP

`GET /rsvps` · `POST /rsvps` · `GET /rsvps/:id` · `PATCH /rsvps/:id` · `DELETE /rsvps/:id`

### Seating Table

`GET /seating-tables` · `POST /seating-tables` · `GET /seating-tables/:id` · `PATCH /seating-tables/:id` · `DELETE /seating-tables/:id`

### Seating Assignment

`GET /seating-assignments` · `POST /seating-assignments` · `GET /seating-assignments/:id` · `PATCH /seating-assignments/:id` · `DELETE /seating-assignments/:id`

### Vendor

`GET /vendors` · `POST /vendors` · `GET /vendors/:id` · `PATCH /vendors/:id` · `DELETE /vendors/:id`

### Vendor Review

`GET /vendor-reviews` · `POST /vendor-reviews` · `GET /vendor-reviews/:id` · `PATCH /vendor-reviews/:id` · `DELETE /vendor-reviews/:id`

### Wedding Vendor

`GET /wedding-vendors` · `POST /wedding-vendors` · `GET /wedding-vendors/:id` · `PATCH /wedding-vendors/:id` · `DELETE /wedding-vendors/:id`

### Budget

`GET /budgets` · `POST /budgets` · `GET /budgets/:id` · `PATCH /budgets/:id` · `DELETE /budgets/:id`

### Expense

`GET /expenses` · `POST /expenses` · `GET /expenses/:id` · `PATCH /expenses/:id` · `DELETE /expenses/:id`

### Payment

`GET /payments` · `POST /payments` · `GET /payments/:id` · `PATCH /payments/:id` · `DELETE /payments/:id`

### Task

`GET /tasks` · `POST /tasks` · `GET /tasks/:id` · `PATCH /tasks/:id` · `DELETE /tasks/:id`

### Calendar Event

`GET /calendar-events` · `POST /calendar-events` · `GET /calendar-events/:id` · `PATCH /calendar-events/:id` · `DELETE /calendar-events/:id`

### Report

`GET /reports` · `POST /reports` · `GET /reports/:id` · `PATCH /reports/:id` · `DELETE /reports/:id`

### Notification

`GET /notifications` · `POST /notifications` · `GET /notifications/:id` · `PATCH /notifications/:id` · `DELETE /notifications/:id`

## Uploads

`POST /uploads/images` accepts multipart form-data with key `image`.