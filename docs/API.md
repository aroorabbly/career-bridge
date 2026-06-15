# Smart Job Portal — API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

---

## Auth Endpoints

### POST /auth/register
Register a new student or company.

**Body (Student):**
```json
{
  "email": "student@example.com",
  "password": "password123",
  "role": "student",
  "full_name": "John Doe",
  "phone": "9876543210",
  "branch": "Computer Science",
  "graduation_year": 2026
}
```

**Body (Company):**
```json
{
  "email": "hr@company.com",
  "password": "password123",
  "role": "company",
  "company_name": "TechCorp",
  "industry": "Technology",
  "website": "https://techcorp.com"
}
```

**Response:** `201 Created`
```json
{
  "message": "Student registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": 1, "email": "student@example.com", "role": "student", "full_name": "John Doe" }
}
```

### POST /auth/login
```json
{
  "email": "student@example.com",
  "password": "password123",
  "role": "student"
}
```

---

## Student Endpoints (Role: student)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /students/profile | Get student profile |
| PUT | /students/profile | Update profile |
| POST | /students/resume | Upload resume (multipart/form-data) |
| GET | /students/skills | Get student skills |
| POST | /students/skills | Add a skill |
| POST | /students/skills/bulk | Add multiple skills |
| DELETE | /students/skills/:skillId | Remove a skill |
| GET | /students/saved-jobs | Get saved jobs |
| POST | /students/saved-jobs | Save a job |
| DELETE | /students/saved-jobs/:jobId | Unsave a job |

---

## Job Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /jobs | Public | List jobs (search, filter, pagination) |
| GET | /jobs/:id | Public | Get job details |
| POST | /jobs | Company | Create a job |
| PUT | /jobs/:id | Company | Update a job |
| DELETE | /jobs/:id | Company | Delete a job |
| GET | /jobs/company/my-jobs | Company | Get company's jobs |

**Query Parameters for GET /jobs:**
- `search` — Search in title, description, company name
- `job_type` — Filter by type (Full-Time, Part-Time, Internship, Contract)
- `location` — Filter by location
- `page` — Page number (default: 1)
- `limit` — Items per page (default: 12)
- `sort` — newest, oldest, salary

---

## Application Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /applications | Student | Apply for a job |
| GET | /applications/my-applications | Student | Get student's applications |
| GET | /applications/job/:jobId | Company | Get job applicants |
| PUT | /applications/:id/status | Company | Update application status |
| GET | /applications/company/all | Company | Get all company applications |

---

## Company Endpoints (Role: company)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /companies/profile | Get company profile |
| PUT | /companies/profile | Update profile |
| GET | /companies/dashboard | Get dashboard stats |

---

## Interview Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /interviews | Company | Schedule interview |
| GET | /interviews/company | Company | Get company interviews |
| GET | /interviews/student | Student | Get student interviews |

---

## Admin Endpoints (Role: admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /admin/dashboard | Platform stats & analytics |
| GET | /admin/students | All students (search, pagination) |
| GET | /admin/companies | All companies (search, pagination) |
| GET | /admin/jobs | All jobs (pagination) |
| GET | /admin/applications | All applications (pagination) |
| GET | /admin/leaderboard | Student leaderboard |

---

## AI Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /ai/match | Auth | Skill matching |
| GET | /ai/match/job/:jobId | Auth | Match score for a specific job |
| POST | /ai/parse-resume | Auth | Parse resume PDF |

### POST /ai/match
```json
{
  "student_skills": ["Java", "SQL", "HTML"],
  "job_skills": ["Java", "SQL", "Spring Boot", "Git"]
}
```
**Response:**
```json
{
  "matchScore": 50,
  "missingSkills": ["Spring Boot", "Git"],
  "matchedSkills": ["Java", "SQL"],
  "recommendations": [
    { "skill": "Spring Boot", "message": "Learn Spring Boot", "resource": "Spring.io Guides", "priority": "high" }
  ]
}
```
