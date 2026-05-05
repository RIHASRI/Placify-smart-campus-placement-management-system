# 🎓 Placify — Campus Placement Management System

> Full-stack MERN app for managing college campus recruitment with Student, Recruiter, and Admin roles.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free) OR local MongoDB
- Git

---

## 📁 Project Structure

```
placify/
├── backend/          ← Node.js + Express + MongoDB
│   ├── controllers/  ← Business logic
│   ├── middleware/   ← Auth, file upload
│   ├── models/       ← Mongoose schemas
│   ├── routes/       ← API routes
│   ├── uploads/      ← Uploaded files (auto-created)
│   └── server.js     ← Entry point
└── frontend/         ← React + Vite + Tailwind
    └── src/
        ├── pages/    ← Auth, Student, Recruiter, Admin pages
        ├── components/
        ├── context/  ← AuthContext
        └── utils/    ← Axios API instance
```

---

## ⚙️ Setup Instructions

### Step 1: Backend

```bash
cd placify/backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev       # starts on http://localhost:5000
```

#### .env values to set:
```
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.mongodb.net/placify?retryWrites=true&w=majority
JWT_SECRET=any_long_random_string_here
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

### Step 2: Seed Admin Account
After backend starts, run once:
```bash
curl -X POST http://localhost:5000/api/auth/seed-admin
```
This creates: **admin@placify.com** / **admin123**

### Step 3: Frontend

```bash
cd placify/frontend
npm install
cp .env.example .env    # VITE_API_URL=/api (uses Vite proxy)
npm run dev             # starts on http://localhost:5173
```

---

## 🧪 Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@placify.com | admin123 |
| Student | Register at /register/student | your choice |
| Recruiter | Register at /register/recruiter | your choice |

> **Note:** Students and Recruiters must be approved by Admin before accessing full features.

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register/student | Register student |
| POST | /api/auth/register/recruiter | Register recruiter |
| POST | /api/auth/login | Login (role: student/recruiter/admin) |
| GET | /api/auth/me | Get current user |
| POST | /api/auth/seed-admin | Create default admin |

### Student (JWT required, role: student)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/students/profile | Get profile |
| PUT | /api/students/profile | Update profile |
| POST | /api/students/resume | Upload resume PDF |
| GET | /api/students/jobs | Get eligible jobs (auto-filtered) |
| POST | /api/students/jobs/:id/apply | Apply for a job |
| GET | /api/students/applications | Get my applications |
| PUT | /api/students/applications/:id/withdraw | Withdraw application |

### Recruiter (JWT required, role: recruiter)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/recruiters/profile | Get company profile |
| PUT | /api/recruiters/profile | Update profile |
| POST | /api/recruiters/logo | Upload company logo |
| POST | /api/recruiters/jobs | Post a job |
| GET | /api/recruiters/jobs | Get my jobs |
| PUT | /api/recruiters/jobs/:id | Update job |
| GET | /api/recruiters/jobs/:id/applicants | View applicants |
| GET | /api/recruiters/jobs/:id/eligible | View eligible students |
| PUT | /api/recruiters/applications/:id/status | Update application status |
| GET | /api/recruiters/applications | All applications |

### Admin (JWT required, role: admin)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/pending/students | Pending student approvals |
| PUT | /api/admin/approve/student/:id | Approve student |
| GET | /api/admin/pending/recruiters | Pending company approvals |
| PUT | /api/admin/approve/recruiter/:id | Approve company |
| GET | /api/admin/pending/jobs | Pending job approvals |
| PUT | /api/admin/approve/job/:id | Approve job |
| GET | /api/admin/students | All students (filterable) |
| GET | /api/admin/recruiters | All recruiters |
| GET | /api/admin/jobs | All jobs |
| GET | /api/admin/analytics | Analytics data |
| POST | /api/admin/preparation | Create prep guide |
| PUT | /api/admin/preparation/:id | Update prep guide |
| DELETE | /api/admin/preparation/:id | Delete prep guide |

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/jobs | List all active jobs |
| GET | /api/jobs/:id | Job details |
| GET | /api/preparation | List all prep guides |
| GET | /api/preparation/:id | Prep guide detail |

---

## 🌐 MongoDB Collections

| Collection | Description |
|------------|-------------|
| students | Student profiles + auth |
| recruiters | Recruiter/company profiles + auth |
| admins | Admin accounts |
| jobs | Job postings with eligibility |
| applications | Applications with status history |
| preparationguides | Company-wise prep content |

---

## 🚀 Deployment

### Frontend → Vercel

```bash
cd placify/frontend
npm run build

# In Vercel dashboard:
# - Import GitHub repo
# - Framework: Vite
# - Root directory: frontend
# - Build command: npm run build
# - Output directory: dist
# - Env: VITE_API_URL=https://your-backend.onrender.com/api
```

### Backend → Render

```bash
# In Render dashboard:
# - New Web Service → connect GitHub repo
# - Root directory: backend
# - Build command: npm install
# - Start command: node server.js
# - Add env variables from .env.example
```

---

## ✨ Features Summary

### Student Module
- Register/Login with JWT auth
- Full profile: CGPA, skills, projects, certifications, links
- Resume upload (PDF, Multer)
- Auto-filtered eligible jobs (CGPA, dept, year, %)
- One-click apply with eligibility gate
- Track application status: Applied → Shortlisted → Interview → Selected/Rejected
- Withdraw application

### Recruiter Module
- Company profile with logo upload
- Post jobs with rich eligibility criteria
- View all applicants per job
- Update status with notes and interview date/link
- View eligible students list

### Admin Module
- Approve/reject students, companies, jobs
- View all data with filters
- Analytics dashboard (charts: bar, pie, line)
- Dept-wise placement stats
- Company-wise hire counts
- Create/edit/delete preparation guides

### Preparation Guides (Public)
- Company overview, interview rounds, Q&A
- Resources (video/article/book/practice)
- Pro tips
