# RegalNovaTech

Full-stack MERN web application for RegalNovaTech with authentication (Sign Up / Login), user dashboard, admin contact-message dashboard, and contact form with MongoDB persistence + optional Gmail notifications.

## Project Structure

- `client/` — React 19 + Vite frontend
- `server/` — Express + MongoDB (Mongoose) + JWT backend

## Environment Variables

### Server (`server/.env`)

Copy `server/.env.example` to `server/.env` and configure:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?appName=regalnova
JWT_SECRET=replace_with_strong_random_secret
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
# Optional comma-separated CORS allowlist
# CLIENT_URL=http://localhost:5173,https://regalnovatech.online
```

### Client (`client/.env`)

Copy `client/.env.example` to `client/.env` (optional for local dev; defaults to `http://localhost:5000`):

```env
VITE_API_URL=http://localhost:5000
```

## Run Locally

Start the backend:

```bash
cd server
npm install
npm run dev
```

Start the frontend (in a second terminal):

```bash
cd client
npm install
npm run dev
```

## Frontend Routes

- `/` — Home
- `/about` — About & Leadership
- `/services` — Services
- `/contact` — Contact Form
- `/login` — Login
- `/signup` & `/register` — Sign Up
- `/dashboard` — User Dashboard (protected)
- `/admin` — Admin Dashboard (admin-only)

## API Endpoints

- `GET /api/health` — API and MongoDB connection status
- `POST /api/auth/register` — Register a new user (returns `{ token, user }`)
- `POST /api/auth/login` — Log in (returns `{ token, user }`)
- `GET /api/auth/me` — Get current authenticated user
- `POST /api/contact` — Submit a contact message (saves to DB and emails if configured)
- `GET /api/contact` — List all contact messages (admin-only)
- `DELETE /api/contact/:id` — Delete a contact message (admin-only)
