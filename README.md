# Spendwise Frontend

A modern, responsive web client for the [SpendWise](https://github.com/Productive-Build-Cycle/SpendWise) personal finance API. Built with the latest Angular (v22), standalone components, signals and the new control flow syntax, with no UI framework dependency.

## Features

- **Authentication** — registration, sign in, silent session refresh and sign out
- **Dashboard** — net worth, savings balance (Savings accounts), monthly income, expenses and net result, spending by category chart and recent activity
- **Accounts** — create, edit and delete accounts of every supported type, credit card usage with limits and available credit
- **Transactions** — record expenses, income and transfers, delete a transaction (account balances are restored by the API), filter by type, category and date range, paginated history
- **Categories** — manage income and expense categories
- **Languages** — English and Persian (فارسی) with a one-click switch, full right-to-left layout, Persian digits, Jalali dates and a built-in Jalali date picker; the choice is remembered per browser
- **Financial goals** — create goals with a target amount and date, add money to a goal (optionally moving it from another account), release money back, archive a goal, and follow progress with a ring and a bar; archived goals are kept in a separate tab
- **Reports** — income versus expenses for any period (with quick presets), spending or income by category, and a month-by-month chart and table for a chosen year; months follow the Gregorian calendar because the API groups them that way
- **Amount fields** — accept Persian, Arabic and English digits, group thousands with commas while typing, and allow up to two decimals; the API currency is USD
- **Experience** — light and dark themes, fully responsive layout, accessible forms and dialogs, loading skeletons and clear error messages

Financial goals will be added once the corresponding backend endpoints are available.

## Tech stack

| Area        | Choice                                         |
| ----------- | ---------------------------------------------- |
| Framework   | Angular 22 (standalone, signals, zoneless)     |
| Language    | TypeScript (strict)                            |
| Styling     | SCSS design tokens, no external UI library     |
| i18n        | Lightweight built-in service, typed dictionaries |
| HTTP        | `HttpClient` with a functional interceptor     |
| Forms       | Typed reactive forms                           |
| Tests       | Vitest through the Angular test builder        |

## Getting started

### Prerequisites

- Node.js 22 or later
- npm 10 or later
- A running SpendWise API (see the backend repository)

### Install and run

```bash
npm install
npm start
```

The app is served on `http://localhost:4200`. Requests to `/api` are forwarded to the backend through `proxy.conf.json`, which targets `http://localhost:5000` by default. Edit the `target` value if your API runs on another port.

### Scripts

| Command         | Description                                   |
| --------------- | --------------------------------------------- |
| `npm start`     | Start the dev server with the API proxy       |
| `npm run build` | Create a production build in `dist/`          |
| `npm test`      | Run the unit tests                            |

## Branding

The logo and its colours come from the supplied artwork (`brand/spendwise-logo-original.png`).

| Asset | Where |
|---|---|
| Original and an enhanced 2160 px master (Lanczos upscale, light sharpening) | `brand/` |
| Vector logo mark (traced from the artwork, one shape per part so it can be animated) | `brand/spendwise-mark.svg`, `src/app/shared/logo-mark.ts` |
| Favicons, Apple touch icon, PWA and maskable icons, web manifest | `public/` |

- **Colours** are design tokens in `src/styles.scss`: deep navy and blue for the brand (`--brand`, `--grad-1`, `--grad-2`) and the logo yellow for highlights (`--accent`). Income, expense and transfer keep their own semantic colours. Light and dark themes share the same palette.
- **`<app-logo-mark>`** renders the logo. It accepts `size`, `tile` (rounded-square app icon) and `animated`. The animation (wallet pops in, bars grow one by one, the growth curve is drawn, the coin bounces, then a gentle float and sparkles) is used above the sign-in and registration forms and respects `prefers-reduced-motion`.
- **`<app-wordmark>`** writes the name as in the logo ("Spend" plus a highlighted "wise"). The brand name is never translated.
- While the app loads, `index.html` shows the logo with a soft pulse.

## Project structure

```
src/app/
├── core/          Models, API services, auth service, interceptor and guards
│   └── i18n/      Translation service, pipes, English and Persian dictionaries
├── shared/        Reusable UI: icon, modal, confirm dialog, toast, empty state, helpers
├── layout/        Authenticated application shell (sidebar, top bar)
└── features/
    ├── auth/          Login and registration
    ├── dashboard/     Overview and charts
    ├── accounts/      Account management
    ├── transactions/  Transaction history and entry
    └── categories/    Category management
```

## Languages

Translations live in `src/app/core/i18n/`:

- `en.ts` is the source dictionary. Its keys define the `TranslationKey` type.
- `fa.ts` is typed as `Record<TranslationKey, string>`, so the build fails if a key is missing in either language.
- Templates use the `t` pipe (`{{ 'nav.dashboard' | t }}`) and the `localDate` pipe; code uses `I18nService.t()`.
- Switching to Persian sets `lang="fa"` and `dir="rtl"` on the `<html>` element. Layout uses logical CSS properties, so no separate stylesheet is needed.

To add a string, add the key to `en.ts` and `fa.ts`. To add another language, create a new dictionary with the same type and register it in `i18n.service.ts`.

Error messages returned by the API are translated to Persian in `src/app/core/i18n/api-messages.ts`, which maps the known backend messages (and the FluentValidation message patterns) to Persian text. Unknown messages are shown as received, so when the backend adds a new message, add its translation to that file.

## How authentication works

The API returns a short-lived access token in the response body and stores the refresh token in an `HttpOnly`, `SameSite=Strict` cookie scoped to `/api/auth`.

- The access token is kept in memory only.
- On a `401` response the interceptor calls `/api/auth/refresh` once, then retries the original request.
- When the page is reloaded the app silently restores the session through the refresh cookie.

Because the cookie is `SameSite=Strict`, the browser must talk to the API **through the same origin as the web app**. The dev proxy and the Vercel rewrite below both provide that, so no CORS configuration is needed on the API.

## Deployment

The recommended setup is the frontend on Vercel and the API on Render, with Vercel forwarding `/api/*` to Render.

### 1. Deploy the API on Render

The backend repository ships a `Dockerfile`, so create a **Web Service** with the Docker runtime and point it at that repository.

1. **Database** — the API uses SQL Server, which Render does not host. Create a SQL Server database elsewhere (for example Azure SQL) and allow connections from Render.
2. **Port** — set the environment variable `PORT` to `8080`, matching the Dockerfile.
3. **JWT keys** — the API signs tokens with an RSA key pair. Create the private and public PEM files, upload them as Render **Secret Files** (they appear under `/etc/secrets/`).
4. **Environment variables**

   | Variable                              | Example value                          |
   | ------------------------------------- | -------------------------------------- |
   | `ConnectionStrings__DefaultConnection`| your SQL Server connection string      |
   | `Jwt__Issuer`                         | `SpendWise.Auth`                       |
   | `Jwt__Audience`                       | `SpendWise.Api`                        |
   | `Jwt__ActiveKeyId`                    | `key-1`                                |
   | `Jwt__PrivateKeyPath`                 | `/etc/secrets/jwt-private.pem`         |
   | `Jwt__ValidationKeys__0__KeyId`       | `key-1`                                |
   | `Jwt__ValidationKeys__0__PublicKeyPath` | `/etc/secrets/jwt-public.pem`        |
   | `MediatR__LicenseKey`                 | your MediatR community license key     |

5. **Migrations** — apply the Entity Framework migrations to the remote database once, from a machine that can reach it:

   ```bash
   dotnet ef database update --project src/SpendWise.Infrastructure --startup-project src/SpendWise.Api
   ```

6. Verify `https://<your-service>.onrender.com/api/health` returns a healthy response.

### 2. Deploy the frontend on Vercel

1. Import this repository in Vercel. The Angular preset is detected automatically and `vercel.json` already sets the build command and output directory.
2. Open `vercel.json` and replace the Render hostname in the first rewrite with your own API hostname.
3. Deploy. Every push to the default branch triggers a new production deployment.

The first rewrite forwards `/api/*` to the API; the second serves `index.html` for client-side routes.

## Testing

```bash
npm test
```

Unit tests cover the formatting helpers, API error handling and the authentication interceptor, including the refresh-and-retry flow.

## Browser support

Current versions of Chrome, Edge, Firefox and Safari.
