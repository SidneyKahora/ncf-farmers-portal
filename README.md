# Njoro Farmer Portal

Decoupled farmer-facing portal: React (Vite + Tailwind) frontend, Express + MS SQL Server API.

## 1. Database
Run `backend/schema.sql`, then `backend/migrations/002_produce_pitches.sql` and `003_admin_role.sql` (paste a bcrypt hash into it first, see its header), in SSMS / sqlcmd. Create a farmer with a bcrypt hash:

    node -e "console.log(require('bcryptjs').hashSync('Farmer@123',12))"

Then insert it (see the commented INSERT at the bottom of `schema.sql`). Phones are stored as `2547XXXXXXXX`;
the login endpoint normalises `0712…`, `+254712…` and `712…` automatically.

## 2. Backend
    cd backend
    cp .env.example .env     # set JWT_SECRET and DB credentials
    npm install
    npm run dev              # http://localhost:5000

Endpoints (all but login need `Authorization: Bearer <token>`):
- POST `/api/auth/login`            { phone, password }
- GET  `/api/contracts/posted`      open tenders (+ HasApplied flag per farmer)
- POST `/api/contracts/apply`       { postId, proposedAcres }
- GET  `/api/farmer/active`         { contracts, summary }
- GET  `/api/farmer/applications`   farmer's applications (extra: powers the Pending stat)

## 3. Frontend
    cd frontend
    cp .env.example .env     # VITE_API_URL=http://localhost:5000/api
    npm install
    npm run dev              # http://localhost:5173

## Notes
- The factory's PHP system should write approved rows into `ActiveContracts` and update `FarmerApplications.Status`.
- Ledger value = ContractedQtyKg x PricePerKg (computed in SQL). Add a payments table later for true balances.
- Put the API behind HTTPS in production and set `CLIENT_ORIGIN` to your real portal domain.

## Routes
- `/` public landing page, `/login`, then the protected portal at `/portal`, `/portal/contracts`, `/portal/my-contracts`.
- Public API (no auth, rate-limited): GET `/api/public/tenders`, POST `/api/public/pitch`
  { crop, quantityKg, location, phone, fullName? }. Submissions land in `dbo.ProducePitches` (Status 'New').
- If the API sits behind nginx/IIS, set `app.set('trust proxy', 1)` in `server.js` so rate limits count real client IPs.

## Factory admin
- Sign in at `/login` with an account whose `Farmers.Role` is `Admin`; admins are redirected to `/admin`.
- Test admin from migration 003: phone `0000000000`, password `admin`. **Delete or change before going live.**
- Admin API (`/api/admin/*`) requires a valid session AND `Role = 'Admin'`, checked in the database on every request.
- Accepting an application with a quantity creates an `ActiveContracts` row in the same transaction. If your PHP system
  also creates contracts on approval, drop the quantity field to avoid duplicates.
