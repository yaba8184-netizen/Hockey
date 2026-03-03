# EventPlanner

A full-stack event management application with guest invitations, RSVP tracking, and calendar views.

## Tech Stack

- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS + TanStack Query
- **Backend**: Node.js + Express + TypeScript + Prisma ORM
- **Database**: PostgreSQL 16
- **Cache/Queue**: Redis + Bull
- **Email**: Resend (production) / Mailhog (development)

## Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose

### 1. Start infrastructure

```bash
docker-compose up -d
```

This starts PostgreSQL, Redis, and Mailhog (dev email UI at http://localhost:8025).

### 2. Backend setup

```bash
cd backend
cp .env.example .env
# Edit .env with your settings
npm install
npm run db:migrate
npm run dev
```

Backend runs on http://localhost:3001

### 3. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:5173

## Features

- ✅ User authentication (email/password + JWT)
- ✅ Create, edit, delete events
- ✅ Invite guests via email (single or bulk)
- ✅ Tokenized RSVP links (no account required for guests)
- ✅ Live RSVP dashboard with Accept/Decline/Maybe tracking
- ✅ Calendar view (month/week/day)
- ✅ Email notifications (invitations + RSVP confirmations)
- ✅ Capacity management

## API

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /auth/register | — | Register |
| POST | /auth/login | — | Login |
| POST | /auth/refresh | — | Refresh tokens |
| GET | /auth/me | JWT | Current user |
| GET | /events | JWT | List events |
| POST | /events | JWT | Create event |
| GET | /events/:id | JWT | Get event |
| PATCH | /events/:id | JWT | Update event |
| DELETE | /events/:id | JWT | Delete event |
| GET | /events/:id/stats | JWT | RSVP stats |
| GET | /events/:id/guests | JWT | List guests |
| POST | /events/:id/guests | JWT | Invite guests |
| DELETE | /events/:id/guests/:guestId | JWT | Remove guest |
| GET | /rsvp/:token | — | Get RSVP page data |
| POST | /rsvp/:token | — | Submit RSVP |

## Environment Variables

See `backend/.env.example` for all required variables.

## Project Structure

```
eventplanner/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       ├── types/
│       ├── utils/
│       └── index.ts
├── frontend/
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── lib/
│       ├── pages/
│       └── types/
└── docker-compose.yml
```

## Author

Yeabsira Teklehaymanot Woldetsadik
