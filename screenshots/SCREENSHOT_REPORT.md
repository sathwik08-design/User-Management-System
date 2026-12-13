# Screenshot report

Original files were left in `screenshots/`. The files below are copies. Identical ` - Copy` files were confirmed by hash and were not given their own test slot.

## 1. Test cases

| Test case | File used |
| --- | --- |
| Register success (Postman) | `screenshots/backend-postman/01_register_success.png` |
| Register duplicate email | MISSING |
| Register duplicate username | `screenshots/backend-postman/03_register_duplicate_username.png` |
| Register invalid email | `screenshots/backend-postman/04_register_invalid_email.png` |
| Register weak password | `screenshots/backend-postman/05_register_weak_password.png` |
| Register invalid phone | `screenshots/backend-postman/06_register_invalid_phone.png` |
| Login success (Postman) | `screenshots/backend-postman/07_login_success.png` |
| Login wrong password (Postman) | `screenshots/backend-postman/08_login_wrong_password.png` |
| Dashboard with no token, 401 | `screenshots/backend-postman/09_dashboard_no_token_401.png` |
| Dashboard with token, 200 | MISSING |
| Profile GET | `screenshots/backend-postman/11_profile_get.png` |
| Profile PUT | `screenshots/backend-postman/12_profile_put.png` |
| Profile GET after update | `screenshots/backend-postman/13_profile_get_after_update.png` |
| SHOW TABLES | MISSING |
| Users table | `screenshots/database-mysql/02_users_table.png` |
| User profiles table | `screenshots/database-mysql/03_user_profiles_table.png` |
| Profile before update (MySQL) | `screenshots/database-mysql/04_profile_before_update.png` |
| Profile after update (MySQL) | `screenshots/database-mysql/05_profile_after_update.png` |
| Register page | MISSING |
| Register success (frontend) | MISSING |
| Login page | `screenshots/frontend/03_login_page.png` |
| Login error | `screenshots/frontend/04_login_error.png` |
| Dashboard | `screenshots/frontend/05_dashboard.png` |
| Profile before update (frontend) | `screenshots/frontend/06_profile_before_update.png` |
| Profile after update (frontend) | `screenshots/frontend/07_profile_after_update.png` |
| Redirect to login when not logged in | MISSING |

## 2. Unsorted images

These copies are in `screenshots/_unsorted/`. They were not given a test slot because the shot is a duplicate, a crop, a combined error, or a case that does not match one slot.

| File | Why it was not slotted |
| --- | --- |
| `screenshot_2026_12_12_211523_copy.png` | Identical copy of register success |
| `screenshot_2026_12_12_211640.png` | Same register success, wider Postman window |
| `screenshot_2026_12_12_211640_copy.png` | Identical copy of the wider register success |
| `screenshot_2026_12_12_211715.png` | 409 says email and username both already exist |
| `screenshot_2026_12_12_211715_copy.png` | Identical copy of that combined 409 |
| `screenshot_2026_12_12_211728.png` | Same combined 409, wider Postman window |
| `screenshot_2026_12_12_211728_copy.png` | Identical copy of the wider combined 409 |
| `screenshot_2026_12_12_211932_copy.png` | Identical copy of duplicate username |
| `screenshot_2026_12_12_212021_copy.png` | Identical copy of invalid email |
| `screenshot_2026_12_12_212126_copy.png` | Identical copy of weak password |
| `screenshot_2026_12_12_212644.png` | Users rows, but not the chosen users-table shot |
| `screenshot_2026_12_12_212644_copy.png` | Identical copy of that users shot |
| `screenshot_2026_12_12_212709.png` | Workbench view; result grid is only part of `user_profiles` |
| `screenshot_2026_12_12_214018.png` | Another login 200. Not the chosen login-success shot |
| `screenshot_2026_12_12_214350.png` | Login 401 for an unknown email, not a shown wrong password for a known user |
| `screenshot_2026_12_12_223025.png` | Dashboard 401 says invalid token, not missing token |
| `screenshot_2026_12_12_223421.png` | Another login 200. Not the chosen login-success shot |
| `screenshot_2026_12_12_223907.png` | Another users-table view |
| `screenshot_2026_12_12_223929.png` | Another early `user_profiles` view |
| `screenshot_2026_12_12_224813.png` | `user_profiles` result is cropped to mostly empty cells |
| `screenshot_2026_12_12_225001.png` | Profile GET response is mixed with an update body in the request pane |
| `screenshot_2026_12_12_225636.png` | Profile PUT validation for experience years, not a named slot |
| `screenshot_2026_12_12_225656.png` | Profile PUT validation for phone, not the register-phone slot |
| `screenshot_2026_12_12_225725.png` | Profile PUT validation for graduation year, not a named slot |
| `screenshot_2026_12_12_225812.png` | Profile GET 401, not the dashboard 401 slot |
| `screenshot_2026_12_13_121040.png` | Right-hand columns of `user_profiles`, not a full table |
| `screenshot_2026_12_13_121759.png` | Empty dashboard shell plus DevTools storage, not the filled dashboard |
| `screenshot_2026_12_13_123236.png` | Crop of the dashboard cards |
| `screenshot_2026_12_13_123834.png` | Crop of the lower profile form |
| `screenshot_2026_12_13_124418.png` | Later `user_profiles` result, not a single before or after shot |
| `screenshot_2026_12_13_124640.png` | Profile page showing an experience-years error |
| `screenshot_2026_12_13_124656.png` | Crop of the profile form with experience years 99 |
| `screenshot_2026_12_13_124821.png` | Profile page showing phone and experience-years errors |

## 3. Needs review before pushing to GitHub

No `.env` file and no database password appear in these shots. Do not commit the files below until the secrets are removed or the files are left out. The same content is still in the original files in `screenshots/`.

**Full JWT `access_token` in the response or in session storage**

- `screenshots/backend-postman/07_login_success.png`
- `screenshots/_unsorted/screenshot_2026_12_12_214018.png`
- `screenshots/_unsorted/screenshot_2026_12_12_223421.png`
- `screenshots/_unsorted/screenshot_2026_12_13_121759.png` (token value is visible in session storage)

**Plaintext password in a request body**

- `screenshots/backend-postman/01_register_success.png`
- `screenshots/backend-postman/03_register_duplicate_username.png`
- `screenshots/backend-postman/04_register_invalid_email.png`
- `screenshots/backend-postman/05_register_weak_password.png`
- `screenshots/backend-postman/06_register_invalid_phone.png`
- `screenshots/backend-postman/07_login_success.png`
- `screenshots/backend-postman/08_login_wrong_password.png`
- `screenshots/backend-postman/09_dashboard_no_token_401.png`
- `screenshots/_unsorted/screenshot_2026_12_12_211523_copy.png`
- `screenshots/_unsorted/screenshot_2026_12_12_211640.png`
- `screenshots/_unsorted/screenshot_2026_12_12_211640_copy.png`
- `screenshots/_unsorted/screenshot_2026_12_12_211715.png`
- `screenshots/_unsorted/screenshot_2026_12_12_211715_copy.png`
- `screenshots/_unsorted/screenshot_2026_12_12_211728.png`
- `screenshots/_unsorted/screenshot_2026_12_12_211728_copy.png`
- `screenshots/_unsorted/screenshot_2026_12_12_211932_copy.png`
- `screenshots/_unsorted/screenshot_2026_12_12_212021_copy.png`
- `screenshots/_unsorted/screenshot_2026_12_12_212126_copy.png`
- `screenshots/_unsorted/screenshot_2026_12_12_214018.png`
- `screenshots/_unsorted/screenshot_2026_12_12_214350.png`
- `screenshots/_unsorted/screenshot_2026_12_12_223421.png`

**Password hashes in the `users` table**

- `screenshots/database-mysql/02_users_table.png`
- `screenshots/_unsorted/screenshot_2026_12_12_212644.png`
- `screenshots/_unsorted/screenshot_2026_12_12_212644_copy.png`
- `screenshots/_unsorted/screenshot_2026_12_12_223907.png`
