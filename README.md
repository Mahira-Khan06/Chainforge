# Chainforge 🔗

> **Build habits. Watch your chains grow. Don't break them.**

Chainforge is a full-stack personal habit tracker built with the MERN stack (MongoDB, Express, React, Node.js). Create daily habits, check them off each day, and watch your streaks compound over time. A live dashboard tracks your completion rates, a bar chart visualises your last 30 days, and a GitHub-style calendar heatmap shows your full history at a glance.

---

## About the project

Chainforge was built as a portfolio project to demonstrate end-to-end MERN development — from database schema design to authenticated REST APIs to a React UI with real state management. Every feature was scoped deliberately to keep the codebase lean while covering the talking points that matter in a junior-to-mid developer interview: auth flows, relational data models, custom business logic, aggregated data for charts, and a responsive React frontend.

The name comes from the idea of a "chain" — each day you complete a habit, you add another link. The goal is not to break the chain.

---

## Features

| Feature | Description |
|---|---|
| Auth | Register, login, logout with JWT. Passwords hashed with bcrypt. Protected routes on both frontend and backend. |
| Habits CRUD | Create a habit with a name and emoji. Edit or delete at any time. |
| Daily check-ins | A "Today" view lists all habits with a checkbox. Checking logs a completion. Unchecking removes it. Resets every day. |
| Streak tracking | Backend calculates current streak and all-time longest streak per habit, computed fresh on every request. |
| Dashboard | Total habits, today's completion rate, a 7/30-day completion chart, and top-performing habits ranked by streak. |
| Calendar heatmap | Click into any habit to see a GitHub-style contribution graph showing every day you completed it. |
| Profile page | Display name, join date, and total completions. Editable display name. |

---

## Tech stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18 | Component model, hooks-based state — industry standard |
| Routing | React Router v6 | Declarative client-side routing |
| HTTP client | Axios | Interceptors make attaching JWT headers and handling 401s clean |
| Charts | Recharts | Composable, React-native chart library with no D3 overhead |
| Date logic | date-fns | Lightweight, tree-shakeable, immutable date utilities |
| Styling | CSS Modules | Scoped styles, no runtime cost, no extra dependencies |
| Backend | Node.js + Express | Minimal, unopinionated — lets the application logic speak |
| Database | MongoDB + Mongoose | Flexible document model suits the habit/completion relationship; Mongoose adds schema validation |
| Auth | JSON Web Tokens | Stateless, easy to verify on any route without a session store |
| Password hashing | bcryptjs | Industry-standard adaptive hashing |
| Dev server | nodemon | Auto-restarts server on file change during development |

---

## Architecture

```
chainforge/
│
├── client/                          React single-page application
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── api/
│       │   ├── auth.js              register(), login(), getMe(), updateProfile()
│       │   ├── habits.js            getHabits(), createHabit(), updateHabit(), deleteHabit()
│       │   └── completions.js       getToday(), logCompletion(), removeCompletion(), getHistory(), getStats()
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── HabitCard.jsx
│       │   ├── CompletionChart.jsx
│       │   ├── CalendarHeatmap.jsx
│       │   ├── TopHabits.jsx
│       │   ├── HabitModal.jsx
│       │   ├── LoadingSpinner.jsx
│       │   └── ProtectedRoute.jsx
│       ├── context/
│       │   └── AuthContext.jsx      Global user state, login/logout actions
│       ├── hooks/
│       │   ├── useAuth.js
│       │   └── useHabits.js
│       ├── pages/
│       │   ├── Today.jsx            Main daily check-in view
│       │   ├── Dashboard.jsx        Stats, chart, top habits
│       │   ├── HabitDetail.jsx      Single habit + calendar heatmap
│       │   ├── Profile.jsx
│       │   ├── Login.jsx
│       │   └── Register.jsx
│       └── App.jsx
│
├── server/                          Express REST API
│   ├── middleware/
│   │   └── authMiddleware.js        JWT verification, attaches req.user
│   ├── models/
│   │   ├── User.js
│   │   ├── Habit.js
│   │   └── Completion.js
│   ├── routes/
│   │   ├── auth.js                  /api/auth/*
│   │   ├── habits.js                /api/habits/*
│   │   └── completions.js           /api/completions/*
│   ├── utils/
│   │   └── streakUtils.js           Pure streak calculation logic
│   └── server.js                    Express app, MongoDB connection
│
├── .env                             Environment variables (never commit this)
├── .gitignore
└── README.md
```

### Request lifecycle

```
Browser → React component → Axios (with JWT header) → Express route
       → authMiddleware (verify JWT, attach req.user)
       → Controller logic → Mongoose → MongoDB
       → JSON response → React state update → UI re-render
```

---

## Database design

Three collections. Relationships are stored as ObjectId references, not embedded documents — this keeps completions queryable by date without loading the entire habit document.

### User

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Auto-generated |
| `name` | String | Display name, max 50 chars |
| `email` | String | Unique, lowercased, validated |
| `password` | String | bcrypt hash, excluded from query results by default |
| `createdAt` | Date | Auto-set by Mongoose timestamps |
| `updatedAt` | Date | Auto-set by Mongoose timestamps |

### Habit

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Auto-generated |
| `userId` | ObjectId | Ref → User |
| `name` | String | Max 100 chars |
| `emoji` | String | Single emoji character, default ⚡ |
| `frequency` | String | `"daily"` (only option currently) |
| `isArchived` | Boolean | Soft-delete flag, default false |
| `createdAt` | Date | Auto-set |

### Completion

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Auto-generated |
| `habitId` | ObjectId | Ref → Habit |
| `userId` | ObjectId | Ref → User (denormalised for fast per-user queries) |
| `date` | String | `"YYYY-MM-DD"` — plain string, not a Date object |

A **unique compound index** on `{ habitId, userId, date }` enforces one completion per habit per day at the database level, so even if a client sends duplicate requests (e.g. from a double-tap), only one document is stored.

The `date` field is a string by design. Storing it as a `Date` object introduces timezone conversion issues — a completion logged at 11pm in one timezone might land on the next calendar day in UTC. Strings like `"2025-05-08"` represent the user's local calendar day, not a moment in time.

---

## API reference

All routes under `/api/habits` and `/api/completions` require the header:

```
Authorization: Bearer <your_jwt_token>
```

### Auth

| Method | Route | Body | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | `{ name, email, password }` | Create account, returns JWT |
| `POST` | `/api/auth/login` | `{ email, password }` | Login, returns JWT |
| `GET` | `/api/auth/me` | — | Returns current user (used to restore session on page load) |
| `PUT` | `/api/auth/profile` | `{ name }` | Update display name |

### Habits

| Method | Route | Body | Description |
|---|---|---|---|
| `GET` | `/api/habits` | — | All habits for user, with streak data attached |
| `POST` | `/api/habits` | `{ name, emoji }` | Create a habit |
| `PUT` | `/api/habits/:id` | `{ name, emoji }` | Edit a habit |
| `DELETE` | `/api/habits/:id` | — | Delete habit and all its completions |

### Completions

| Method | Route | Body | Description |
|---|---|---|---|
| `GET` | `/api/completions/today` | — | List of habitIds completed today |
| `GET` | `/api/completions/stats` | query: `?days=30` | Dashboard stats + chart data |
| `GET` | `/api/completions/:habitId` | — | Full history + streak for one habit |
| `POST` | `/api/completions` | `{ habitId }` | Log today's completion |
| `DELETE` | `/api/completions/:habitId/today` | — | Remove today's completion (uncheck) |

### Response shape — GET /api/habits

```json
[
  {
    "_id": "664a1b2c3d4e5f6a7b8c9d0e",
    "userId": "663f...",
    "name": "Read 20 minutes",
    "emoji": "📚",
    "frequency": "daily",
    "isArchived": false,
    "createdAt": "2025-04-01T10:00:00.000Z",
    "currentStreak": 5,
    "longestStreak": 12,
    "totalCompletions": 34
  }
]
```

### Response shape — GET /api/completions/stats

```json
{
  "habitCount": 4,
  "todayRate": 75,
  "todayCompletions": 3,
  "totalCompletions": 142,
  "chartData": [
    { "date": "2025-04-09", "completions": 4, "rate": 100 },
    { "date": "2025-04-10", "completions": 2, "rate": 50 }
  ]
}
```

---

## The streak algorithm

Streaks are **computed on demand** from the completions array — never stored as a number in the database. This avoids a class of subtle bugs where a stored streak count goes stale (e.g. if a user deletes a completion, or if the server restarts at midnight).

```js
// completionDates: sorted newest-first array of "YYYY-MM-DD" strings

function calculateCurrentStreak(completionDates) {
  if (!completionDates.length) return 0;

  const today = todayString();
  const yesterdayStr = yesterday(today);

  // Streak is only alive if the user checked in today or yesterday
  if (completionDates[0] !== today && completionDates[0] !== yesterdayStr) return 0;

  let streak = 0;
  let checkDate = completionDates[0];

  for (const date of completionDates) {
    if (date === checkDate) {
      streak++;
      checkDate = yesterday(checkDate);
    } else {
      break; // gap found — streak ends
    }
  }

  return streak;
}
```

Key details:

- **Yesterday tolerance.** If today is May 8 and the user hasn't checked in yet, their streak from May 7 is still shown as active. A streak only breaks once they fail to check in and a new day starts without a completion.
- **String comparison.** Date math is done on plain strings — no `Date` object arithmetic. The `yesterday()` helper creates a noon `Date` to subtract one day (noon avoids any DST edge case), then formats back to a string.
- **Longest streak** is computed in a separate pass, sorted oldest-first, looking for the longest run of consecutive days across all of history.

---

## Getting started

### Prerequisites

- Node.js 18 or later
- npm 9 or later
- MongoDB — either running locally (`mongod`) or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

### 1. Clone the repository

```bash
git clone https://github.com/your-username/chainforge.git
cd chainforge
```

### 2. Install dependencies

```bash
# Backend
cd server && npm install

# Frontend
cd ../client && npm install
```

### 3. Configure environment

Create a `.env` file in the project root (next to `server/` and `client/`):

```bash
cp .env.example .env
```

Then edit `.env`:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/chainforge
JWT_SECRET=replace_this_with_a_long_random_string
```

For MongoDB Atlas, replace `MONGO_URI` with your connection string:

```
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/chainforge
```

### 4. Run the development servers

Open two terminal windows:

```bash
# Terminal 1 — backend API (port 5000)
cd server && npm run dev

# Terminal 2 — React frontend (port 3000)
cd client && npm start
```

Visit `http://localhost:3000`. Register an account, create your first habit, and start your chain.

### Verify the API is running

```bash
curl http://localhost:5000/api/health
# → { "status": "ok", "message": "Chainforge API is running" }
```

---

## Environment variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `5000` | Port the Express server listens on |
| `MONGO_URI` | Yes | — | MongoDB connection string |
| `JWT_SECRET` | Yes | — | Secret key for signing JWTs. Use a long random string in production. |

Never commit your `.env` file. It is listed in `.gitignore`.

---

## Project structure

```
server/
├── models/
│   ├── User.js           Mongoose schema + password hashing + matchPassword()
│   ├── Habit.js          Mongoose schema + compound index
│   └── Completion.js     Mongoose schema + unique index on {habitId, userId, date}
├── routes/
│   ├── auth.js           Register, login, /me, profile update
│   ├── habits.js         CRUD + streak data on GET
│   └── completions.js    Check-in, uncheck, history, dashboard stats
├── middleware/
│   └── authMiddleware.js JWT verification → req.user
├── utils/
│   └── streakUtils.js    calculateCurrentStreak, calculateLongestStreak, getCompletionRate
└── server.js             Express app, CORS, route mounting, MongoDB connect

client/
├── api/                  Axios wrapper functions (no fetch logic in components)
├── components/           Reusable presentational components
├── context/              AuthContext — holds user, token; exposes login/logout
├── hooks/                useAuth, useHabits — encapsulate data-fetching logic
└── pages/                One file per screen
```

---

## Scripts

### Server

| Command | Description |
|---|---|
| `npm run dev` | Start with nodemon (auto-restarts on change) |
| `npm start` | Start without nodemon (production) |

### Client

| Command | Description |
|---|---|
| `npm start` | Start Create React App dev server on port 3000 |
| `npm run build` | Production build to `client/build/` |

---

## Key design decisions

**Why store dates as strings?**
MongoDB `Date` objects are stored in UTC. A user checking in at 11:30pm in IST (UTC+5:30) would record a completion at 6pm UTC — the previous calendar day. Storing `"2025-05-08"` as a string means the date always represents the user's local day, regardless of their timezone or the server's timezone. Querying "did the user complete this today?" becomes a simple string equality check.

**Why not store the streak count in the database?**
Streaks are derived data — they can always be recomputed from the source of truth (the completions array). Caching them risks staleness: if a user deletes a completion, edits a date, or the app crashes mid-update, the cached streak number would be wrong. Computing it fresh on every request is cheap (a single linear scan of a sorted array) and always correct.

**Why no Redux?**
The application has two pieces of global state: the logged-in user and the habits list. React Context handles both cleanly at this scale. Redux adds a meaningful surface area of boilerplate (actions, reducers, selectors, a store) and is worth that cost in apps with deeply nested state or complex update logic. Chainforge doesn't have that.

**Why Recharts over Chart.js or D3?**
Recharts components are React components — you compose them like JSX and pass data as props. There's no imperative "create a chart in this canvas element" lifecycle to manage. Chart.js requires ref-based imperative instantiation, which fights React's model. D3 gives full control but requires writing most of the chart yourself. Recharts is the right level of abstraction for a dashboard with one or two chart types.

---

## Roadmap

These features were intentionally descoped to keep the build tight but could be added next:

- Email reminders / push notifications
- Habit categories and filtering
- Weekly frequency option (not just daily)
- Dark mode
- Social sharing — share a streak card
- Data export (CSV)
- Mobile app (React Native, sharing the same API)

---

*Built as a portfolio project demonstrating full-stack MERN development.*
