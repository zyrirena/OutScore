# 🗓️ OutScore v2 — Railway Deployment Guide

> Rate restaurants & activities. Get AI recommendations for couples, families, and singles.

---

## 🚄 Deploy to Railway (Recommended)

Railway gives you a free PostgreSQL database, automatic HTTPS, and zero-config deploys straight from GitHub.

### Step 1 — Push to GitHub

```bash
# Create a new GitHub repo, then:
git init
git add .
git commit -m "Initial OutScore v2"
git remote add origin https://github.com/YOUR_USERNAME/outscore.git
git push -u origin main
```

### Step 2 — Create Railway project

1. Go to [railway.app](https://railway.app) and log in with GitHub
2. Click **New Project → Deploy from GitHub repo**
3. Select your `outscore` repository
4. Railway will detect the monorepo — **do NOT deploy the root**; instead follow steps 3 & 4 below

### Step 3 — Deploy the Backend service

1. In your Railway project, click **New Service → GitHub Repo**
2. Select the same repo, set **Root Directory** to `backend`
3. Railway auto-detects Node.js and uses `railway.toml`

**Add a Postgres database:**
1. Click **New Service → Database → PostgreSQL**
2. Railway automatically injects `DATABASE_URL` into your backend service — no config needed

**Set backend environment variables** (Service → Variables):
```
JWT_SECRET          = <run: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))">
JWT_EXPIRES_IN      = 7d
CLOUDINARY_CLOUD_NAME = your_cloud_name
CLOUDINARY_API_KEY    = your_api_key
CLOUDINARY_API_SECRET = your_api_secret
NODE_ENV            = production
FRONTEND_URL        = (set this after deploying frontend — see Step 4)
```

> ✅ `DATABASE_URL` and `PORT` are injected automatically by Railway — do NOT set them manually.

**Run the database seed** (optional, adds sample data):
1. In Railway dashboard → your backend service → **Shell** tab
2. Run: `node src/utils/seed.js`

### Step 4 — Deploy the Frontend service

1. Click **New Service → GitHub Repo** again
2. Select the same repo, set **Root Directory** to `frontend`

**Set frontend environment variables** (Service → Variables):
```
NEXT_PUBLIC_API_URL = https://YOUR-BACKEND-URL.up.railway.app/api
```

> Get `YOUR-BACKEND-URL` from the backend service's Settings → Domains tab.

5. Click **Deploy**. Railway builds and hosts your Next.js app.

### Step 5 — Update CORS

Once your frontend URL is live, go back to the **backend service → Variables** and set:
```
FRONTEND_URL = https://YOUR-FRONTEND-URL.up.railway.app
```

Then redeploy the backend (Railway does this automatically when vars change).

---

## 💻 Local Development

### Prerequisites
- Node.js 18+
- PostgreSQL (or use a free [Neon](https://neon.tech) / [Supabase](https://supabase.com) cloud DB)
- Cloudinary account (free tier — for image uploads)

### Setup

```bash
# 1. Clone your repo
git clone https://github.com/YOUR_USERNAME/outscore.git
cd outscore

# 2. Backend
cd backend
cp .env.example .env
# Edit .env — fill in DATABASE_URL, JWT_SECRET, Cloudinary keys
npm install
npx prisma db push          # Create tables
node src/utils/seed.js      # Add sample data (optional)
npm run dev                 # Starts on http://localhost:4000

# 3. Frontend (new terminal)
cd ../frontend
cp .env.example .env.local
# Edit .env.local — set NEXT_PUBLIC_API_URL=http://localhost:4000/api
npm install
npm run dev                 # Starts on http://localhost:3000
```

**Sample accounts after seeding:**
| Email | Password | Mode |
|-------|----------|------|
| alice@example.com | password123 | Couple |
| bob@example.com   | password123 | Family |
| cara@example.com  | password123 | Solo |

---

## 🏗️ Project Structure

```
outscore/
├── railway.toml                   # Root Railway hint
│
├── backend/
│   ├── railway.toml               # Build + deploy config for Railway
│   ├── package.json               # Node 18+, engines field set
│   ├── .env.example               # All required env vars documented
│   ├── prisma/schema.prisma       # Full DB schema (12 tables)
│   └── src/
│       ├── index.js               # Express — binds to 0.0.0.0:PORT
│       ├── config/
│       │   ├── prisma.js          # Singleton with graceful shutdown
│       │   └── cloudinary.js      # Multer + Cloudinary storage
│       ├── middleware/auth.js     # JWT requireAuth / optionalAuth
│       ├── controllers/           # authController, reviewController,
│       │   ...                    # placeController, feedController,
│       │   ...                    # discoverController, planController,
│       │   ...                    # userController (+ couples)
│       ├── routes/                # auth, reviews, places, feed,
│       │   ...                    # discover, plans, users, couples
│       └── utils/
│           ├── aggregates.js      # Recalculate place avg scores
│           ├── preferences.js     # AI preference weight learning
│           ├── badges.js          # Gamification badge engine
│           └── seed.js            # Sample data for development
│
└── frontend/
    ├── railway.toml               # Build + deploy config for Railway
    ├── next.config.js             # output: standalone (Railway-required)
    ├── package.json               # start script reads $PORT
    ├── tailwind.config.js
    └── src/
        ├── app/
        │   ├── layout.jsx         # Root layout + providers
        │   ├── globals.css        # Playfair + DM Sans, design tokens
        │   ├── page.jsx           # Home feed
        │   ├── login/page.jsx
        │   ├── signup/page.jsx    # Mode selector (Couple/Family/Solo)
        │   ├── discover/page.jsx  # AI recommendations + vibe filters
        │   ├── plan/page.jsx      # 3-step plan wizard + itinerary
        │   ├── rate/page.jsx      # Rate restaurant OR activity
        │   ├── location/[id]/     # Restaurant detail
        │   ├── activity/[id]/     # Activity detail
        │   ├── profile/page.jsx   # Profile + AI taste profile
        │   ├── profile/[username]/
        │   └── couple/page.jsx    # Couple dashboard + compatibility
        ├── components/
        │   ├── ui/
        │   │   ├── BottomNav.jsx
        │   │   ├── QueryProvider.jsx
        │   │   ├── RatingSlider.jsx
        │   │   └── Score.jsx      # ScoreRing, ScoreBadge, CategoryBar, ModeBadge
        │   └── feed/
        │       └── ReviewCard.jsx
        └── lib/
            ├── api.js             # Axios + auto-JWT + 401 redirect
            ├── store.js           # Zustand auth (persisted)
            └── utils.js           # Helpers, category defs, VIBES
```

---

## 📡 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register (email, username, password, mode) |
| POST | `/api/auth/login` | — | Login → JWT |
| GET  | `/api/auth/me` | ✓ | Current user |
| GET  | `/api/feed` | opt | Timeline (filter: type, mode) |
| GET  | `/api/places/search` | — | Search places |
| GET  | `/api/places/:id` | opt | Place detail + reviews |
| POST | `/api/places` | ✓ | Create/upsert place |
| POST | `/api/places/:id/save` | ✓ | Toggle save |
| POST | `/api/reviews` | ✓ | Create review (multipart/form-data) |
| POST | `/api/reviews/:id/like` | ✓ | Toggle like |
| POST | `/api/reviews/:id/comments` | ✓ | Add comment |
| GET  | `/api/discover/recommendations` | ✓ | AI picks |
| GET  | `/api/discover/trending` | — | Trending places |
| POST | `/api/plans/generate` | ✓ | Generate itinerary |
| POST | `/api/plans` | ✓ | Save a plan |
| GET  | `/api/plans/mine` | ✓ | My saved plans |
| GET  | `/api/users/:username` | — | Public profile |
| PATCH | `/api/users/me` | ✓ | Update profile |
| GET  | `/api/users/me/saved` | ✓ | Saved places |
| GET  | `/api/users/me/taste` | ✓ | AI taste profile |
| POST | `/api/couples/invite` | ✓ | Invite partner |
| POST | `/api/couples/:id/accept` | ✓ | Accept invite |
| GET  | `/api/couples/me` | ✓ | Couple + compatibility score |
| DELETE | `/api/couples/me` | ✓ | Unlink couple |
| GET  | `/api/health` | — | Health check (used by Railway) |

---

## 🧠 AI Recommendation Engine

Located in `backend/src/controllers/discoverController.js`:

- **Content-based scoring**: each place scored against user's `UserPreference` weights
- **Preference weights** updated after every review via exponential moving average (`preferences.js`)
- **Cold-start**: users with < 3 reviews get top-rated places globally
- **Mode bonuses**: Couple users get +10 for `romantic` tagged places; Family +10 for `family`; Solo +8 for `lively`

---

## 🏅 Badges

| Badge | Emoji | Trigger |
|-------|-------|---------|
| First Step | 🥇 | 1st review |
| Foodie | 🍽️ | 5 restaurant reviews |
| Explorer | 🗺️ | Reviews in 3+ cities |
| Activity Seeker | 🎯 | 5 activity reviews |
| Night Owl | 🌙 | 10 reviews total |
| Family Planner | 👨‍👩‍👧 | 3 family-mode reviews |
| On Fire | 🔥 | 7-day streak |
| Budget Master | 💰 | 5 budget-friendly spots |
| Super Reviewer | ⭐ | 25 reviews total |

---

## 🔧 Troubleshooting Railway

**Backend won't start:**
- Check logs in Railway dashboard → Service → Logs
- Confirm `DATABASE_URL` is present (should be auto-injected from Postgres plugin)
- Confirm `JWT_SECRET` is set

**Frontend can't reach backend:**
- Confirm `NEXT_PUBLIC_API_URL` ends with `/api`
- Confirm `FRONTEND_URL` in backend matches your actual frontend Railway URL
- Check CORS errors in browser console

**Prisma migration errors:**
- In Railway shell: `npx prisma migrate deploy`
- Or for a fresh DB: `npx prisma db push`

**Images not uploading:**
- Confirm all three Cloudinary variables are set in backend service

---

*Built with ❤️ — OutScore v2 · Railway Edition*
