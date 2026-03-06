# SwiftChat

SwiftChat is a realtime anonymous chat application with topic-based rooms, user onboarding, and moderation features.

## Features

- Realtime messaging with Socket.IO
- Multiple chat rooms (sports, tech, random, gaming, music, movies)
- Onboarding modal with username, gender, and country
- Unique username generation on the backend
- User reporting flow for moderation
- Automatic cleanup of old messages (24-hour retention job)

## Tech Stack

- Frontend: React + TypeScript + Vite + Tailwind CSS
- Backend: Node.js + Express + Socket.IO
- Database/Auth: Firebase Admin SDK (Realtime Database)

## Project Structure

```text
SwiftChat/
	frontend/   # React app
	server/     # Express + Socket.IO server
```

## Credential Safety

Credentials are now loaded from environment variables instead of `server/service.json`.

- Do not commit Firebase service account keys.
- Keep credentials in a local file outside tracked folders (for example `secrets/firebase-service-account.json`).
- `.gitignore` already excludes common secret paths and patterns.

If `server/service.json` was ever a real key, rotate/revoke it in Google Cloud IAM.

## Prerequisites

- Node.js 18+ (Node 20+ recommended)
- npm
- A Firebase project with Realtime Database enabled
- Firebase service account JSON key

## Setup

1. Install frontend dependencies:

```bash
cd frontend
npm install
```

2. Install server dependencies:

```bash
cd ../server
npm install
```

3. Create server environment file:

```bash
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

4. Update `server/.env` values:

- `FIREBASE_DATABASE_URL`: your Firebase Realtime Database URL
- `FIREBASE_SERVICE_ACCOUNT_PATH`: path to your local service-account JSON file

Example `server/.env`:

```env
PORT=3001
FRONTEND_ORIGIN=http://localhost:5173
FIREBASE_DATABASE_URL=https://your-project-id-default-rtdb.your-region.firebasedatabase.app/
FIREBASE_SERVICE_ACCOUNT_PATH=../secrets/firebase-service-account.json
```

## Run Locally

1. Start backend:

```bash
cd server
npm run dev
```

2. Start frontend in another terminal:

```bash
cd frontend
npm run dev
```

3. Open:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`

## Available Scripts

In `frontend/`:

- `npm run dev` - Start Vite dev server
- `npm run build` - Build production frontend
- `npm run preview` - Preview production build

In `server/`:

- `npm run dev` - Start server with Nodemon
- `npm start` - Start server with Node

## Notes

- Frontend API and socket URLs are currently hardcoded to `http://localhost:3001`.
- For deployment, move these URLs to frontend environment variables.
