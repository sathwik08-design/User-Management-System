# User Management System

User registration, authentication and dashboard management built with **Python (FastAPI)**, **MySQL** and a **plain HTML/CSS/JavaScript** frontend.

A user can register (with a profile photo), log in to receive a JWT token, view a personal dashboard loaded from the database, and view and update their profile. All data shown on screen comes from MySQL, and nothing is hardcoded.

---

## Table of Contents
1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [How It Works](#how-it-works)
4. [Project Structure](#project-structure)
5. [Getting Started](#getting-started)
6. [API Reference](#api-reference)
7. [Validation Rules](#validation-rules)
8. [Security](#security)
9. [Testing](#testing)
10. [Troubleshooting](#troubleshooting)

---

## Features
- **Registration** with personal, contact, education and professional details plus an optional profile photo (JPG/JPEG/PNG, max 2 MB)
- **Login** with email or username, returning a JWT access token
- **Dashboard**: a protected page that shows the logged-in user's data from MySQL
- **Profile management**: view and update profile fields, with changes saved in MySQL
- **Server-side validation** with clear error messages
- **Duplicate protection**: the same email or username cannot register twice
- **Route protection**: dashboard and profile pages redirect to login when there is no valid token

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.10+, FastAPI |
| Database | MySQL, SQLAlchemy ORM, PyMySQL driver |
| Authentication | JWT (PyJWT), bcrypt password hashing (passlib) |
| Validation | Pydantic |
| Frontend | HTML5, CSS3, vanilla JavaScript (Fetch API) |
| API testing | Postman |

---

## How It Works

```
Browser (HTML/CSS/JS)  --Fetch + JSON/FormData-->  FastAPI  --SQLAlchemy-->  MySQL
        ^                                              |
        |-------------- JSON responses ----------------|
```

### 1. Registration
The registration form sends a `multipart/form-data` request (because of the photo upload). The server validates every field, rejects duplicate emails or usernames, **hashes the password with bcrypt**, and stores the account in the `users` table and the details in the `user_profiles` table (a one-to-one relationship). The photo is saved on disk in `backend/uploads/` under a random filename, and only its path is stored in the database.

### 2. Password hashing
The server never stores the real password. It saves a one-way bcrypt hash, so even if the database is leaked, the original passwords cannot be read. At login, the typed password is hashed and compared with the stored hash.

### 3. Login and JWT
After a successful login the server returns a signed **JWT access token** that contains the user's id (the `sub` claim) and an expiry time (60 minutes by default). The frontend keeps the token in `sessionStorage` and sends it on every protected request:

```
Authorization: Bearer <token>
```

### 4. Protected routes
For `/api/dashboard` and `/api/profile`, the server verifies the token signature and expiry, reads the user id, and loads that user from MySQL. A missing, invalid or expired token returns **401**, and the frontend then clears the token and redirects to the login page. Because the user id comes from the token, each user can only see and change their own data.

### 5. Profile updates
`PUT /api/profile` accepts partial updates: only the fields that are sent are changed. The change is saved in MySQL, and the next read returns the updated values.

---

## Project Structure

```text
user_management_system/
├── backend/
│   ├── app/
│   │   ├── main.py            # App setup, CORS, error handlers, static uploads
│   │   ├── config.py          # Environment variables
│   │   ├── database.py        # SQLAlchemy engine and session
│   │   ├── models.py          # users and user_profiles tables
│   │   ├── schemas.py         # Pydantic models and validation rules
│   │   ├── security.py        # bcrypt hashing and JWT helpers
│   │   ├── dependencies.py    # get_current_user (auth dependency)
│   │   └── routes/
│   │       ├── auth.py        # POST /api/register, POST /api/login
│   │       ├── dashboard.py   # GET /api/dashboard
│   │       └── profile.py     # GET and PUT /api/profile
│   ├── uploads/               # Uploaded profile photos (not committed)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── index.html  register.html  login.html  dashboard.html  profile.html
│   ├── css/style.css
│   └── js/  api.js  auth.js  register.js  login.js  dashboard.js  profile.js  index.js
├── docs/                      # Specifications
├── screenshots/               # Test evidence
├── postman/                   # Postman collection
└── README.md
```

---

## Getting Started

### Prerequisites
- Python 3.10 or newer
- MySQL Server and MySQL Workbench
- Git

### 1. Clone the repository
```bash
git clone https://github.com/sathwik08-design/User-Management-System.git
cd User-Management-System
```

### 2. Create the database
In MySQL Workbench, run:
```sql
CREATE DATABASE IF NOT EXISTS user_management_db;
```
The tables (`users`, `user_profiles`) are created automatically when the backend starts.

### 3. Configure environment variables
Inside `backend/`, copy `.env.example` to `.env` and edit it:
```env
DATABASE_URL=mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/user_management_db
JWT_SECRET=put_a_long_random_string_here
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```
Replace `YOUR_PASSWORD` with your MySQL password. Generate a secret with:
```bash
python -c "import secrets; print(secrets.token_hex(32))"
```
> `.env` is listed in `.gitignore` and must never be committed.

### 4. Install and run the backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```
The API runs at http://127.0.0.1:8000 and the interactive docs are at http://127.0.0.1:8000/docs.

### 5. Run the frontend
Open a **second terminal**:
```bash
cd frontend
python -m http.server 5500
```
Open http://127.0.0.1:5500/index.html. (The VS Code Live Server extension on port 5500 also works.)

Keep both terminals running while you use the app.

---

## API Reference

Base URL: `http://localhost:8000/api`

| Method | Endpoint | Auth | Body | Success | Errors |
|---|---|---|---|---|---|
| POST | `/register` | No | `multipart/form-data` | 201, user object | 400, 409, 500 |
| POST | `/login` | No | JSON `{username_or_email, password}` | 200, `{access_token, token_type}` | 401 |
| GET | `/dashboard` | Bearer | none | 200, user and profile | 401 |
| GET | `/profile` | Bearer | none | 200, profile | 401, 404 |
| PUT | `/profile` | Bearer | JSON (any profile fields) | 200, updated profile | 400, 401 |

**Register fields:** `email`, `username`, `password`, `full_name`, `phone` (required); `address`, `date_of_birth` (YYYY-MM-DD), `gender`, `highest_qualification`, `university`, `graduation_year`, `job_title`, `company_name`, `experience_years`, `profile_photo` (optional).

**Error format.** Validation errors return `400`:
```json
{
  "detail": {
    "message": "Validation failed",
    "errors": [{ "field": "password", "message": "password must be at least 8 characters and contain a digit" }]
  }
}
```
Other errors return `{"detail": "message"}`. Responses never include `password_hash`, and server errors never expose stack traces.

---

## Validation Rules
- **email**: valid email format
- **username**: letters, numbers and underscore only, minimum 3 characters
- **password**: minimum 8 characters, at least 1 digit
- **phone**: digits, spaces, `+`, `-`, `( )` only, 10 to 15 digits
- **graduation_year**: 1950 to 2100 (if provided)
- **experience_years**: 0 to 60 (if provided)
- **profile photo**: `.jpg`, `.jpeg` or `.png`, maximum 2 MB

---

## Security
- Passwords hashed with **bcrypt**, never stored in plain text
- **JWT** authentication with an expiry time; the user id is read from the token's `sub` claim
- Secrets (database URL, JWT secret) come from environment variables, not from code
- All input validated on the server
- Uploaded files get random names and are restricted by type and size
- Generic error messages to the client; details are only logged on the server
- Frontend renders data with `textContent` to prevent XSS

---

## Testing
The backend was tested with Postman, and the full UI flow was tested in the browser.

- [x] Register success
- [x] Register duplicate email
- [x] Register duplicate username
- [x] Register invalid email
- [x] Register weak password
- [x] Register invalid phone
- [x] Login success
- [x] Login wrong password
- [x] Dashboard without token (401)
- [x] Dashboard with token (200)
- [x] Profile GET
- [x] Profile PUT
- [x] Profile GET after update shows the new values

Screenshots of these tests and of the MySQL tables are in the `screenshots/` folder.

<!-- To show screenshots here, add lines like:
![Dashboard](screenshots/dashboard.png)
-->

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `Access denied for user 'root'` | Wrong password in `backend/.env` |
| `Can't connect to MySQL server` | Start the MySQL service and check the port (3306) |
| `uvicorn.exe` blocked by Windows | Run `python -m uvicorn app.main:app --reload` |
| `No module named 'app'` | Run the command from inside the `backend` folder |
| Browser shows "Failed to fetch" or a CORS error | Make sure the backend is running on port 8000, and open the frontend through `http://127.0.0.1:5500`, not by double-clicking the files |
| Registration fails in Postman | Use Body, then form-data (not raw JSON) |
| 401 on dashboard or profile | The token expired (60 minutes); log in again |
| Photo does not display | Check the backend serves `/uploads` and the file exists in `backend/uploads/` |
| bcrypt version error | `python -m pip install bcrypt==4.0.1` |

---

## Author
Sathwik, [GitHub](https://github.com/sathwik08-design)
