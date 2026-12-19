# OTW (Order Tiket Wae), prototype

Rough sketch of the full app (F1 to F10). It works end to end, but it is deliberately simple.

## What is simplified on purpose

| In the prototype | In the real project |
|---|---|
| Passwords stored as plain text | `password_hash` and `password_verify` |
| Photo checked by file extension | Check content with `finfo`, random file name |
| Very little input validation | Check every input, correct status code |
| No PWA or offline mode | `manifest.json`, `sw.js`, IndexedDB queue |
| No tests | Postman, Jest, Playwright |
| `docker-compose.yml` and `docker/` added | Not in the agreed repo structure |

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@otw.test` | `admin123` |
| Pelanggan | `pelanggan@otw.test` | `pelanggan123` |

Seed data has 5 cities and 6 routes for every day, from today until 6 days ahead. There is one sample booking, `OTWDEMO1`, so the passenger list isn't empty.

## Where each feature lives

| ID | API | Page |
|---|---|---|
| F1 | `api/auth.php` | `LoginPage.jsx`, `RegisterPage.jsx` |
| F2 | `api/locations.php` | `admin/LocationsPage.jsx` |
| F3 | `api/schedules.php` | `admin/SchedulesPage.jsx` |
| F4, F5, F6 | `api/search.php` | `SearchPage.jsx` |
| F7 | `POST /api/v1/bookings` | `BookingPage.jsx` |
| F8 | `GET /api/v1/bookings/{code}` | `TicketPage.jsx` |
| F9 | `GET`, `PATCH /api/v1/bookings` | `HistoryPage.jsx` |
| F10 | `GET /api/v1/bookings?schedule=` | `admin/BookingsPage.jsx` |

How to run it, see `TUTORIAL.md`.
