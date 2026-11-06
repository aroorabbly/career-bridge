# 🚀 Smart Job Portal for Students

A production-ready full-stack web application connecting students with companies for jobs and internships, powered by AI skill matching.

## 🏗️ Architecture

```
SmartJobPortal/
├── frontend/          → React + Vite + Tailwind CSS
├── backend/           → Node.js + Express.js + MySQL
├── ai-service/        → Python + Flask + scikit-learn
├── database/          → SQL schema & seed data
├── docker-compose.yml → Docker orchestration
└── docs/              → API & deployment documentation
```

## ✨ Features
.
### 👨‍🎓 Student Portal
- Register/Login with JWT authentication
- Create profile & upload resume (PDF)
- Manage skills (add/remove/auto-extract from resume)
- Browse jobs with search, filters & pagination
- Apply for jobs with one click
- Track application status in real-time
- Save/bookmark jobs
- AI-powered skill gap analysis & match scores
- Personalized learning recommendations

### 🏢 Company Portal
- Company registration & profile management
- Post, edit & manage job listings
- View & filter applicants per job
- Shortlist/reject/select candidates
- Schedule interviews with meeting links
- Email notifications to candidates

### 🛡️ Admin Panel
- Platform-wide analytics dashboard
- Recharts visualizations (bar, pie, line, area charts)
- View all students, companies, jobs, applications
- Student leaderboard
- Export analytics to CSV

### 🤖 AI Features
- Jaccard similarity-based skill matching
- Cosine similarity secondary scoring
- Resume PDF parsing & skill extraction
- Personalized learning recommendations
- Batch job matching

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS v4, React Router v6, Axios, React Hook Form, Recharts, Lucide Icons |
| Backend | Node.js, Express.js, JWT, bcrypt, Multer, Helmet, CORS, Rate Limiting |
| Database | MySQL 8 |
| AI Service | Python 3, Flask, scikit-learn, PyPDF2 |
| DevOps | Docker, Docker Compose, Vercel, Render |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- MySQL 8+ (or Docker)

### Option 1: Docker (Recommended)
```bash
docker-compose up --build
```
Access:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- AI Service: http://localhost:5001

### Option 2: Manual Setup

#### 1. Database
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

#### 2. Backend
```bash
cd backend
cp .env.example .env  # Edit with your DB credentials
npm install
npm run dev
```

#### 3. AI Service
```bash
cd ai-service
pip install -r requirements.txt
python app.py
```

#### 4. Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🔐 Default Credentials (Seed Data)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@smartjobportal.com | admin123 |
| Student | aarav@student.com | student123 |
| Company | hr@techcorp.com | company123 |

## 📡 API Endpoints

See [docs/API.md](docs/API.md) for full API documentation.

## 🚢 Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for deployment instructions.

## 📄 License

MIT License
