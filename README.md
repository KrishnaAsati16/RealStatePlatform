# SapphireIQ RealEstate Platform

A full stack real estate website for India. Users can browse and filter properties, list their own with photos, book viewings (as a guest or a logged-in user) and manage everything from a personal dashboard.

Built as a student project for **SapphireIQ** with React, TypeScript, Node.js, Express and MongoDB.

**Live demo:** https://real-state-platform-zeta.vercel.app
**API:** https://realstateplatform.onrender.com/api/health

> The API runs on Render's free plan, so the first request after a quiet period can take 30 to 60 seconds while the server wakes up.

---

## Features

**Authentication**
- Register and login with JWT (7 day expiry)
- Passwords hashed with bcrypt
- Forgot password and reset password with a one-time token that expires in 15 minutes
- Protected routes for the dashboard and for listing or editing a property

**Properties**
- Create, edit and delete your own listings (other users get a 403)
- Upload up to 4 images per property (Multer + ImageKit CDN)
- Filters: city, property type, keyword, price range and minimum area
- Property detail page with an image gallery

**Appointments**
- Book a viewing as a guest or as a logged-in user
- Status: pending, confirmed or cancelled
- Users can cancel their bookings, owners can confirm or cancel requests on their listings

**Dashboard**
- My listings
- Viewing requests received on my listings
- My booked viewings

**Security and performance**
- Helmet security headers
- CORS allow list (only the frontend URL)
- Global rate limit and a stricter limit on auth routes
- Route based code splitting with `React.lazy` and `Suspense`
- Page wise SEO (title, description, Open Graph, `noindex` on private pages), `robots.txt` and `sitemap.xml`

**Optional module**
- AI Property Hub is kept behind a feature flag (`VITE_ENABLE_AI_HUB`) and is turned off, so the app works fully without it.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite, React Router, Tailwind CSS, Axios, Lucide icons |
| Backend | Node.js, Express, Mongoose, JWT, bcryptjs, Multer, ImageKit, Nodemailer |
| Security | Helmet, CORS, express-rate-limit |
| Database | MongoDB Atlas |
| Hosting | Vercel (frontend), Render (backend) |

---

## Project Structure

```
.
├── backend
│   └── src
│       ├── config/db.js            # MongoDB connection
│       ├── middleware/             # auth (JWT) and authLimiter
│       ├── models/                 # User, Property, Appointment
│       ├── routes/                 # auth, users, properties, appointments
│       ├── utils/                  # email and ImageKit helpers
│       ├── seed.js                 # optional sample data
│       └── server.js
└── frontend
    ├── public                      # robots.txt, sitemap.xml
    └── src
        ├── components/             # Header, Footer, PropertyCard, ProtectedRoute
        ├── context/AuthContext.tsx
        ├── hooks/usePageMeta.ts    # per page SEO tags
        ├── pages/                  # lazy loaded pages
        ├── utils/helpers.ts
        ├── api.ts                  # Axios instance
        └── App.tsx
```


---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|---|---|
| `PORT` | API port (default `5000`) |
| `NODE_ENV` | `development` or `production` |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random secret used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime, for example `7d` |
| `CLIENT_URL` | Frontend URL, used in password reset links |
| `CORS_ORIGINS` | Allowed frontend origin(s) |
| `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT` | ImageKit credentials. If empty, images are saved locally in `uploads/` for development |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Email settings for password reset. If empty in development, the reset link is shown in the response and printed in the console |

> If the password contains special characters such as `@` or `!`, URL encode them in `MONGODB_URI` (for example `@` becomes `%40`).

### Frontend (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL, for example `http://localhost:5000/api` |
| `VITE_ENABLE_AI_HUB` | `true` or `false` to switch the optional AI module |

Never commit your real `.env` files. They are listed in `.gitignore`.

---

## API Overview

Base path: `/api`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | No | Create an account |
| POST | `/auth/login` | No | Log in and receive a JWT |
| POST | `/auth/forgot-password` | No | Request a password reset email |
| POST | `/auth/reset-password/:token` | No | Set a new password |
| GET | `/users/me` | Yes | Current user |
| GET | `/properties` | No | List properties with filters |
| GET | `/properties/:id` | No | Property details |
| POST | `/properties` | Yes | Create a property (up to 4 images) |
| PATCH | `/properties/:id` | Owner | Edit a property |
| DELETE | `/properties/:id` | Owner | Delete a property |
| POST | `/appointments/guest` | No | Book a viewing as a guest |
| POST | `/appointments` | Yes | Book a viewing as a logged-in user |
| GET | `/appointments/mine` | Yes | My appointments and requests on my listings |
| PATCH | `/appointments/:id/cancel` | Yes | Cancel an appointment |
| PATCH | `/appointments/:id/status` | Owner | Confirm or cancel a request |
| GET | `/health` | No | Health check |

---

## Deployment

**Backend on Render**
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Add the backend environment variables, with `NODE_ENV=production` and `CLIENT_URL` and `CORS_ORIGINS` set to the Vercel URL

**Frontend on Vercel**
- Root directory: `frontend` (Vite preset)
- Add `VITE_API_URL` (the Render URL followed by `/api`) and `VITE_ENABLE_AI_HUB=false`
- `vercel.json` rewrites all routes to `index.html`, so deep links such as `/dashboard` work on the live site

Also allow Render in MongoDB Atlas under Network Access.

---

## Known Limitations

- The Render free plan blocks outbound SMTP ports, so password reset emails need an email provider with an HTTP API in production. Local development works with normal SMTP or the console reset link.
- The AI Property Hub is an optional placeholder and is disabled by default.

---

## Author

**Krishna Asati**
GitHub: [@KrishnaAsati16](https://github.com/KrishnaAsati16)
