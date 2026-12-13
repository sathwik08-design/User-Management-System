
## `FRONTEND_SPEC.md` 

```md
# Frontend Development Spec (HTML/CSS/JS)

## 1. Objective
Implement the frontend for the User Management System using plain HTML, CSS, and JavaScript.

The frontend must:
- Allow user registration (including profile photo upload)
- Allow login and store the JWT token
- Display a dynamic dashboard loaded from the backend
- Allow profile viewing and updating
- Never use hardcoded user data

This document defines the frontend behavior and integration contract.

---

## 2. Tech Stack (fixed)
- HTML5
- CSS3
- Vanilla JavaScript (no framework)
- Communication: Fetch API + JSON
- Auth: JWT Bearer token

Do not introduce React/Angular/Vue unless explicitly required.

---

## 3. Project Structure (frontend)
Use this structure:

```text
frontend/
  index.html
  register.html
  login.html
  dashboard.html
  profile.html

  css/
    style.css

  js/
    api.js
    auth.js
    register.js
    login.js
    dashboard.js
    profile.js
4. Backend Base URL
Use a single constant in js/api.js:
JavaScript
const API_BASE_URL = "http://localhost:8000/api";
All requests must go through helper functions in api.js.
5. Pages and Required Behavior
5.1 index.html
Purpose:
Landing page with links/buttons to:
Register
Login
Behavior:
If user is already logged in, optionally redirect to dashboard
5.2 register.html
Purpose:
Registration form
Required fields
email
username
password
full_name
phone
Optional fields
address
date_of_birth (date input)
gender
highest_qualification
university
graduation_year (number)
job_title
company_name
experience_years (number)
profile_photo (file input)
Behavior
On submit:
Build FormData (because of file upload)
Send POST /register
On success:
Show success message
Redirect to login page
On error:
Show backend error message
Notes
Do not send JSON for registration (use multipart/form-data)
5.3 login.html
Purpose:
Login form
Fields
username_or_email
password
Behavior
On submit:
Send POST /login (JSON)
On success:
Store token (see auth strategy below)
Redirect to dashboard
On error:
Show “Invalid credentials”
5.4 dashboard.html
Purpose:
Show authenticated user dashboard
Behavior
On page load:
Get token
If no token → redirect to login
Call GET /dashboard
Render user + profile data on the page
Must display (at minimum)
full_name
email
username
phone
education info
professional info
profile photo (if available)
Rules
No hardcoded data
All data must come from backend
5.5 profile.html
Purpose:
View and edit profile
Behavior
On load:
Call GET /profile
Fill form fields with current values
On save:
Send PUT /profile (JSON)
Show success/error message
Refresh displayed values
6. Authentication Token Strategy (choose one and be consistent)
Recommended for this assignment:
Store JWT in sessionStorage (better than localStorage for short-term)
On every protected request, send:
Header: Authorization: Bearer <token>
auth.js responsibilities
setToken(token)
getToken()
clearToken()
requireAuth() → redirect to login if no token
7. API Helper Module (js/api.js)
Implement these helpers:
apiRegister(formData)
apiLogin(username_or_email, password)
apiGetDashboard()
apiGetProfile()
apiUpdateProfile(profileData)
Rules
All helpers must:
Use fetch
Set correct headers
Parse JSON
Throw meaningful errors using backend detail
8. Error Handling Requirements
Show user-friendly messages for:
validation errors
duplicate email/username
invalid login
unauthorized access (401)
If any protected API returns 401:
clear token
redirect to login
9. UI/UX Requirements
Keep styling professional and simple
Responsive layout (works on laptop screen)
Show loading state (optional but nice)
Show success/error messages near forms
10. CORS Note
Backend must allow frontend origin.
If frontend is opened via VS Code Live Server, origin may be:
http://127.0.0.1:5500
So backend CORS must allow it.
11. Frontend Implementation Phases
Phase A — Setup
Create folder structure
Create style.css
Create api.js and auth.js
DoD:
You can call backend /docs and confirm server is running
Phase B — Register page
Build form
Implement submit handler using FormData
DoD:
Successful registration redirects to login
Errors display correctly
Phase C — Login page
Build form
Implement login and token storage
DoD:
Successful login redirects to dashboard
Invalid login shows error
Phase D — Dashboard page
Load dashboard via token
Render data
DoD:
Dashboard shows real backend data
No token redirects to login
Phase E — Profile page
Load profile into form
Save updates via PUT
DoD:
Updates persist
Reload shows updated values
12. Acceptance Criteria
Frontend is complete only when:
A user can register from UI
A user can login and receive token
Dashboard displays real MySQL data
Profile can be updated and changes persist
Unauthorized users cannot access dashboard/profile pages
plain

---

## Next step (so you can actually start building)
If you want, I can now provide the **complete backend implementation** as copy-paste files for:

- `backend/app/main.py`
- `backend/app/config.py`
- `backend/app/database.py`
- `backend/app/models.py`
- `backend/app/schemas.py`
- `backend/app/security.py`
- `backend/app/dependencies.py`
- `backend/app/routes/auth.py`
- `backend/app/routes/dashboard.py`
- `backend/app/routes/profile.py`
- `backend/requirements.txt`
- `database/schema.sql`
- and a **Postman collection JSON**




