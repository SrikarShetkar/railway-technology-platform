# RailScope — Railway Technology Intelligence

Research and scenario-analysis prototype based on the repository's 2026 "Next-Generation Railway Systems" presentation. The application is not connected to live rail operations. Geographic locations are approximate public station coordinates; dashed connections, moving trains, congestion and detours are simulated.

## Architecture
- React 19, Vite 6, Tailwind CSS 3, React Router, Recharts, Lucide and Leaflet (OpenStreetMap tiles).
- Express 4 REST API, Mongoose/MongoDB, JWT and bcrypt, role-based administrative CRUD, Helmet, CORS and rate limiting.
- Independent transparent mathematical/rule-based analytics module; not a trained ML model.
- Vercel build and a single API handler preserve the frontend's same-origin /api endpoints.

## Local setup
1. Run Node.js 22+ and MongoDB Community Server (or a dedicated Atlas test database).
2. Copy root .env.example to backend/.env; configure MONGODB_URI, a strong random JWT_SECRET and unique ADMIN_EMAIL / ADMIN_PASSWORD. Never commit the .env file.
3. In backend: npm ci, then npm run dev. Startup seeds an empty technology collection. The explicit npm run seed command deletes and recreates reference records, so use it ONLY against a disposable/new database.
4. In frontend: npm ci, then npm run dev. Open http://localhost:5173.
5. Check http://localhost:5000/api/health then /api/overview and /api/analytics. Frontend Vite dev proxy targets 127.0.0.1:5000.

## Vercel
Import the repository with the root directory at repository root. Vercel builds frontend/dist using npm run build; /api/* is routed to api/handler.js, and browser routes fall back to index.html.

By default the hosted site is a **read-only demo**: it serves repository seed reference data and runs the same analytics functions, but deliberately disables account creation, authentication, feedback and CRUD writes. No credentials are required to view the public demo. A visible banner identifies this mode.

Optional database mode: supply MONGODB_URI and JWT_SECRET (at least 32 characters) securely in Vercel, set RAIL_DATABASE_MODE=enabled, and redeploy. Use a dedicated reachable MongoDB Atlas database, safely initialize it before deploying, and configure a unique admin account privately. Do not copy the example credentials. The handler imports the existing Express application and reuses a cached database connection; it never seeds automatically in serverless mode. Validate full auth/CRUD in staging before public production use. In-memory rate limits are per-instance and need a shared production store.
