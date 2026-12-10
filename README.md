# RESOLVEIQ-INTELLIGENT-ENTERPRISE-IT-HELPDESK-PLATFORM

ResolveIQ is a web-based IT Helpdesk Platform that simplifies support ticket management. Employees can raise tickets, engineers can manage and resolve issues, and administrators can monitor activities. Built using Java, Spring Boot, React.js, and MySQL, it provides centralized and efficient IT support management.

## ResolveIQ

ResolveIQ is a full-stack IT helpdesk application. The React client uses a Spring Boot REST API for authentication, employee management, ticket workflows, and role-based dashboards.

## What is implemented

- Employee, engineer, and administrator accounts with BCrypt password hashing and stateless JWT authentication.
- Role-protected employee and ticket APIs, including ticket creation, filtering, assignment, status changes, and resolution comments.
- Database-backed dashboards for all three roles.
- Responsive React pages for login, dashboards, ticket creation and tracking, ticket management, and employee administration.
- Demo users and sample tickets are seeded only when the database has no employees.

## Requirements

- JDK 21 or newer
- Node.js and npm
- MySQL 8

## Start the backend

In PowerShell:

```powershell
Set-Location .\resolveiq-backend
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run
```

The backend connects to a local MySQL database by default. Set the database password in `DB_PASSWORD` before starting it; the password is read from the environment and is not stored in the project.

### Use MySQL for persistent data

The MySQL configuration uses `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, and `DB_PASSWORD`; it can create `resolveiq_db` if the configured MySQL account has permission. Set these values in the PowerShell window where you start the backend:

```powershell
$env:DB_HOST = "localhost"
$env:DB_PORT = "3306"
$env:DB_NAME = "resolveiq_db"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "<your MySQL password>"
$env:JWT_SECRET = "<a private random value of at least 32 characters>"
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=mysql"
```

Alternatively, create the database yourself in MySQL Workbench:

```sql
CREATE DATABASE resolveiq_db;
```

The MySQL profile uses Hibernate `ddl-auto=update`; it does not drop existing tables. Back up important data before schema changes. The database server and credentials are local prerequisites and must be configured on your machine.

## Start the frontend

Open a second PowerShell terminal:

```powershell
Set-Location .\resolveiq-frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The frontend API base URL can be set in `resolveiq-frontend/.env` using the key shown in `.env.example`; the default is `http://localhost:8080/api`.

## Demo sign-in

On a fresh database, the startup initializer creates these development-only accounts:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@resolveiq.com` | `Admin@123` |
| Engineer | `engineer@resolveiq.com` | `Engineer@123` |
| Employee | `employee@resolveiq.com` | `Employee@123` |

These are public demo credentials, not production credentials. Seed users are added only when the employee table is empty. The admin can create additional accounts from the Employee Directory.

## Verify

Run backend tests, including the authenticated ticket workflow:

```powershell
Set-Location .\resolveiq-backend
.\mvnw.cmd test
```

Build the frontend:

```powershell
Set-Location .\resolveiq-frontend
npm run build
```

The API is rooted at `/api`; the health/welcome endpoint is `GET /api/home`.
