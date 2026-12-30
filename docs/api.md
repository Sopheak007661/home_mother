# Truck Transport Invoice System — REST API Documentation

Base URL (local): `http://localhost:8000`
Authentication: **Laravel Sanctum SPA** (HttpOnly session cookies + CSRF token). Do **not** store tokens in `localStorage`.

---

## 1. Authentication & CSRF Flow

1. Fetch a CSRF cookie from the backend before any state-changing request:
   ```http
   GET /sanctum/csrf-cookie
   Credentials: include
   ```
2. Send the `TRANSPORT-XSRF-TOKEN` cookie value in the `X-XSRF-TOKEN` header on `POST`, `PUT`, `PATCH`, and `DELETE` requests, and always send `credentials: 'include'` (`withCredentials: true` in Axios). The app uses an app-specific CSRF cookie name so it does not collide with `XSRF-TOKEN` cookies from other apps sharing `.spstech.space`.
3. Login has **no public registration** and is rate-limited to **5 attempts per minute per email + IP**. Wrong email, wrong password, and disabled accounts all return the same generic message:
   ```json
   { "message": "Invalid email or password." }
   ```
4. Login regenerates the session ID; logout invalidates the session and regenerates the CSRF token.

### Endpoints

| Method | Path | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/sanctum/csrf-cookie` | Public | Issues `TRANSPORT-XSRF-TOKEN` cookie for SPA CSRF protection |
| `POST` | `/api/auth/login` | Public (`throttle:login`) | Session cookie login (`email`, `password`) |
| `POST` | `/api/auth/logout` | Auth | Logs out and invalidates session |
| `GET` | `/api/auth/me` | Auth | Returns current authenticated user |

---

## 2. Roles & Permissions

Enforced server-side via Laravel Policies and `EnsureUserIsActive` middleware:

- **`admin`**: Full access to dashboard, invoices (CRUD + mark items paid/unpaid), provinces, QR codes (list/view/upload/delete), exchange rate setting, and viewer user management (create, disable/enable, reset password).
- **`viewer`**: Read-only access to dashboard, invoices, provinces, QR codes (including streaming private images), and exchange rate. Cannot create, edit, delete, upload, or manage users.
- **Disabled users** (`is_active = false`): Blocked from logging in and immediately logged out with `403` on protected routes.

---

## 3. API Endpoints

All routes below require `auth:sanctum`, `active`, and `throttle:api` (60 requests/min per user/IP). All monetary values are returned as exact **decimal strings** (no floating-point numbers).

### Dashboard

- **`GET /api/dashboard`** *(admin, viewer)*
  Returns exact USD totals across non-deleted invoices:
  ```json
  {
    "data": {
      "total_usd": "2380.0000",
      "paid_usd": "1530.0000",
      "unpaid_usd": "850.0000",
      "invoice_count": 8,
      "item_count": 11,
      "by_month": [
        { "month": "2026-10", "total_usd": "630.0000", "paid_usd": "630.0000", "unpaid_usd": "0.0000", "item_count": 3 }
      ],
      "by_destination": [
        { "province_id": 14, "name_km": "បាត់ដំបង", "name_en": "Battambang", "total_usd": "400.0000", "paid_usd": "220.0000", "unpaid_usd": "180.0000", "item_count": 2 }
      ]
    }
  }
  ```

### Invoices

- **`GET /api/invoices`** *(admin, viewer)*
  Query params:
  - `search` — matches `customer_name` or any item's `truck_plate`
  - `from_date` — `YYYY-MM-DD`
  - `to_date` — `YYYY-MM-DD` (`>= from_date`)
  - `currency` — `USD` or `KHR`
  - `per_page` — integer `1..100` (default `15`)

- **`POST /api/invoices`** *(admin only)*
  Creates invoice + all items inside a single database transaction.
  Server generates `invoice_no` (`INV-YYYY-0001`, locked sequence per year), sets `exchange_rate` from `settings`, sets `created_by`, and computes each item's `fee_usd`.
  Sending `invoice_no`, `exchange_rate`, `created_by`, `role`, or `items.*.fee_usd` returns `422`.
  ```json
  {
    "invoice_date": "2026-12-29",
    "customer_name": "ដេប៉ូ សុខ ចាន់",
    "currency": "KHR",
    "items": [
      {
        "truck_plate": "3E-2468",
        "origin_province_id": 1,
        "destination_province_id": 24,
        "goods_type": "ឥដ្ឋ",
        "fee": "480000",
        "is_paid": false
      }
    ]
  }
  ```

- **`GET /api/invoices/suggestions`** *(admin only)* — Lightweight autocomplete lists (`customers`, `plates`, `goods`, up to 15 distinct recent values each) so the invoice form never needs to load full invoice pages.
- **`GET /api/invoices/{invoice}`** *(admin, viewer)* — Returns invoice, creator, items, provinces, and exact totals.
- **`PUT /api/invoices/{invoice}`** *(admin only)* — Updates header + replaces items in one transaction. Keeps original `invoice_no`, locked `exchange_rate`, and `created_by`.
- **`DELETE /api/invoices/{invoice}`** *(admin only)* — Soft-deletes invoice.
- **`PATCH /api/invoices/{invoice}/items/{item}/payment`** *(admin only)* — Marks an item paid or unpaid (`{ "is_paid": true }`).

### Provinces

- **`GET /api/provinces`** *(admin, viewer)* — Lists all 25 provinces (`id`, `name_km`, `name_en`).

### QR Codes

- **`GET /api/qr-codes`** *(admin, viewer)* — Lists QR metadata with authenticated `image_url` (`/api/qr-codes/{id}/image`). Private disk paths are never exposed.
- **`POST /api/qr-codes`** *(admin only, `throttle:uploads` 20/min)* — `multipart/form-data`: `name`, `truck_plate`, `image` (JPG, PNG, or WEBP; max 2 MB). Image is decoded and re-encoded to PNG via GD with a random UUID filename and stored on the **private** `local` disk (`storage/app/private/qr-codes`).
- **`GET /api/qr-codes/{qrCode}/image`** *(admin, viewer)* — Streams the private PNG image with `X-Content-Type-Options: nosniff` and `Cache-Control: private, no-store`.
- **`DELETE /api/qr-codes/{qrCode}`** *(admin only)* — Deletes record and removes the private file.

### Users (Viewer Management)

- **`GET /api/users`** *(admin only)* — Lists all users (never exposes passwords).
- **`POST /api/users`** *(admin only)* — Creates a **viewer** account (`name`, `email`, `password` min 10 chars). Sending `role` returns `422`.
- **`PATCH /api/users/{user}/status`** *(admin only)* — Enables or disables a viewer account (`{ "is_active": false }`). Cannot disable an admin or self. Active DB sessions are terminated when disabled.
- **`PUT /api/users/{user}/password`** *(admin only)* — Resets a viewer's password (`password`, `password_confirmation`, min 10 chars). Terminates active DB sessions.

### Settings (Exchange Rate)

- **`GET /api/settings/exchange-rate`** *(admin, viewer)* — Returns current `exchange_rate`.
- **`PUT /api/settings/exchange-rate`** *(admin only)* — Updates `exchange_rate` (`> 0`, decimal with up to 2 places).

### Settings (Shared Appearance & Background)

- **`GET /api/settings/appearance`** *(admin, viewer)* — Returns shared `background_preset`, `accent_color`, `theme_mode`, `has_background_image`, and `background_image_url`. Private disk paths are never exposed.
- **`PUT /api/settings/appearance`** *(admin only)* — Updates `background_preset` (`clean`, `ocean`, `sky`, `meadow`, `sunset`, `lavender`, `sand`, `slate`), `accent_color` (`teal`, `blue`, `emerald`, `indigo`, `amber`, `rose`, `violet`, `slate`), and `theme_mode` (`light`, `dark`).
- **`POST /api/settings/appearance/background`** *(admin only, `throttle:uploads`)* — `multipart/form-data` with `image` (JPG, PNG, or WEBP; max 2 MB). Re-encoded via GD to PNG (capped to 1920px), stored with a random UUID filename on private `local` disk (`storage/app/private/backgrounds`).
- **`GET /api/settings/appearance/background`** *(admin, viewer)* — Streams the private background PNG with `X-Content-Type-Options: nosniff` and `Cache-Control: private, no-store`.
- **`DELETE /api/settings/appearance/background`** *(admin only)* — Removes the uploaded background photo.
- **`POST /api/settings/appearance/reset`** *(admin only)* — Resets preset, accent color, and theme mode to defaults and removes any uploaded photo.

---

## 4. Security & Production Checklist

- **HTTPS required** in production for cookies and HSTS.
- Set in `Backend/laravel/.env`:
  ```env
  APP_ENV=production
  APP_DEBUG=false
  APP_URL=https://api.example.com
  FRONTEND_URL=https://app.example.com
  SANCTUM_STATEFUL_DOMAINS=app.example.com
  SESSION_SECURE_COOKIE=true
  SESSION_HTTP_ONLY=true
  SESSION_SAME_SITE=lax
  ```
- **CORS** allows only `FRONTEND_URL` with `supports_credentials = true` (never `*`).
- **Security headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, strict API `Content-Security-Policy`, and `Strict-Transport-Security` on HTTPS / production.
- **Audit logging**: Written to the daily `audit` channel (`storage/logs/audit.log`) for logins, failed logins, logouts, blocked disabled users, invoice create/update/delete/payment changes, QR upload/delete, user creation/status/password reset, and exchange rate updates. Passwords and secrets are stripped automatically.
- **Never commit `.env`** or real QR payment images.

---

## 5. Running Tests & Audits Locally

`Backend/laravel/phpunit.xml` is configured to use a separate SQLite `:memory:` test database so tests never touch MySQL `db_home_mother`.

```bash
cd Backend/laravel
composer install
php artisan migrate
php artisan test
composer audit
```
