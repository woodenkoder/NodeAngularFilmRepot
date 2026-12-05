# NodeAngularFilmRepot

[![CI](https://github.com/woodenkoder/NodeAngularFilmRepot/actions/workflows/ci.yml/badge.svg)](https://github.com/woodenkoder/NodeAngularFilmRepot/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](https://nodejs.org/)

A full-stack starter for a **film catalogue** web application: a **Node.js / Express** REST API backed by **MongoDB**, and an **Angular** front end.

> **Project status:** early stage. User accounts (registration, login, sessions, admin role) work today. The film catalogue pages are placeholders and are being built — see the [open issues](https://github.com/woodenkoder/NodeAngularFilmRepot/issues). Contributions are welcome!

## Screenshots

<!-- TODO: add screenshots, e.g. ![Dashboard](docs/screenshots/dashboard.png) -->

_Screenshots coming soon._

## Features

What the code does today:

- **User registration** with form validation (required fields, e-mail pattern) and a check that the username is not already taken.
- **Password hashing** with bcrypt before users are stored in MongoDB.
- **Login / logout** with a server-side session (`express-session` cookie).
- **Login status** endpoint used by the front end to show or hide menu entries.
- **Role check**: a protected route only returns `Authorized` for admin users (`role: 1`).
- **Angular Material layout**: responsive side navigation with routes for register, login, dashboard, film, film settings and user settings (the last four are placeholder pages for now).

## Tech stack

| Layer     | Technologies                                                                     |
| --------- | -------------------------------------------------------------------------------- |
| Back end  | Node.js, Express 4, Mongoose 5, bcrypt, express-session, cors                    |
| Database  | MongoDB                                                                          |
| Front end | Angular 8, Angular Material, Bootstrap 4, ngx-toastr                             |
| Tooling   | ESLint, Prettier, Jest, Supertest, mongodb-memory-server, Docker, GitHub Actions |

## Prerequisites

- **Node.js 20 or later** for the back end (CI runs on Node 22 and 24). An `.nvmrc` is provided.
- **MongoDB** running locally (the tests run against MongoDB 8.2), or Docker to start it with `docker compose`.
- For the front end: **Node.js 10 or 12** (required by Angular CLI 8). The front end will be upgraded to a recent Angular version soon.

## Installation

```bash
# 1. Clone the repository
git clone https://github.com/woodenkoder/NodeAngularFilmRepot.git
cd NodeAngularFilmRepot

# 2. Install back-end dependencies
npm install

# 3. Create your environment file and edit it
cp .env.example .env

# 4. Install front-end dependencies
cd FrontAngularFilm
npm install
```

## Environment variables

The back end reads its configuration from environment variables (loaded from `.env` with [dotenv](https://github.com/motdotla/dotenv)). See [`.env.example`](.env.example).

| Variable                                                                       | Default                                     | Description                                                                        |
| ------------------------------------------------------------------------------ | ------------------------------------------- | ---------------------------------------------------------------------------------- |
| `NODE_ENV`                                                                     | `development`                               | `development`, `test` or `production`                                              |
| `PORT`                                                                         | `8000`                                      | Port of the Express API                                                            |
| `MONGODB_URI`                                                                  | `mongodb://localhost:27017/NodeAngularFilm` | MongoDB connection string                                                          |
| `SESSION_SECRET`                                                               | insecure value in development               | Secret used to sign the session cookie. **Required in production.**                |
| `CORS_ORIGIN`                                                                  | `http://localhost:4200`                     | Origin allowed to call the API with credentials                                    |
| `APP_URL`                                                                      | `http://localhost:4200`                     | Public URL of the front end, used in e-mail links                                  |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | —                                           | SMTP settings for outgoing e-mails (the mail helper is not wired to any route yet) |

## Running the project

### Back end

```bash
npm start      # start the API on http://localhost:8000
npm run dev    # start the API and restart it when files change
```

On start-up the server prints the list of available endpoints.

### Front end

```bash
cd FrontAngularFilm
npm start      # ng serve on http://localhost:4200
```

The Angular dev server proxies every `/api` request to `http://localhost:8000` (see [`FrontAngularFilm/proxy.conf.json`](FrontAngularFilm/proxy.conf.json)).

### With Docker

`docker-compose.yml` starts MongoDB and the API in one command:

```bash
cp .env.example .env   # set SESSION_SECRET in .env
docker compose up --build
```

The API is then available on http://localhost:8000 and MongoDB on `localhost:27017`. Run the front end with `npm start` as shown above.

## Scripts

| Command                | Description                          |
| ---------------------- | ------------------------------------ |
| `npm start`            | Start the API                        |
| `npm run dev`          | Start the API in watch mode          |
| `npm test`             | Run the API tests (Jest + Supertest) |
| `npm run lint`         | Lint the back-end code with ESLint   |
| `npm run lint:fix`     | Fix lint errors automatically        |
| `npm run format`       | Format the code with Prettier        |
| `npm run format:check` | Check the formatting                 |

The tests start an in-memory MongoDB with [mongodb-memory-server](https://github.com/typegoose/mongodb-memory-server): no database needs to be running. The first run downloads a MongoDB binary.

## Project structure

```
.
├── server.js               # Entry point: connects to MongoDB and starts Express
├── app.js                  # Express app: middlewares and routes
├── config.js               # Configuration read from environment variables
├── db.js                   # MongoDB connection helpers (Mongoose)
├── controller/
│   ├── UserController.js     # Registration route
│   ├── SessionController.js  # Login, logout, session and role check routes
│   └── sendMail.js           # E-mail helper (not used yet)
├── model/
│   └── user-model.js         # User schema (bcrypt password hashing)
├── tests/                  # API tests (Jest + Supertest)
├── FrontAngularFilm/       # Angular front end
│   └── src/app/
│       ├── dashboard/        # Layout with side navigation
│       ├── register/         # Registration form and service
│       ├── login/            # Login form and service
│       ├── session/          # Session service (role check)
│       └── film/, film-settings/, user-settings/, user-dashboard/  # Placeholder pages
├── Dockerfile
└── docker-compose.yml
```

## API

Base URL: `http://localhost:8000`. Request and response bodies are JSON. Sessions use a cookie: send requests with credentials.

| Method | Route            | Auth    | Description                                                                                                                                        |
| ------ | ---------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST` | `/api/registers` | —       | Create a user. Body: `username`, `password`, `name`, `firstname`, `email`. `201` `{ username }`, `401` if the username is taken, `400` if invalid. |
| `POST` | `/api/login`     | —       | Log in. Body: `username`, `password`. `200` `{ user, role }`, `401` if the credentials are wrong.                                                  |
| `GET`  | `/api/login`     | —       | Login status: `{ loggedIn: true \| false }`.                                                                                                       |
| `POST` | `/api/logout`    | —       | Destroy the session. `200` `{}`.                                                                                                                   |
| `GET`  | `/api/balance`   | Session | Role check: `200` `{ success: "Authorized" }` for admins (`role: 1`), `403` otherwise.                                                             |

Example:

```bash
curl -X POST http://localhost:8000/api/registers \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"secret","name":"Liddell","firstname":"Alice","email":"alice@example.com"}'
```

## Contributing

Contributions of all sizes are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) to set up the project and open a pull request, and follow our [Code of Conduct](CODE_OF_CONDUCT.md). Issues labelled [`good first issue`](https://github.com/woodenkoder/NodeAngularFilmRepot/labels/good%20first%20issue) are a great place to start.

To report a security vulnerability, see [SECURITY.md](SECURITY.md).

## License

This project is licensed under the [MIT License](LICENSE).
