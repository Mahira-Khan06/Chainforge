Chainforge 🔗

Build habits. Watch your chains grow. Don't break them.

A personal habit tracking web app where you create habits, check them off daily, and build streaks over time. Chainforge shows your progress through dashboards, streak counters, and a GitHub-style calendar heatmap.

>Tech Stack
LayerTechFrontendReact, CSS Modules, React RouterAPI callsAxiosChartsRechartsBackendNode.js + ExpressDatabaseMongoDB + MongooseAuthJWT + bcrypt


>Features

Register / login with JWT auth
Create habits with a name and emoji
Daily check-in view with streak tracking
Dashboard with completion rates and charts
Per-habit calendar heatmap (GitHub-style)
Profile page with total stats

>Setup
Prerequisites :

Node.js 18+
MongoDB running locally (or a MongoDB Atlas URI)

1. Clone and install
bashgit clone <repo-url>
cd chainforge

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
2. Configure environment
Copy .env.example to .env in the project root and fill in:
PORT=5000
MONGO_URI=mongodb://localhost:27017/chainforge
JWT_SECRET=pick_a_long_random_string
3. Run
bash# Terminal 1 — backend
cd server && npm run dev

# Terminal 2 — frontend
cd client && npm start
App runs at http://localhost:3000, API at http://localhost:5000.

Architecture
chainforge/
├── client/          # React SPA
│   └── src/
│       ├── api/         # Axios wrappers
│       ├── components/  # Reusable UI
│       ├── context/     # AuthContext
│       ├── hooks/       # useHabits, useAuth
│       └── pages/       # Today, Dashboard, HabitDetail, Login, Register
│
└── server/          # Express REST API
    ├── models/      # Mongoose schemas
    ├── routes/      # Auth, habits, completions
    └── middleware/  # JWT verification

>Streak Algorithm

Streaks are computed fresh on every request from the completions array — never stored in the DB. This avoids staleness bugs when a user misses a day.
