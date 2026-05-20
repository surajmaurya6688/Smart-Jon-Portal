# ⚡ Smart Job Portal System

A full-stack, production-ready job portal with AI-powered features, built with **React + Spring Boot + PostgreSQL**.

---

## 🚀 Features

### For Job Seekers
- 🔐 Register / Login with JWT authentication
- 🤖 AI Resume Scoring (auto-scored on upload)
- 🔍 Search & filter jobs (type, location, experience, category, remote)
- 📋 Apply with cover letter + resume upload
- 📊 Track application status in real-time
- 🔖 Save jobs for later
- 🎯 AI-powered job recommendations based on skills
- 📅 Interview scheduling notifications

### For Employers
- 🏢 Post, edit, delete job listings
- 👥 View all applicants per job with AI match scores
- 🔄 Update application statuses
- 📅 Schedule interviews with meeting links
- 📈 Dashboard with applicant analytics

### Admin
- 👥 Manage all users (enable/disable)
- 💼 Manage all job postings
- 📊 Platform-wide statistics

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, React Router v6, Axios |
| **Backend** | Spring Boot 3.2, Spring Security |
| **Auth** | JWT (Access + Refresh Tokens) |
| **Database** | PostgreSQL |
| **Email** | Spring Mail (SMTP) |
| **Build** | Maven |

---

## 📁 Project Structure

```
smart-job-portal/
├── backend/                          # Spring Boot application
│   ├── src/main/java/com/jobportal/
│   │   ├── controller/               # REST API endpoints
│   │   │   ├── AuthController.java
│   │   │   ├── JobController.java
│   │   │   ├── ApplicationController.java
│   │   │   └── UserController.java
│   │   ├── service/                  # Business logic
│   │   │   ├── AuthService.java
│   │   │   ├── JobService.java
│   │   │   ├── ApplicationService.java
│   │   │   ├── UserService.java
│   │   │   └── EmailService.java
│   │   ├── model/                    # JPA Entities
│   │   │   ├── User.java
│   │   │   ├── Job.java
│   │   │   ├── JobApplication.java
│   │   │   └── Notification.java
│   │   ├── repository/               # Spring Data JPA
│   │   ├── dto/                      # Request/Response DTOs
│   │   ├── security/                 # JWT + Spring Security
│   │   └── config/                   # Security, CORS, Error handling
│   └── pom.xml
│
└── frontend/                         # React application
    └── src/
        ├── pages/
        │   ├── HomePage.js           # Landing page with search
        │   ├── LoginPage.js
        │   ├── RegisterPage.js
        │   ├── JobsListPage.js       # Job search with filters
        │   ├── JobDetailPage.js      # Job detail + apply
        │   ├── DashboardPage.js      # Job seeker dashboard
        │   ├── EmployerDashboard.js  # Employer dashboard
        │   ├── PostJobPage.js        # Create/edit jobs
        │   ├── ProfilePage.js        # Profile + resume upload
        │   ├── AdminDashboard.js     # Admin panel
        │   └── MyApplicationsPage.js
        ├── components/
        │   ├── common/Navbar.js
        │   └── jobs/JobCard.js
        ├── context/AuthContext.js    # Global auth state
        └── services/api.js           # Axios API client
```

---

## ⚙️ Setup & Run

### Prerequisites
- **Java 17+**
- **Node.js 18+**
- **PostgreSQL 14+**
- **Maven 3.8+**

---

### 1️⃣ Database Setup

```sql
-- Connect to PostgreSQL and create database
CREATE DATABASE jobportal;
CREATE USER postgres WITH PASSWORD 'postgres';
GRANT ALL PRIVILEGES ON DATABASE jobportal TO postgres;
```

---

### 2️⃣ Backend Setup

```bash
cd backend

# Edit database credentials if needed
nano src/main/resources/application.properties

# Run the application (tables auto-created on first run)
mvn spring-boot:run
```

Backend runs at: `http://localhost:8080/api`

**Environment variables (optional):**
```bash
export DB_URL=jdbc:postgresql://localhost:5432/jobportal
export DB_USERNAME=postgres
export DB_PASSWORD=postgres
export JWT_SECRET=your-256-bit-secret
export MAIL_USERNAME=your@gmail.com
export MAIL_PASSWORD=your-app-password
```

---

### 3️⃣ Frontend Setup

```bash
cd frontend

npm install

# Start development server
npm start
```

Frontend runs at: `http://localhost:3000`

---

### 4️⃣ Create Admin User

After starting the app, register normally via the UI, then update the role in PostgreSQL:

```sql
UPDATE users SET role = 'ROLE_ADMIN' WHERE email = 'admin@example.com';
```

---

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login + get JWT |
| POST | `/api/auth/refresh` | Refresh access token |

### Jobs
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/jobs?keyword=&location=&jobType=&page=0` | Public |
| GET | `/api/jobs/{id}` | Public |
| POST | `/api/jobs` | Employer |
| PUT | `/api/jobs/{id}` | Employer |
| DELETE | `/api/jobs/{id}` | Employer/Admin |
| GET | `/api/jobs/my-jobs` | Employer |
| POST | `/api/jobs/{id}/save` | User |
| GET | `/api/jobs/saved` | User |
| GET | `/api/jobs/recommended` | User |

### Applications
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/applications/jobs/{jobId}/apply` | User |
| GET | `/api/applications/my-applications` | User |
| GET | `/api/applications/jobs/{jobId}` | Employer |
| PATCH | `/api/applications/{id}/status` | Employer |
| POST | `/api/applications/{id}/schedule-interview` | Employer |
| PATCH | `/api/applications/{id}/withdraw` | User |

### Users
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/users/me` | Authenticated |
| PUT | `/api/users/me` | Authenticated |
| POST | `/api/users/me/resume` | Authenticated |
| GET | `/api/users` | Admin |
| PATCH | `/api/users/{id}/toggle-status` | Admin |

---

## 🤖 AI Features

### Resume Scoring
- Analyzes file format (PDF preferred: +10 pts)
- File size heuristic for content density
- Filename pattern matching
- Base score: 60, max: 100

### Job Matching (AI Match Score)
- Compares user skills vs job required skills
- Skill overlap percentage calculation
- Displayed to employers: helps prioritize candidates
- Shown to job seekers: transparency on fit

### Job Recommendations
- Skill-based SQL matching query
- Returns top 10 jobs matching user's skill set
- Available on dashboard

---

## 📧 Email Notifications

Configure SMTP in `application.properties`:

```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

Emails sent for:
- Application submission confirmation
- Status update notifications
- Interview scheduling

---

## 🐳 Docker (Optional)

```yaml
# docker-compose.yml
version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: jobportal
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    ports:
      - "8080:8080"
    depends_on:
      - postgres
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/jobportal

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend
```

```bash
docker-compose up --build
```

---

## 📸 Screenshots

| Page | Description |
|------|-------------|
| Home | Hero section with search, categories, featured jobs |
| Jobs List | Filters sidebar + paginated job grid |
| Job Detail | Full details with one-click apply modal |
| Dashboard | Stats, recent applications, AI recommendations |
| Employer | Job management + applicant review panel |
| Admin | User management, job oversight, platform stats |

---

## 🧑‍💻 Resume Section for Your CV

```
Smart Job Portal System | Full-Stack Developer
Tech: React 18, Spring Boot 3, Spring Security, JWT, PostgreSQL

• Built a complete job portal with role-based access control (Job Seeker, Employer, Admin)
• Implemented JWT authentication with auto-refresh tokens and Spring Security
• Developed AI resume scoring and skill-based job recommendation engine
• Created real-time application tracking with email notifications via Spring Mail
• Designed responsive React frontend with custom design system (CSS variables, animations)
• REST API with 20+ endpoints, pagination, filtering, and multipart file upload
```

---

## 📄 License

MIT License - Free to use for personal and commercial projects.
