# 🚀 GoalForge – Enterprise Goal Management & Performance Tracking Platform

A modern full-stack SaaS platform that helps organizations streamline employee goal setting, approvals, and quarterly performance tracking through a secure, role-based system.

---

## 📌 Overview

GoalForge is designed to simplify performance management by enabling employees to create goals, managers to review and approve them, and administrators to monitor organizational performance through analytics dashboards.

The platform provides secure authentication, scalable backend architecture, and containerized deployment using Docker.

---

## ✨ Features

- 👤 Role-Based Access Control (Employee, Manager, Admin)
- 🔐 JWT Authentication & Authorization
- 🎯 Employee Goal Creation and Tracking
- ✅ Manager Goal Approval Workflow
- 📊 KPI & Performance Analytics Dashboard
- 🗄️ PostgreSQL Database with Prisma ORM
- ⚡ Redis Integration for Session & Token Management
- 🐳 Dockerized Application
- 📱 Responsive User Interface
- 🔒 Secure REST APIs

---

## 🛠 Tech Stack

### Frontend
- Next.js
- TypeScript
- Tailwind CSS
- Vite

### Backend
- Node.js
- Express.js
- Prisma ORM
- PostgreSQL
- JWT Authentication
- Redis

### DevOps
- Docker
- Docker Compose
- Git & GitHub

---

## 🏗️ System Architecture

```text
                    Frontend (Next.js)

                           │
                           ▼

                   Express.js REST APIs

                           │
            ┌──────────────┴──────────────┐
            ▼                             ▼

      JWT Authentication            Redis Sessions

            │
            ▼

     Prisma ORM

            │
            ▼

     PostgreSQL Database
```

---

## 👥 User Roles

### Employee
- Login securely
- Create goals
- Track goal progress
- View performance reviews

### Manager
- Review employee goals
- Approve or reject goals
- Monitor team performance

### Admin
- Manage users
- View organization-wide analytics
- Monitor KPIs
- Manage platform access

---

## 📂 Project Structure

```
GoalForge
│
├── backend
│   ├── prisma
│   ├── src
│   ├── package.json
│   └── Dockerfile
│
├── frontend
│   ├── src
│   ├── public
│   ├── package.json
│   └── vite.config.ts
│
├── docker-compose.yml
└── README.md
```

---

## ⚙️ Installation

### Clone Repository

```bash
git clone https://github.com/Aradhya014/GoalForge-Enterprise-Goal-Management-Performance-Tracking-Platform.git
```

### Go to Project

```bash
cd GoalForge-Enterprise-Goal-Management-Performance-Tracking-Platform
```

### Backend

```bash
cd backend
npm install
```

### Frontend

```bash
cd ../frontend
npm install
```

---

## ▶️ Run the Project

### Backend

```bash
npm run dev
```

### Frontend

```bash
npm run dev
```

---

## 🐳 Run Using Docker

```bash
docker-compose up --build
```

---

## 📊 Database

- PostgreSQL
- Prisma ORM

Generate Prisma Client

```bash
npx prisma generate
```

Run Migrations

```bash
npx prisma migrate dev
```

---

## 🔐 Authentication

GoalForge uses JWT (JSON Web Tokens) for secure authentication.

Workflow:

```
User Login
      │
      ▼
Verify Credentials
      │
      ▼
Generate JWT
      │
      ▼
Store Session in Redis
      │
      ▼
Access Protected APIs
```

---

## 📈 Future Enhancements

- Email Notifications
- Goal Reminder System
- Real-Time Performance Updates
- AI-Based Performance Insights
- Calendar Integration
- Export Reports to PDF
- Multi-Organization Support

---

## 📸 Screenshots

Add screenshots here after deployment.

Example:

```
screenshots/
    login.png
    dashboard.png
    goals.png
    analytics.png
```

---

## 👨‍💻 Author

**Aradhya Rastogi**

- GitHub: https://github.com/Aradhya014
- LinkedIn: https://www.linkedin.com/in/aaradhyarastogii/

---

## ⭐ If you found this project useful, consider giving it a star!
