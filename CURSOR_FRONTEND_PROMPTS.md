# Frontend Cursor Prompts (Phases A to F)

How to use:
1. The backend must be running: in a terminal inside `backend/` with the venv active, run `python -m uvicorn app.main:app --reload`. Leave it running.
2. Open the project root (`user_management_system`) in Cursor. Put `FRONTEND_SPEC.md` in `docs/`.
3. Open a NEW Cursor chat in **Agent** mode. Paste the "Load context" prompt first, then ONE phase at a time.
4. Do each Verify step before moving on. Cursor must not start servers or kill processes.

If a phase breaks something, paste the full error plus: "Fix this. Do not change the API contract or other pages."

---

## How to serve the frontend
The browser must load the pages from a local server (not by double-clicking the files).
Open a SECOND terminal (the backend keeps running in the first), then:

    cd frontend
    python -m http.server 5500

Open http://127.0.0.1:5500/index.html
(Or use the VS Code "Live Server" extension if you have it; it also uses port 5500.)

---

## Load context (paste first, in a new chat)

```text
Read @FRONTEND_SPEC.md carefully. It is the contract for the frontend. Do not write any code yet.
Reply with a one-paragraph summary and wait. We will build one phase at a time (A to F).

Important rules for the whole project:
- Plain HTML, CSS and vanilla JavaScript only. No frameworks, no npm, no build tools.
- Do not start servers, kill processes, or edit anything inside backend/. I run the backend (port 8000) and the frontend (port 5500) myself.
- Never hardcode user data. Everything shown must come from the backend.
- Render user data with textContent (never innerHTML) to avoid XSS.
```

---

## Backend facts Cursor must respect (already included in the prompts below)

- Base URL: http://localhost:8000/api
- Register: POST /register, multipart/form-data (FormData, do NOT set Content-Type manually)
- Login: POST /login, JSON {username_or_email, password} -> {access_token, token_type}
- Dashboard: GET /dashboard -> {id, email, username, created_at, profile:{...}}
- Profile: GET /profile -> flat profile object; PUT /profile (JSON, partial update allowed)
- Errors: 400 -> detail = {message, errors:[{field,message}]}; 409/401/500 -> detail is a plain string
- Photo: profile_photo_path looks like "uploads/abc.png" and is served at http://localhost:8000/uploads/abc.png (NOT under /api)

---

## Phase A - Setup (structure, CSS, api.js, auth.js)

```text
Phase A: setup only. Do not build the page logic yet.

1) Create this structure inside frontend/:
index.html, register.html, login.html, dashboard.html, profile.html
css/style.css
js/api.js, js/auth.js, js/register.js, js/login.js, js/dashboard.js, js/profile.js
(pages can be minimal skeletons for now, each linking css/style.css)

2) css/style.css: a clean, professional, responsive style. Centered card layout for forms, readable fonts, consistent buttons and inputs, .message styles for .success and .error, a simple navbar, a two-column grid for the dashboard cards that collapses to one column on small screens. Works well on a laptop screen.

3) js/auth.js (uses sessionStorage, key "access_token"):
- setToken(token), getToken(), clearToken()
- isLoggedIn()
- requireAuth(): if no token, redirect to login.html
- logout(): clearToken() then redirect to login.html

4) js/api.js:
- const API_ORIGIN = "http://localhost:8000";
- const API_BASE_URL = API_ORIGIN + "/api";
- A private helper request(path, options) that calls fetch, parses JSON (handle empty bodies), and on a non-OK response throws an Error whose message is built from the backend "detail":
    * if detail is a string, use it
    * if detail is an object with errors[], join them as "field: message" lines
    * otherwise "Something went wrong"
  If the response status is 401 on a protected request, call clearToken() and redirect to login.html.
- Export-style helper functions: apiRegister(formData) (POST /register, body is the FormData, do NOT set Content-Type), apiLogin(username_or_email, password) (POST /login, JSON), apiGetDashboard(), apiGetProfile(), apiUpdateProfile(profileData) (PUT /profile, JSON). Protected ones send header Authorization: Bearer <token>.
- photoUrl(path): returns API_ORIGIN + "/" + path, or null if path is empty.
- Load order in HTML: auth.js, then api.js, then the page script.

Do not add any page behavior yet.
```

Verify: the files exist; open http://127.0.0.1:5500/index.html and the page loads with no console errors (F12 -> Console).

---

## Phase B - Register page

```text
Phase B: build register.html and js/register.js only.

Form (multipart): required fields email (type email), username, password (type password), full_name, phone. Optional: address (textarea), date_of_birth (type date), gender (select: empty, Male, Female, Other), highest_qualification, university, graduation_year (type number, min 1950, max 2100), job_title, company_name, experience_years (type number, min 0, max 60), profile_photo (file input, accept=".jpg,.jpeg,.png").
Group the fields under headings: Account, Personal, Contact, Education, Professional, Photo.

register.js:
- On submit, preventDefault, build a FormData from the form but append OPTIONAL fields only when they are non-empty (required fields always).
- Client-side checks before sending: photo extension must be jpg/jpeg/png and size at most 2 MB; show an error message if not.
- Call apiRegister(formData). Disable the submit button while waiting and show "Registering...".
- Success: show a green success message, wait about 1.5 seconds, redirect to login.html.
- Error: show the error message from the backend (it may contain several lines) in a red message box above the form. Re-enable the button.
- Link to login.html at the bottom.
```

Verify: register a NEW user from the page (with and without a photo) -> success message, then redirect to login. Registering the same email again shows the duplicate message. A weak password shows the backend validation message. Check the new row in MySQL Workbench.

---

## Phase C - Login page

```text
Phase C: build login.html and js/login.js only.

Fields: username_or_email, password. Submit button "Login". Link to register.html.

login.js:
- If already logged in (isLoggedIn()), redirect to dashboard.html.
- On submit: preventDefault, call apiLogin(...). On success: setToken(data.access_token) then redirect to dashboard.html.
- On error: show a red message. For a 401 show exactly "Invalid credentials".
- Disable the button while waiting.
```

Verify: correct login -> goes to dashboard.html (it will be empty for now). Wrong password -> "Invalid credentials". In the browser, F12 -> Application -> Session Storage shows `access_token`.

---

## Phase D - Dashboard page

```text
Phase D: build dashboard.html and js/dashboard.js only.

- On load call requireAuth(), then apiGetDashboard(). Show a "Loading..." state meanwhile.
- If the call fails with 401 the api helper already redirects. For other errors show a red message.
- Navbar: links to Dashboard and Profile, plus a Logout button that calls logout().
- Render, using textContent only: a header with the profile photo (an <img> using photoUrl(profile.profile_photo_path); if none, show a simple placeholder circle with the user's initials), full_name, username, email.
- Cards: Personal (date_of_birth, gender), Contact (phone, address), Education (highest_qualification, university, graduation_year), Professional (job_title, company_name, experience_years), Account (member since: created_at formatted as a readable date).
- Show "Not provided" for empty values.
- No hardcoded data anywhere.
```

Verify: login -> the dashboard shows YOUR real data and photo. Open dashboard.html in a new private window without logging in -> redirected to login. Register a second user and log in as them -> the dashboard shows the second user's data.

---

## Phase E - Profile page

```text
Phase E: build profile.html and js/profile.js only.

- On load: requireAuth(), then apiGetProfile() and fill a form with the current values: full_name, phone, address (textarea), date_of_birth (date), gender (select), highest_qualification, university, graduation_year (number), job_title, company_name, experience_years (number). Also show the current photo read-only (photo upload is not part of the update).
- On submit: preventDefault, build a JSON object and call apiUpdateProfile(). Rules for the JSON:
    * full_name and phone: always send the trimmed string (they are required; if either is empty show an error and do not send).
    * Optional text fields (address, gender, highest_qualification, university, job_title, company_name) and date_of_birth: send null when empty.
    * graduation_year and experience_years: send an integer, or null when empty.
- On success: show a green "Profile updated" message, then re-fill the form and any displayed values from the response so the page shows the saved data.
- On error: show the backend message in red (validation errors may contain several lines).
- Same navbar as the dashboard (Dashboard, Profile, Logout). Disable the button while saving.
```

Verify: change the name and address, save -> success message. Reload the page -> the new values are still there. Go to the dashboard -> it shows the new values. In MySQL: `SELECT * FROM user_profiles;` shows the update. Enter experience_years 99 -> a clear error message appears.

---

## Phase F - Landing page, route protection and final review

```text
Phase F: build index.html and do a final review of the whole frontend. Do not change the API contract or edit backend/.

1) index.html: a landing page with the app name, a short description, and buttons to Register and Login. If isLoggedIn(), show a "Go to Dashboard" button (and optionally redirect to dashboard.html).
2) Make sure dashboard.html and profile.html call requireAuth() at the very start so no data is requested without a token.
3) Make sure every protected request sends Authorization: Bearer <token> and that any 401 clears the token and redirects to login.html.
4) Make sure no user data is hardcoded, no innerHTML is used with backend data, and each page loads scripts in the order auth.js, api.js, page script.
5) Check the layout on a narrow window (about 400px) and fix anything that overflows.
6) Remove unused code. Then list what you checked and changed.
```

Verify with the acceptance list:
- [ ] Register from the UI
- [ ] Login and token stored in sessionStorage
- [ ] Dashboard shows real MySQL data
- [ ] Profile update persists after reload
- [ ] dashboard.html and profile.html redirect to login when not logged in
- [ ] Logout clears the token and returns to login

---

## Evidence to capture (put in screenshots/)
Register page and success, login page and error, dashboard with data, profile before and after update, the redirect to login when not logged in, and the MySQL rows after registration and after update.

## Common problems
- **"Failed to fetch" or a CORS error in the console:** the backend is not running on port 8000, or the page was opened by double-clicking (file://). Serve it with `python -m http.server 5500`.
- **Registration shows an error about missing fields:** Content-Type was set manually. Remove it. fetch must set it for FormData.
- **Photo doesn't show:** the image URL must be http://localhost:8000/uploads/<file>, not /api/uploads.
- **Dashboard redirects to login immediately:** no token in sessionStorage (token expires after 60 minutes). Log in again.
- **`uvicorn.exe` blocked on Windows:** run `python -m uvicorn app.main:app --reload`.
