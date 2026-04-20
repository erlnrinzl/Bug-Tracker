# BugTracker — Full-Stack Bug Reporting System

A production-ready bug tracking platform built with **Angular 13**, **Tailwind CSS**, and **.NET 5**.

---

## 🏗️ Architecture Overview

```
bugtracker/
├── backend/          .NET 5 Web API
│   ├── Controllers/  Auth, Bugs, Users
│   ├── Models/       Domain entities
│   ├── DTOs/         Request/response shapes
│   ├── Services/     Business logic
│   └── Data/         EF Core DbContext + seed data
│
└── frontend/         Angular 13 SPA
    └── src/app/
        ├── core/     Models, services, guards, interceptors
        ├── shared/   Layout component, shared module
        └── features/
            ├── auth/       Login & Register
            ├── dashboard/  Stats & overview
            ├── bugs/       List, detail, create/edit forms
            └── admin/      User management
```

---

## 👥 Roles & Capabilities

| Role               | Key Capabilities |
|--------------------|------------------|
| **Reporter**       | Submit bugs with steps/screenshots/logs, track status, add comments |
| **Triage Engineer**| Validate, set severity/priority, mark duplicates/invalid, assign bugs |
| **Developer**      | Start work, implement fix, link commits, update status |
| **QA Engineer**    | Verify fix, run regression, reopen or approve/close |
| **Project Manager**| Prioritize backlog, track metrics, manage urgency |
| **Admin**          | Manage users/roles, full access to all actions |

---

## 🚀 Quick Start

### Prerequisites
- [.NET 5 SDK](https://dotnet.microsoft.com/download/dotnet/5.0)
- [Node.js 16+](https://nodejs.org)
- [Angular CLI 13](https://angular.io/cli)

---

### Backend Setup

```bash
cd backend

# Restore packages
dotnet restore

# Run the API (uses in-memory SQLite — no DB setup needed)
dotnet run
# API available at: http://localhost:5000
# Swagger UI at:    http://localhost:5000/swagger
```

The in-memory database is pre-seeded with 6 demo users (see credentials below).

**To use a real SQL Server database**, update `appsettings.json`:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER;Database=BugTrackerDB;Trusted_Connection=True;"
  }
}
```
Then in `Startup.cs`, replace `UseInMemoryDatabase` with `UseSqlServer` and run migrations:
```bash
dotnet ef migrations add InitialCreate
dotnet ef database update
```

---

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm start
# App available at: http://localhost:4200
```

---

## 🔑 Demo Accounts

| Role               | Email                        | Password      |
|--------------------|------------------------------|---------------|
| Admin              | admin@bugtracker.com         | Admin@123     |
| Triage Engineer    | triage@bugtracker.com        | Triage@123    |
| Developer          | dev@bugtracker.com           | Dev@123       |
| QA Engineer        | qa@bugtracker.com            | QA@123        |
| Reporter           | reporter@bugtracker.com      | Reporter@123  |
| Project Manager    | pm@bugtracker.com            | PM@123        |

> 💡 Demo credentials are available as one-click fill buttons on the login screen.

---

## 📡 API Endpoints

### Auth
| Method | Endpoint           | Description         | Auth |
|--------|--------------------|---------------------|------|
| POST   | `/api/auth/login`  | Login               | No   |
| POST   | `/api/auth/register` | Register          | No   |
| GET    | `/api/auth/me`     | Current user info   | JWT  |

### Bugs
| Method | Endpoint                        | Description                 | Auth |
|--------|---------------------------------|-----------------------------|------|
| GET    | `/api/bugs`                     | List bugs (filtered/paged)  | JWT  |
| GET    | `/api/bugs/{id}`                | Bug details + comments/history | JWT |
| POST   | `/api/bugs`                     | Create bug                  | JWT  |
| PUT    | `/api/bugs/{id}`                | Update bug (status, assign, etc.) | JWT |
| DELETE | `/api/bugs/{id}`                | Delete bug                  | JWT  |
| POST   | `/api/bugs/{id}/comments`       | Add comment                 | JWT  |
| POST   | `/api/bugs/{id}/attachments`    | Upload file                 | JWT  |
| GET    | `/api/bugs/dashboard`           | Stats & metrics             | JWT  |
| GET    | `/api/bugs/assignable-users`    | Assignable team members     | JWT  |

### Users (Admin only)
| Method | Endpoint          | Description       | Auth       |
|--------|-------------------|-------------------|------------|
| GET    | `/api/users`      | List all users    | Admin/PM   |
| GET    | `/api/users/{id}` | Get user          | JWT        |
| PUT    | `/api/users/{id}` | Update role/status | Admin     |
| DELETE | `/api/users/{id}` | Deactivate user   | Admin      |

---

## 🎯 Bug Lifecycle / Workflow

```
[Reporter submits]
       │
       ▼
     NEW ──────────────────────────► INVALID
       │   (Triage)                  DUPLICATE
       ▼
   TRIAGED
       │
       ▼ (Developer picks up)
  IN PROGRESS ◄─── REOPENED
       │                 ▲
       ▼                 │ (QA fails)
    FIXED                │
       │                 │
       ▼ (QA verifies)───┘
    CLOSED ✓
```

---

## 🧩 Key Features

### For All Users
- JWT-based authentication with role-based access
- Filter bugs by status, severity, priority, assignee, tags
- Full-text search across bug titles and descriptions
- Pagination and sorting
- File attachments (screenshots, logs)

### For Reporters
- Rich bug submission form (title, description, steps, expected/actual, environment)
- Track status of submitted bugs
- Add follow-up comments

### For Triage Engineers
- One-click triage actions (Validate, Invalid, Duplicate)
- Set severity (Critical → Trivial) and priority (Urgent → Low)
- Assign to developers or teams

### For Developers
- Start work / mark in-progress
- Link git commits or PR URLs to tickets
- Ask for more info via comments
- Mark as Fixed when done

### For QA Engineers
- Internal-only comment notes
- Approve fix → Close, or Reopen with comments

### For Project Managers & Admins
- Dashboard with KPIs: open, in-progress, resolved, critical count, avg resolution time
- Status and severity breakdown charts
- Full user management with role assignment
- Role permissions reference table

---

## 🛡️ Security

- Passwords hashed with BCrypt
- JWT tokens (7-day expiry, HS256)
- Role-based authorization on all sensitive endpoints
- CORS configured for Angular dev server

---

## 🔧 Technology Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | Angular 13, Tailwind CSS 3, RxJS 7  |
| Backend   | .NET 5 Web API, EF Core 5           |
| Database  | In-Memory (dev) / SQL Server (prod) |
| Auth      | JWT Bearer tokens, BCrypt           |
| API Docs  | Swagger / OpenAPI 3                 |

---

## 📁 Adding Real-Time Notifications (Optional)

SignalR is already included in the backend dependencies. To enable:

1. Add a `NotificationHub` in `/Hubs/NotificationHub.cs`
2. Register it in `Startup.cs`: `app.UseEndpoints(e => e.MapHub<NotificationHub>("/hubs/notifications"))`
3. Install `@microsoft/signalr` in the Angular project and create a `NotificationService`

---

## 🌐 Production Deployment

### Backend
```bash
dotnet publish -c Release -o ./publish
# Deploy ./publish to IIS, Azure App Service, or Docker
```

### Frontend
```bash
ng build --configuration production
# Deploy ./dist/bugtracker to Nginx, Azure Static Web Apps, etc.
```

Update `src/environments/environment.prod.ts` with your production API URL before building.
