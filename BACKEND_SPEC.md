1) BACKEND_SPEC.md (copy everything below)
md
# Backend Development Spec (FastAPI + MySQL + JWT)

## 1. Objective
Implement the backend for the assignment:

**Project:** User Registration, Authentication and Dashboard Management Using Python and MySQL

The backend must support:
- User registration (with profile photo upload)
- Login authentication (JWT token-based)
- Dashboard data retrieval (from MySQL, based on authenticated user)
- Profile view and update (persist changes in MySQL)
- Proper validation, security, and database integrity

This document is the implementation contract for the backend.

---

## 2. Tech Stack (fixed)
- Language: Python 3.10+
- Framework: FastAPI
- Database: MySQL
- ORM: SQLAlchemy
- MySQL driver: PyMySQL
- Auth: JWT (Bearer token)
- Password hashing: bcrypt (via passlib)
- Validation: Pydantic
- API testing: Postman

Do not change the stack unless the instructor explicitly requires it.

---

## 3. Functional Requirements
The backend must implement the following modules:

### 3.1 Registration
- Accept user registration data:
  - Personal information
  - Contact information
  - Educational background
  - Professional details
  - Account credentials
  - Profile photo (optional or required based on your final decision; recommended optional)
- Validate all inputs
- Reject duplicate email/username
- Hash password before storing
- Store all valid data in MySQL
- Store uploaded photo on disk and save its path in DB

### 3.2 Login
- Authenticate using email/username + password
- On success, return a JWT access token
- On failure, return 401

### 3.3 Dashboard
- Protected endpoint
- Returns the authenticated user’s data from MySQL
- Must not return hardcoded/static data

### 3.4 Profile Management
- Protected endpoints
- User can view profile
- User can update profile fields
- Updates must persist in MySQL and be reflected on retrieval

---

## 4. Non-Functional Requirements
- Secure token-based authentication (JWT)
- Never store plain-text passwords
- Validate all inputs (server-side)
- Use environment variables for secrets (DB URL, JWT secret)
- Return consistent JSON responses
- Return correct HTTP status codes
- Handle DB errors safely (no stack traces to client)

---

## 5. Project Structure (backend)
Use this structure:

```text
backend/
  app/
    main.py
    config.py
    database.py
    models.py
    schemas.py
    security.py
    dependencies.py
    routes/
      auth.py
      dashboard.py
      profile.py
  uploads/
  requirements.txt
  .env.example
  .env
6. Environment Variables
Create .env from .env.example.
.env.example
env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/user_management_db
JWT_SECRET=change_this_to_a_long_random_string
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
Rules:
Never commit .env
Never hardcode secrets in code
7. Database Design
Database name: user_management_db
7.1 Table: users
Stores authentication/account data.
Columns:
id INT PK AUTO_INCREMENT
email VARCHAR(255) UNIQUE NOT NULL
username VARCHAR(100) UNIQUE NOT NULL
password_hash VARCHAR(255) NOT NULL
created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
7.2 Table: user_profiles
Stores user profile details (1-to-1 with users).
Columns:
id INT PK AUTO_INCREMENT
user_id INT UNIQUE NOT NULL (FK -> users.id)
full_name VARCHAR(255) NOT NULL
date_of_birth DATE NULL
gender VARCHAR(50) NULL
phone VARCHAR(50) NOT NULL
address TEXT NULL
highest_qualification VARCHAR(255) NULL
university VARCHAR(255) NULL
graduation_year INT NULL
job_title VARCHAR(255) NULL
company_name VARCHAR(255) NULL
experience_years INT NULL
profile_photo_path VARCHAR(500) NULL
updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
Relationships
users 1 --- 1 user_profiles
8. API Contract (must follow exactly)
Base URL: http://localhost:8000
API prefix: /api
8.1 POST /api/register
Content-Type: multipart/form-data
Form fields
email (string, required)
username (string, required)
password (string, required)
full_name (string, required)
phone (string, required)
Optional:
address (string)
date_of_birth (string YYYY-MM-DD)
gender (string)
highest_qualification (string)
university (string)
graduation_year (int)
job_title (string)
company_name (string)
experience_years (int)
profile_photo (file: jpg/jpeg/png)
Success
201 Created
JSON: user object (must NOT include password_hash)
Errors
400 validation failed
409 duplicate email/username
500 server/db error
8.2 POST /api/login
Content-Type: application/json
JSON body
JSON
{
  "username_or_email": "test@example.com",
  "password": "password123"
}
Success
200 OK
JSON
{
  "access_token": "JWT_TOKEN",
  "token_type": "bearer"
}
Errors
401 invalid credentials
8.3 GET /api/dashboard
Authorization: Bearer <token>
Success
200 OK
JSON: current user + profile data
Errors
401 missing/invalid token
8.4 GET /api/profile
Authorization: Bearer <token>
Success
200 OK
JSON: profile data
Errors
401 missing/invalid token
404 profile not found
8.5 PUT /api/profile
Authorization: Bearer <token>
Content-Type: application/json
JSON body (example)
JSON
{
  "full_name": "Updated Name",
  "phone": "9876543210",
  "address": "New Address",
  "date_of_birth": "2000-01-01",
  "gender": "Female",
  "highest_qualification": "B.Tech",
  "university": "ABC University",
  "graduation_year": 2024,
  "job_title": "Developer",
  "company_name": "XYZ",
  "experience_years": 1
}
Success
200 OK
JSON: updated profile
Errors
400 validation failed
401 unauthorized
9. Validation Rules (minimum)
Implement these server-side:
email must be valid email format
username: letters/numbers/underscore only, min 3 chars
password: min 8 chars and at least 1 digit
phone: digits, spaces, +, -, parentheses only
graduation_year: 1950–2100 (if provided)
experience_years: 0–60 (if provided)
profile photo: only .jpg/.jpeg/.png
10. Security Requirements
Hash passwords using bcrypt
JWT token must contain user id (sub claim)
Protected routes must extract user id from token and load user from DB
Never return password_hash in any response
Use CORS middleware (needed for frontend later)
11. Implementation Phases (do in this order)
Phase 0 — Setup
Create folder structure
Create requirements.txt
Create .env.example and .env
Create MySQL DB: user_management_db
Definition of Done (DoD):
You can start FastAPI server
Swagger UI opens at /docs
Phase 1 — Database layer
Implement:
config.py
database.py
models.py
DoD:
Server starts without errors
Tables users and user_profiles exist in MySQL
Phase 2 — Schemas
Implement:
schemas.py
DoD:
Schemas match API contract
Swagger shows correct request/response models
Phase 3 — Security utilities
Implement:
security.py
DoD:
Can hash and verify passwords
Can create/decode JWT
Phase 4 — Auth dependency
Implement:
dependencies.py
DoD:
Missing token returns 401
Invalid token returns 401
Valid token returns current user
Phase 5 — Registration route
Implement:
routes/auth.py → POST /api/register
DoD:
Successful registration returns 201
Duplicate email/username returns 409
Invalid input returns 400/422
DB rows created in users and user_profiles
Phase 6 — Login route
Implement:
routes/auth.py → POST /api/login
DoD:
Correct credentials return token
Wrong credentials return 401
Phase 7 — Dashboard route
Implement:
routes/dashboard.py → GET /api/dashboard
DoD:
No token returns 401
Valid token returns current user’s DB data
Phase 8 — Profile routes
Implement:
routes/profile.py → GET /api/profile
routes/profile.py → PUT /api/profile
DoD:
GET returns current profile
PUT updates DB
GET after PUT shows updated values
Phase 9 — CORS + final wiring
Implement:
CORS middleware in main.py
DoD:
Frontend (later) can call APIs without CORS errors
12. Postman Testing Checklist (must pass)
[ ] Register success
[ ] Register duplicate email
[ ] Register duplicate username
[ ] Register invalid email
[ ] Register weak password
[ ] Register invalid phone
[ ] Login success
[ ] Login wrong password
[ ] Dashboard without token (401)
[ ] Dashboard with token (200)
[ ] Profile GET
[ ] Profile PUT
[ ] Profile GET after update (updated values)
13. Evidence to Capture
Postman screenshots for each scenario
MySQL Workbench screenshots:
SHOW TABLES;
SELECT * FROM users;
SELECT * FROM user_profiles;
before/after update queries
14. Common Errors and Fixes
MySQL connection error
Check .env DATABASE_URL
Ensure MySQL service is running
Ensure DB exists
Postman register fails
Use Body → form-data
Ensure profile_photo is set as File (if uploading)
401 on protected routes
Ensure Authorization type is Bearer Token
Ensure token is not expired
15. Final Acceptance Criteria
Backend is complete only when:
Registration stores real records in MySQL
Login returns JWT for valid credentials
Dashboard returns data only for the authenticated user
Profile updates persist in MySQL
All Postman tests pass