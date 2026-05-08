# 🎓 University Routine Management System

A full-stack web application that generates optimized university timetables using a **Genetic Algorithm**. Built with React, Node.js, Express, MongoDB Atlas, and Socket.IO.

---

## 🗂️ Complete Folder Structure

```
university-routine/
├── package.json                  ← Root: runs both servers together
├── backend/
│   ├── package.json
│   ├── server.js                 ← Entry point: starts the API server
│   ├── .env.example              ← Copy this to .env and fill in values
│   ├── config/
│   │   └── db.js                 ← MongoDB connection
│   ├── models/
│   │   ├── Admin.js              ← Admin user schema
│   │   ├── Teacher.js            ← Teacher schema
│   │   ├── Course.js             ← Course schema
│   │   ├── Room.js               ← Room/classroom schema
│   │   ├── Batch.js              ← Student batch schema
│   │   ├── Constraint.js         ← Scheduling rule schema
│   │   └── Schedule.js           ← Generated timetable schema
│   ├── controllers/
│   │   ├── authController.js     ← Login, get profile, change password
│   │   ├── crudController.js     ← Generic GET/POST/PUT/DELETE factory
│   │   └── scheduleController.js ← Generate, publish, view schedules
│   ├── middleware/
│   │   ├── auth.js               ← JWT token verification
│   │   └── errorHandler.js       ← Global error handler
│   ├── routes/
│   │   ├── auth.js
│   │   ├── teachers.js
│   │   ├── courses.js
│   │   ├── rooms.js
│   │   ├── batches.js
│   │   ├── constraints.js
│   │   └── schedules.js
│   ├── services/
│   │   └── geneticAlgorithm.js   ← 🧬 THE CORE ENGINE
│   └── utils/
│       └── seeder.js             ← Seeds admin + sample data
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx                ← Routes setup
        ├── index.css              ← Global styles
        ├── api/
        │   └── axios.js           ← API client with JWT interceptor
        ├── context/
        │   └── AuthContext.jsx    ← Global login state
        ├── hooks/
        │   └── useCRUD.js         ← Generic data fetching hook
        ├── components/
        │   ├── layout/
        │   │   └── AdminLayout.jsx ← Sidebar + main layout
        │   ├── common/
        │   │   ├── Modal.jsx
        │   │   └── DataTable.jsx
        │   └── admin/
        │       └── EntityPage.jsx  ← Generic CRUD page builder
        └── pages/
            ├── auth/
            │   └── LoginPage.jsx
            └── admin/
                ├── DashboardPage.jsx
                ├── TeachersPage.jsx
                ├── CoursesPage.jsx
                ├── RoomsPage.jsx
                ├── BatchesPage.jsx
                ├── ConstraintsPage.jsx
                ├── SchedulesPage.jsx
                └── ScheduleViewPage.jsx
```

---

## ⚡ Step-by-Step Setup (Beginner Friendly)

### STEP 1 — Install Node.js (if you haven't)

1. Go to https://nodejs.org
2. Download the **LTS version** (e.g. 20.x)
3. Install it. Verify by opening a terminal and running:

```bash
node --version   # Should print v18.x or higher
npm --version    # Should print 9.x or higher
```

---

### STEP 2 — Get a MongoDB Atlas Database (Free)

1. Go to https://cloud.mongodb.com
2. Click **"Sign Up"** → create a free account
3. Click **"Build a Database"** → choose **FREE (M0 Sandbox)**
4. Choose any cloud provider (AWS is fine) and a region close to you
5. Click **"Create"**
6. Under **"Security"**:
   - Create a database user: username `admin`, password `something strong`
   - Write down the password — you'll need it!
7. Under **"Network Access"** → Add IP Address → **Allow access from anywhere** (0.0.0.0/0)
8. Click **"Connect"** → **"Drivers"** → Copy the connection string

It looks like:

```
mongodb+srv://admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/
```

Add the database name at the end:

```
mongodb+srv://admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/university_routine
```

---

### STEP 3 — Set Up Environment Variables

```bash
# Go into the backend folder
cd backend

# Copy the example file to create your actual .env
cp .env.example .env
```

Now open `backend/.env` in any text editor and fill in:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/university_routine
JWT_SECRET=make_this_a_long_random_string_like_this_abc123xyz789
JWT_EXPIRE=7d
ADMIN_NAME=System Administrator
FRONTEND_URL=http://localhost:5173
```

Also for the frontend:

```bash
cd ../frontend
cp .env.example .env
```

The default `VITE_API_URL=http://localhost:5000` is fine for local development.

---

### STEP 4 — Install Dependencies

From the **root** folder (university-routine/):

```bash
npm install          # Installs root dependencies (concurrently)
cd backend && npm install
cd ../frontend && npm install
cd ..
```

Or use the convenience script:

```bash
npm run install:all
```

---

### STEP 5 — Seed the Database

This creates your admin account and sample data:

```bash
npm run seed
```

You should see:

```
✅ MongoDB Connected
✅ Admin account created
✅ Default constraints created
✅ 4 sample teachers created
✅ 5 sample rooms created
✅ 5 sample courses created

🎉 Seed complete! Log in with:
```

---

### STEP 6 — Start the Application

```bash
# From the root folder
npm run dev
```

This starts:

- 🟢 **Backend API** at http://localhost:5000
- 🔵 **Frontend** at http://localhost:5173

---

### STEP 7 — Open the App

| URL                             | Description              |
| ------------------------------- | ------------------------ |
| http://localhost:5173           | App (redirects to login) |
| http://localhost:5173/login     | Admin login              |
| http://localhost:5173/dashboard | Dashboard (after login)  |

Login with:

---

## 🚀 How to Generate Your First Schedule

Follow these steps **in order**:

### 1. Go to Teachers → Add teachers

Each teacher needs: name, initials, email, department, designation

### 2. Go to Courses → Add courses

Each course needs: name, code, credit hours, sessions per week

### 3. Go to Rooms → Add rooms

Each room needs: name, room number, building, capacity

### 4. Go to Batches → Add a batch → Assign courses + teachers

This is the most important step. Each batch needs:

- A name (e.g. "CSE 7th Semester A")
- Student count
- Enrolled courses with which teacher teaches each

### 5. Go to Constraints → Review existing rules

The seeder creates 7 default rules. You can tweak them.

### 6. Go to Schedules → Click "Generate Schedule"

- Give it a name
- Set population size (50 = fast, 200 = better but slower)
- Set generations (100 = fast, 300 = better)
- Click **"Run Algorithm"**

The Genetic Algorithm will run and return the best schedule it found.

### 7. If no hard violations → Click "Publish"

Published schedules are the active timetable.

### 8. Click "View" to see the timetable grid

---

## 🌐 API Reference

### Public

| Method | URL               | Description                |
| ------ | ----------------- | -------------------------- |
| GET    | `/api/health`     | Check if server is running |
| POST   | `/api/auth/login` | Login → returns JWT token  |

### Protected (send `Authorization: Bearer <token>` header)

| Method         | URL                          | Description                       |
| -------------- | ---------------------------- | --------------------------------- |
| GET            | `/api/auth/me`               | Get current admin profile         |
| PUT            | `/api/auth/password`         | Change password                   |
| GET/POST       | `/api/teachers`              | List / Create teachers            |
| GET/PUT/DELETE | `/api/teachers/:id`          | Read / Update / Delete teacher    |
| GET/POST       | `/api/courses`               | List / Create courses             |
| GET/PUT/DELETE | `/api/courses/:id`           | Read / Update / Delete course     |
| GET/POST       | `/api/rooms`                 | List / Create rooms               |
| GET/PUT/DELETE | `/api/rooms/:id`             | Read / Update / Delete room       |
| GET/POST       | `/api/batches`               | List / Create batches             |
| GET/PUT/DELETE | `/api/batches/:id`           | Read / Update / Delete batch      |
| GET/POST       | `/api/constraints`           | List / Create constraints         |
| GET/PUT/DELETE | `/api/constraints/:id`       | Read / Update / Delete constraint |
| GET            | `/api/schedules`             | List all schedules                |
| POST           | `/api/schedules/generate`    | Generate new schedule (runs GA)   |
| GET            | `/api/schedules/active`      | Get currently published schedule  |
| GET            | `/api/schedules/:id`         | Get schedule with all slots       |
| PUT            | `/api/schedules/:id/publish` | Publish a schedule                |
| DELETE         | `/api/schedules/:id`         | Delete a draft/archived schedule  |

---

## 🚀 Deployment

### Part A — Deploy Backend to Render (Free)

1. Push your code to GitHub (backend/ folder)
2. Go to https://render.com → Sign up
3. Click **New → Web Service**
4. Connect your GitHub repo
5. Settings:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
6. Add Environment Variables (same as your .env):
   - `MONGODB_URI` = your Atlas URI
   - `JWT_SECRET` = your secret
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`
   - `FRONTEND_URL` = your Vercel URL (add after deploying frontend)
   - `NODE_ENV` = `production`
7. Click **Deploy**
8. Copy the URL: `https://your-app.onrender.com`

---

### Part B — Deploy Frontend to Vercel (Free)

1. Go to https://vercel.com → Sign up
2. Click **New Project** → Import your GitHub repo
3. Settings:
   - **Root Directory**: `frontend`
   - **Framework**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add Environment Variable:
   - `VITE_API_URL` = `https://your-app.onrender.com`
5. Click **Deploy**
6. Copy the Vercel URL

---

### Part C — Update CORS

Go back to your Render backend → Environment Variables → update:

```
FRONTEND_URL=https://your-vercel-app.vercel.app
```

Then redeploy the backend.

---

## 🧬 How the Genetic Algorithm Works

```
1. INITIALIZE
   Create 50 random timetables (population)
   Each timetable = list of (batch, course, teacher, room, day, time) assignments

2. EVALUATE
   Score each timetable using fitness function:
   - Hard violation (teacher clash): -100 points each
   - Hard violation (room clash): -100 points each
   - Hard violation (batch clash): -100 points each
   - Soft violation (too many classes/day): -15 points
   - Soft violation (schedule gaps): -5 points per gap
   - Bonus for morning classes: +2 points

3. SELECT
   Tournament selection: pick 3 random timetables, keep the best

4. CROSSOVER
   Mix two parent timetables at a random split point → child timetable

5. MUTATE
   With 5% chance per slot: randomly change the day, time, or room

6. REPEAT
   Steps 2-5 for 100 generations
   Keep the top 5 timetables unchanged each generation (elitism)

7. RETURN
   The highest-scoring timetable found
```

---

## 🔧 Environment Variables Explained

| Variable         | What it does                                              |
| ---------------- | --------------------------------------------------------- |
| `PORT`           | Which port the backend runs on (default: 5000)            |
| `NODE_ENV`       | `development` or `production`                             |
| `MONGODB_URI`    | Full MongoDB Atlas connection string                      |
| `JWT_SECRET`     | Secret key used to sign login tokens — keep this private! |
| `JWT_EXPIRE`     | How long a login stays valid (e.g. `7d` = 7 days)         |
| `ADMIN_EMAIL`    | Email address used to log into the admin panel            |
| `ADMIN_PASSWORD` | Password for admin login                                  |
| `ADMIN_NAME`     | Display name for the admin                                |
| `FRONTEND_URL`   | URL of the React app — required for CORS to work          |
| `VITE_API_URL`   | (Frontend only) URL of the backend API                    |

---

Built with React, Tailwind CSS, Node.js, Express, MongoDB Atlas, Socket.IO & 🧬 Genetic Algorithms
