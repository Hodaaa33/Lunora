# Lunora

**Elegant Shopping. Timeless Style.**

A full-stack e-commerce website built from scratch with plain HTML/CSS/JavaScript on the frontend and Node.js, Express, and PostgreSQL on the backend. This README is written for a complete beginner — it assumes you've never set up a Node project before, so don't skip steps.

---

## Table of Contents

1. [What this project is](#what-this-project-is)
2. [Tech stack](#tech-stack)
3. [Prerequisites — installing Node.js](#prerequisites--installing-nodejs)
4. [Getting the database ready](#getting-the-database-ready)
5. [Installing dependencies](#installing-dependencies)
6. [Environment variables](#environment-variables)
7. [Seeding the database](#seeding-the-database)
8. [Running the project](#running-the-project)
9. [Default accounts](#default-accounts)
10. [Folder structure](#folder-structure)
11. [Features](#features)
12. [Common errors and solutions](#common-errors-and-solutions)
13. [Deploying](#deploying)

---

## What this project is

Lunora is a working online store: customers can browse products, search and filter, add items to a cart, check out, create an account, view order history, manage saved addresses, and leave reviews. Admins get a separate dashboard to manage products (with real image uploads), categories, orders, and view registered users.

Every page is server-rendered (no frontend framework, no build step) — the browser receives plain HTML, CSS, and vanilla JavaScript.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | HTML5, CSS3, vanilla JavaScript | No framework, no bundler — what you see in the browser is what's written in the `views/` and `public/` folders |
| Backend | Node.js + Express 5 | A minimal, unopinionated web framework; Express 5 forwards errors thrown inside `async` route handlers automatically |
| Templating | EJS | Plain HTML with small `<%= %>` tags for dynamic data — no separate templating language to learn |
| Database | PostgreSQL (hosted free on [Neon](https://neon.tech)) | A real relational database with proper foreign keys and transactions, reachable from anywhere (not just your laptop) |
| Sessions | `express-session` + `connect-pg-simple` | Login sessions are stored as rows in Postgres, not server memory, so they survive a restart |
| Passwords | `bcryptjs` | Hashes passwords before they're ever stored — the database never contains a plain-text password |
| File uploads | `multer` | Handles the admin panel's product image uploads |
| Validation | `express-validator` | Server-side form validation (never trust the browser alone) |

## Prerequisites — installing Node.js

1. Go to [nodejs.org](https://nodejs.org) and download the **LTS** version for your operating system.
2. Run the installer, accepting the defaults.
3. Confirm it worked by opening a terminal (PowerShell on Windows, Terminal on Mac) and running:
   ```
   node -v
   npm -v
   ```
   Both should print a version number. `npm` (Node Package Manager) is installed automatically alongside Node — you don't install it separately.

## Getting the database ready

This project needs a real PostgreSQL database — it will **not** work by just opening the folder, because there's no database included in the project (that's normal; databases are external services, not files you download).

1. Go to **[neon.tech](https://neon.tech)** and sign up for a free account (no credit card required).
2. Create a new project (name it whatever you like, e.g. `lunora`).
3. On the project dashboard, find the **Connection string** box and copy the full string. It looks like:
   ```
   postgresql://username:password@ep-something-12345.region.aws.neon.tech/dbname?sslmode=require
   ```
   You'll paste this into your `.env` file in the next step.

## Installing dependencies

From the project's root folder, run:

```
npm install
```

This reads `package.json` and downloads every library the project depends on (Express, bcryptjs, etc.) into a `node_modules/` folder. You'll see a `node_modules` folder appear — it's large and regenerable, which is why it's excluded from git via `.gitignore`.

## Environment variables

Environment variables are settings that differ between your machine and anyone else running this project (secrets, database connections, ports) — they're kept out of the code and out of git.

1. Copy the example file:
   ```
   cp .env.example .env
   ```
   (On Windows PowerShell: `Copy-Item .env.example .env`)
2. Open the new `.env` file and fill in:
   - `DATABASE_URL` — the Neon connection string from the step above.
   - `SESSION_SECRET` — any long random string (used to cryptographically sign session cookies). A real project would use something like a 32-character random string; for local development, any non-guessable string works.
   - `PORT` and `NODE_ENV` can stay as they are.

**Never commit your real `.env` file** — it contains your database password. `.gitignore` is already configured to exclude it; only `.env.example` (which has no real secrets) is meant to be shared.

## Seeding the database

This project ships with a script that builds every table and fills them with 6 real categories, 20 real products, and a default admin account.

```
npm run seed
```

You should see output ending in something like `Done: 6 categories, 20 products inserted.` This is safe to re-run — it clears and rebuilds the product catalog each time, but it **never deletes your user accounts, orders, or addresses**.

Real product photos already ship in `public/images/products/`, matching the `image_url` each seeded product points to. To swap or add photos, drop a file in that folder (or upload one through the admin panel's product editor) and point `image_url` at it — any image that fails to load falls back to a plain gradient instead of a broken-image icon.

## Running the project

For active development (auto-restarts when you save a file):
```
npm run dev
```

For a plain run (no auto-restart):
```
npm start
```

Either way, open **http://localhost:3000** in your browser.

## Default accounts

After seeding, one admin account already exists:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@lunora.com` | `AdminPass123!` |

Change this password immediately if this project is ever deployed anywhere reachable by others (`/dashboard/profile` → Change Password, while logged in as that account). Regular customer accounts are created through the normal **Create Account** page — there is deliberately no way to make yourself an admin through the website itself.

## Folder structure

```
Lunora/
├── server/                  Backend (Node.js/Express)
│   ├── app.js                Entry point — wires up middleware and routes, then starts the server
│   ├── config/                Database connection, session config, file upload config
│   ├── controllers/           One file per feature area — the logic behind each route
│   ├── database/              schema.sql (table definitions) + seed.js (sample data)
│   ├── middleware/             Route guards (login required, admin required) + error handling
│   ├── models/                 All SQL queries live here — controllers never write raw SQL
│   ├── routes/                 Maps URLs to controller functions
│   └── uploads/products/       Admin-uploaded product photos land here
│
├── public/                  Everything served directly to the browser
│   ├── css/                    One file per concern (variables, base, buttons, cards, forms, ...)
│   ├── js/                     Vanilla JS — main.js (site-wide), plus one file per page area
│   ├── images/                 Static image assets
│   └── icons/
│
├── views/                   EJS templates (server-rendered HTML)
│   ├── partials/                Shared fragments: head, navbar, footer, product card, ...
│   ├── account/                 Customer dashboard pages
│   ├── admin/                   Admin dashboard pages
│   └── shop/                    Shop listing + product detail pages
│
├── .env                      Your real secrets (never committed)
├── .env.example              Template showing what .env needs, with no real secrets
└── package.json
```

This follows an **MVC** (Model-View-Controller) pattern: a URL is matched by a **route**, which calls a **controller** function, which reads/writes data through a **model**, and finally renders a **view**. Every feature in this app follows that same chain.

## Features

- Home page: hero, featured products, best sellers, category showcase, brand story, testimonials, newsletter signup
- Shop: search, category filters, sorting, pagination
- Product page: image gallery, quantity selector, add to cart, wishlist, related products, customer reviews
- Cart: live quantity updates, stock-aware limits, free-shipping threshold
- Checkout: saved or new shipping address, demo payment form (Luhn-validated, no real charge), order confirmation
- Accounts: registration, login/logout, password hashing, session-protected routes
- Customer dashboard: order history, address book, profile and password editing
- Admin dashboard: product CRUD with image upload, category management, order status updates, user list
- Sticky responsive navbar, mobile menu, back-to-top, scroll-reveal animation, newsletter popup
- Accessible by default: semantic HTML, keyboard-navigable, visible focus states, WCAG-AA text contrast, `prefers-reduced-motion` support

## Common errors and solutions

**`Error: DATABASE_URL is missing`**
Your `.env` file doesn't exist yet, or doesn't have `DATABASE_URL` filled in. Copy `.env.example` to `.env` and fill in the Neon connection string.

**`Error: connect ECONNREFUSED` or a Postgres connection error**
Double check the connection string was copied in full (including `?sslmode=require` at the end), and that your Neon project is active (free projects can go idle after inactivity — visiting the Neon dashboard wakes it back up).

**`EADDRINUSE: address already in use :::3000`**
Something else is already running on port 3000 — often a previous, still-running copy of this same server. Stop it (close the other terminal, or find and end the process), or change `PORT` in `.env` to something else like `3001`.

**Styles/scripts don't seem to update after you edit a file**
Hard-refresh the browser (Ctrl+Shift+R / Cmd+Shift+R) — browsers aggressively cache CSS and JS files.

**Logged in as the wrong role / can't reach `/admin`**
`/admin` requires a user whose `role` column is `admin` in the database — the seed script creates exactly one such account (see [Default accounts](#default-accounts)). A regular signup always creates a `customer`.

## Deploying

This project is built to run anywhere Node.js runs, with Postgres reachable from wherever the app is hosted (Neon works from any host, since it's not tied to your local machine). At minimum, a host needs:
- The same environment variables as your local `.env` (with a fresh, strong `SESSION_SECRET` in production)
- `npm install` then `npm start` as the run command
- `NODE_ENV=production` set, which tightens session cookie security (`cookie.secure` requires HTTPS) and suppresses detailed error messages shown to visitors
