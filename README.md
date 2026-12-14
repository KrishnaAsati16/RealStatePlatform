# SapphireIQ RealEstate Platform

A full-stack real-estate platform based on the SapphireIQ 9-page project guide.

## Stack
- Frontend: React, TypeScript, Vite, Tailwind CSS, React Router, Axios
- Backend: Node.js, Express, MongoDB, Mongoose
- Auth: JWT + bcrypt, email password reset with Nodemailer
- Images: Multer + ImageKit
- Security: Helmet, CORS allow-list, express-rate-limit
- Deployment targets: Vercel (frontend), Render (API), MongoDB Atlas

## Features included
- Register, login, current-user endpoint, forgot/reset password
- Property create/read/update/delete with ownership checks
- Up to four property images uploaded to ImageKit
- Listing filters: keyword, city, property type, min/max price, min area
- Guest and authenticated viewing appointments
- Appointment cancellation and status management
- Auth-protected dashboard with listings and appointments
- Optional AI Property Hub feature flag and integration placeholder

## 1. Requirements
Node.js 20+, npm, MongoDB connection string. ImageKit and SMTP credentials are required for image upload and password-reset email.

## 2. Configure backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Fill `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, ImageKit credentials, and SMTP settings in `.env`.

## 3. Configure frontend
In another terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open the Vite URL shown in the terminal (usually http://localhost:5173).

## 4. Seed demo properties
With the backend running:
```bash
cd backend
npm run seed
```
This inserts sample listings. It is safe to run on an empty development database; avoid running repeatedly on production.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/users/me`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password/:token`
- `GET /api/properties`
- `GET /api/properties/:id`
- `POST /api/properties` (JWT, multipart form, `images`)
- `PATCH /api/properties/:id` (JWT, multipart form)
- `DELETE /api/properties/:id` (JWT)
- `POST /api/appointments/guest`
- `POST /api/appointments` (JWT)
- `GET /api/appointments/mine` (JWT)
- `PATCH /api/appointments/:id/cancel` (JWT)
- `PATCH /api/appointments/:id/status` (JWT, listing owner)

## Deployment
- MongoDB: create an Atlas cluster and allow the Render service IP/network access.
- API: deploy `backend` on Render; set all backend environment variables.
- Frontend: deploy `frontend` on Vercel; set `VITE_API_URL` to the deployed API origin.
- Add the Vercel domain to backend `CLIENT_URL` / `CORS_ORIGINS`.
- Verify a deep link such as `/dashboard` after deployment.

## Optional AI module
Set `VITE_ENABLE_AI_HUB=true` in the frontend environment to show the optional AI Property Hub entry. The starter includes a safe feature-gated UI and backend endpoint placeholder. Connect Firecrawl and an AI model only after the core app works, as recommended in the guide.
