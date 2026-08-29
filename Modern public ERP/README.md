# Modern Public School ERP & Digital Ecosystem
**Company**: EduSphere 360  
**Product**: Complete Enterprise SaaS School ERP + Public Portal  
**Target Institutions**: CBSE / ICSE Private Schools in India & International K-12

---

## 🌟 Ecosystem Overview

Modern Public School ERP by **EduSphere 360** is a full-featured digital ecosystem designed for enterprise-grade school management. It seamlessly connects a modern public marketing & admission web portal with a role-based SaaS ERP platform.

### Core Portals:
1. **Public Marketing & Admission Ecosystem**:
   - Modern Responsive Homepage with CBSE Accreditations, Leadership Message, Infrastructure Highlights, and Interactive AI Chatbot.
   - Digital Admission Application Form with instant document upload simulation and parent reference tracking.
   - Academics, CBSE Curriculum, Facilities, Faculty Directory, Contact & Location Map, and Digital Notice Board.
2. **Enterprise SaaS ERP Command Center**:
   - 13 Role-based access control (RBAC) matrix.
   - Comprehensive modules for Student Management, Attendance & QR Scanning, Fee Collection & Tax Receipts, Exams & CBSE Report Cards, Timetable Scheduling, HR & Payroll, Transport Telematics, Library Desk, Hostel & Mess Boarding, Visitor Gate Passes, AI Analytics, and Security Audit Logs.

---

## 🔑 Demo Access Credentials (13 Roles)

Password for **all demo accounts**: `password123`

| Role | Name | Email |
| :--- | :--- | :--- |
| **Super Admin** | Dr. Rajesh Sharma | `superadmin@edusphere360.com` |
| **School Owner** | Vikramaditya Singhania | `owner@edusphere360.com` |
| **Principal** | Dr. Sunita Deshmukh | `principal@modernpublic.edu.in` |
| **Vice Principal** | Prof. Ramesh Anand | `vp@modernpublic.edu.in` |
| **Teacher** | Anita Roy | `teacher@modernpublic.edu.in` |
| **Student** | Aarav Gupta | `student@modernpublic.edu.in` |
| **Parent** | Alok Gupta | `parent@modernpublic.edu.in` |
| **Accountant** | Sanjay Verma | `accountant@modernpublic.edu.in` |
| **Receptionist** | Meenakshi Kapoor | `reception@modernpublic.edu.in` |
| **Librarian** | Hardeep Singh | `librarian@modernpublic.edu.in` |
| **Transport Mgr** | Gurpreet Gill | `transport@modernpublic.edu.in` |
| **HR Manager** | Pooja Bhatia | `hr@modernpublic.edu.in` |
| **Hostel Manager** | Capt. R. S. Rathore | `hostel@modernpublic.edu.in` |

*Note: The login page includes a 1-Click Role Switcher for instant testing.*

---

## 🛠️ Technology Stack

- **Frontend & Backend**: Next.js 14+ (App Router, TypeScript)
- **Styling**: Tailwind CSS, Vanilla CSS directives, Lucide React icons, Framer Motion
- **Database & ORM**: Prisma ORM with SQLite (dev) / PostgreSQL (production)
- **Authentication**: JWT Cookies, Bcrypt hashing, Role-Based Access Control
- **DevOps**: Docker, Docker Compose, Production Build pipeline

---

## 🚀 Quick Setup & Installation

### Option 1: Local Development (Zero-Config SQLite)

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Push Database Schema & Seed Data**:
   ```bash
   npx prisma db push
   npx prisma db seed
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

---

### Option 2: Production Containerized Setup (Docker Compose + PostgreSQL)

```bash
docker-compose up --build -d
```

Access application on port `3000`.

---

## 📜 API Documentation Endpoints

- `POST /api/auth/login` - Authenticate user & issue JWT token.
- `GET /api/auth/me` - Fetch authenticated session state.
- `GET /api/students` - Query student directory with roll & class filters.
- `GET /api/fees` - Query fee structures & recent transactions.
- `POST /api/fees` - Process fee payment and issue receipt.
- `POST /api/ai` - Process AI admission assistant queries, insights & circular drafts.

---

## 🔒 Security Features

- Role-based route authorization.
- Bcrypt password hashing.
- Audit logging for administrative actions.
- CSRF and XSS protection headers.

---

© 2026 EduSphere 360. All rights reserved.
