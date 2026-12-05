# NodeAngularFilmRepot

[![CI](https://github.com/woodenkoder/NodeAngularFilmRepot/actions/workflows/ci.yml/badge.svg)](https://github.com/woodenkoder/NodeAngularFilmRepot/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D22-brightgreen.svg)](https://nodejs.org/)
[![Angular](https://img.shields.io/badge/Angular-21-dd0031.svg)](https://angular.dev/)

A full-stack starter for a **film catalogue** web application: a **Node.js / Express** REST API backed by **MongoDB**, and an **Angular** front end.

> **Project status:** early stage. User accounts and a film catalogue imported from TMDB work today; more features are on the way — see the [open issues](https://github.com/woodenkoder/NodeAngularFilmRepot/issues). Contributions are welcome!

## Screenshots

<!-- TODO: add screenshots, e.g. ![Dashboard](docs/screenshots/dashboard.png) -->

_Screenshots coming soon._

## Features

What the code does today:

- **User accounts**: registration (unique username, password of at least 8 characters), login and logout. Passwords are hashed with bcrypt.
- **JWT authentication**: the API returns a signed JSON Web Token at login; the front end keeps it in `localStorage`, sends it in the `Authorization: Bearer` header and restores the session when the page is reloaded.
- **Roles**: regular users (`role: 0`) and admins (`role: 1`). Admin pages and routes are protected on both sides (Angular route guards and API middleware).
- **Personal lists**: each logged-in user can add films to a **watchlist**, **favorites** and **watched** list from the film detail page, and see them on the "My lists" page.
- **Film catalogue**: a grid of films (poster, year, genres, rating) with a search field, filters (genre, year, minimum rating), a sort order (title, newest, best rated, recently added) and pagination. The filters are kept in the URL, so a filtered view can be shared or reloaded. Each film has a detail page with the synopsis, genres, director, cast and runtime.
- **Import from TMDB** (admins): search [The Movie Database](https://www.themoviedb.org/) by title and optional year, then import a film with its poster, synopsis, genres, main cast and rating. A film is never imported twice. Admins can also delete films.
- **Ratings and reviews**: logged-in users rate a film from 1 to 5 stars and can add a comment (one review per user and per film, which they can update or delete; admins can delete any review). The average rating and the number of ratings are shown on the film grid and the detail page.
- **Light and dark themes**: a toolbar button switches between them; by default the theme follows the system setting, and the choice is remembered in the browser.
- **French and English interface**: the language follows the browser and can be changed in the toolbar; dates and numbers use the language's format. Messages returned by the API stay in English.
- **Installable Progressive Web App**: the production build has a web app manifest and an Angular service worker. The app shell is cached, and the catalogue pages you visited (films, film pages, reviews, genres) stay readable offline.
- **Responsive layout** with Angular Material and Bootstrap: on phones the side navigation becomes a drawer. The user settings page is still a placeholder.

## Tech stack

| Layer     | Technologies                                                                                                                               |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Back end  | Node.js, Express 5, Mongoose 8, bcrypt, jsonwebtoken, cors, swagger-ui-express                                                             |
| Database  | MongoDB                                                                                                                                    |
| Front end | Angular 21 (standalone components), Angular Material 21 (Material 3 theme), Bootstrap 5, ngx-translate, Angular service worker, ngx-toastr |
| Tooling   | ESLint, angular-eslint, Prettier, Jest, Supertest, mongodb-memory-server, Karma + Jasmine, Docker, GitHub Actions                          |

## Prerequisites

- **Node.js 22 or later** (Node.js 24 LTS recommended; an `.nvmrc` is provided). The CI runs the back end on Node 22 and 24 and the front end on Node 24.
- **MongoDB** running locally (the tests run against MongoDB 8.2), or Docker to start it with `docker compose`.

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

| Variable                                                                       | Default                                          | Description                                                                        |
| ------------------------------------------------------------------------------ | ------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `NODE_ENV`                                                                     | `development`                                    | `development`, `test` or `production`                                              |
| `PORT`                                                                         | `8000`                                           | Port of the Express API                                                            |
| `MONGODB_URI`                                                                  | `mongodb://localhost:27017/NodeAngularFilm`      | MongoDB connection string                                                          |
| `JWT_SECRET`                                                                   | insecure value in development                    | Secret used to sign the JWT access tokens. **Required in production.**             |
| `JWT_EXPIRES_IN`                                                               | `7d`                                             | Lifetime of a token, e.g. `7d` or `12h`                                            |
| `CORS_ORIGIN`                                                                  | `http://localhost:4200`                          | Origin allowed to call the API (CORS)                                              |
| `APP_URL`                                                                      | `http://localhost:4200`                          | Public URL of the front end, used in e-mail links                                  |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | —                                                | SMTP settings for outgoing e-mails (the mail helper is not wired to any route yet) |
| `TMDB_API_TOKEN`                                                               | —                                                | TMDB **API Read Access Token** (preferred). Needed to search and import films.     |
| `TMDB_API_KEY`                                                                 | —                                                | TMDB **API Key** (v3), used only when `TMDB_API_TOKEN` is not set.                 |
| `FRONTEND_DIR`                                                                 | `FrontAngularFilm/dist/FrontAngularFilm/browser` | Folder of the Angular production build that the API serves, if it exists.          |
| `TMDB_LANGUAGE`                                                                | `en-US`                                          | Language of the imported titles and synopses, e.g. `fr-FR`.                        |

### TMDB API

Film data comes from [The Movie Database (TMDB)](https://www.themoviedb.org/). To import films:

1. Create a free account on themoviedb.org.
2. In **Settings → API**, request an API key, then copy the **API Read Access Token**.
3. Put it in your `.env` file: `TMDB_API_TOKEN=...`. Never commit it.

Without a token, browsing the catalogue still works, but the TMDB search and import routes answer `503`.

If your machine reaches the internet through an HTTP proxy, start the API with `NODE_USE_ENV_PROXY=1` (Node.js 22.21+ / 24) so that Node's `fetch` uses `HTTPS_PROXY`.

This product uses the TMDB API but is not endorsed or certified by TMDB. The front end displays this notice in its footer.

### Making a user admin

Registration always creates regular users (`role: 0`). To give a user the admin role (needed to import and delete films), update it in MongoDB, for example with `mongosh`:

```js
use NodeAngularFilm
db.users.updateOne({ username: 'alice' }, { $set: { role: 1 } })
```

The role is stored in the token: the user must log out and log in again for the new role to be taken into account.

## Running the project

### Back end

```bash
npm start      # start the API on http://localhost:8000
npm run dev    # start the API and restart it when files change
```

### Front end

```bash
cd FrontAngularFilm
npm start        # ng serve on http://localhost:4200
npm run build    # production build (with the service worker) in FrontAngularFilm/dist/
npm run lint     # angular-eslint
npm test         # unit tests (Karma + Jasmine) in watch mode
npm run test:ci  # unit tests once, in headless Chrome
```

The service worker is only enabled in the production build, not with `npm start`.

The Angular dev server proxies every `/api` request to `http://localhost:8000` (see [`FrontAngularFilm/proxy.conf.json`](FrontAngularFilm/proxy.conf.json)).

### With Docker

`docker-compose.yml` starts MongoDB and the application in one command. The Docker image builds the Angular front end and the API serves it:

```bash
cp .env.example .env   # set JWT_SECRET in .env
docker compose up --build
```

The application is then available on http://localhost:8000 (front end, API and `/api/docs`) and MongoDB on `localhost:27017`.

### Front end served by the API

When the Angular production build exists, Express serves it too: the static files, and `index.html` for the other routes outside `/api`. This is how the Docker image and the deployment below work. To try it without Docker:

```bash
cd FrontAngularFilm && npm run build && cd ..
npm start   # http://localhost:8000
```

The API looks for the build in `FrontAngularFilm/dist/FrontAngularFilm/browser`; set `FRONTEND_DIR` to use another folder.

## Deployment (Render + MongoDB Atlas)

The project can be deployed for free as a single Docker service on [Render](https://render.com/), with a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster. The [`render.yaml`](render.yaml) blueprint describes the service. The interfaces of Render and Atlas change from time to time, so menu names may differ a little from the steps below.

### 1. Create the database on MongoDB Atlas

1. Create an Atlas account and a free cluster.
2. In **Database Access**, add a database user with a password.
3. In **Network Access**, allow access from anywhere (`0.0.0.0/0`). Render's free services have no fixed outgoing IP address. The database is still protected by the user's password.
4. Click **Connect → Drivers** and copy the connection string. Replace `<password>` with the user's password, and add a database name before the `?`. For example:

   ```
   mongodb+srv://filmrepo:<password>@cluster0.xxxxx.mongodb.net/NodeAngularFilm?retryWrites=true&w=majority
   ```

### 2. Deploy on Render

1. Push the repository (or your fork) to GitHub.
2. In the Render dashboard, choose **New → Blueprint** and select the repository. Render reads `render.yaml` and creates a web service named `nodeangularfilmrepot` that builds the `Dockerfile`.
3. Render asks for the variables marked `sync: false`:
   - `MONGODB_URI`: the Atlas connection string from step 1;
   - `TMDB_API_TOKEN`: your TMDB API Read Access Token. It is optional; without it, the TMDB search and import answer `503`.

   `JWT_SECRET` is generated by Render. `PORT` is set by Render and read by the API.

4. Apply the blueprint. Render builds the image (front end and API) and checks `GET /api/health` before routing traffic to the new version.

The application, the API and the API docs are then served from the same address, for example `https://nodeangularfilmrepot.onrender.com` and `https://nodeangularfilmrepot.onrender.com/api/docs`. No CORS setting is needed because the front end and the API share the same origin.

On Render's free plan, a service that receives no traffic is stopped after a while and restarts on the next request, which then takes longer to answer.

### 3. Create the first admin

Register a user in the deployed application, then give it the admin role in Atlas. Use **Browse Collections → users** and set `role` to `1`, or run the `mongosh` command from [Making a user admin](#making-a-user-admin) with your Atlas connection string. Log out and in again to get the new role.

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

These scripts run at the root of the repository, for the back end. The front-end scripts are listed in the [Front end](#front-end) section.

The API tests start an in-memory MongoDB with [mongodb-memory-server](https://github.com/typegoose/mongodb-memory-server): no database needs to be running. The first run downloads a MongoDB binary.

## Project structure

```
.
├── server.js               # Entry point: connects to MongoDB and starts Express
├── app.js                  # Express app: middlewares and routes
├── config.js               # Configuration read from environment variables
├── db.js                   # MongoDB connection helpers (Mongoose)
├── controller/
│   ├── AuthController.js     # Registration, login and current user routes
│   ├── ListController.js     # Watchlist, favorites and watched lists
│   ├── ReviewController.js   # Ratings and reviews of a film
│   ├── FilmController.js     # Film catalogue and TMDB import routes
│   ├── DocsController.js     # Swagger UI on /api/docs
│   ├── HealthController.js   # GET /api/health
│   └── sendMail.js           # E-mail helper (not used yet)
├── middleware/
│   ├── auth.js               # JWT signing and checks (authenticate, requireLogin, requireAdmin)
│   └── frontend.js           # Serves the Angular build
├── model/
│   ├── user-model.js         # User schema (bcrypt password hashing, personal lists)
│   ├── film-model.js         # Film schema
│   └── review-model.js       # Review schema (rating 1-5, comment, film average)
├── services/
│   ├── tmdb.js               # TMDB API client
│   └── film-query.js         # Search, filter, sort and page parameters of GET /api/films
├── docs/
│   └── openapi.yaml          # OpenAPI 3 specification of the API
├── tests/                  # API tests (Jest + Supertest), TMDB fixtures
├── FrontAngularFilm/       # Angular front end
│   └── src/
│       ├── main.ts           # Bootstraps the standalone AppComponent
│       ├── testing/          # Shared providers for unit tests
│       └── app/
│           ├── app.config.ts   # Application providers (router, HTTP + JWT interceptor, toastr)
│           ├── app.routes.ts   # Routes and guards
│           ├── auth/           # Auth service, JWT interceptor, route guards
│           ├── i18n/           # en.json and fr.json dictionaries, language service
│           ├── theme/          # Light / dark theme service
│           ├── lists/          # Personal lists service
│           ├── reviews/        # Reviews service and the reviews block of the film page
│           ├── dashboard/      # Layout with side navigation
│           ├── register/       # Registration form
│           ├── login/          # Login form
│           ├── user-dashboard/ # "My lists" page
│           ├── film/           # Film catalogue (filters, pagination), film model and service
│           ├── film-detail/    # Film detail page
│           ├── film-settings/  # Admin page: TMDB import, catalogue search and deletion
│           └── user-settings/  # Placeholder page
├── Dockerfile              # Builds the front end, then the API image that serves it
├── docker-compose.yml      # MongoDB + the application
└── render.yaml             # Render blueprint
```

### Adding a language

The interface texts live in `FrontAngularFilm/src/app/i18n/<code>.json`. To add a language, copy `en.json` to a new file (for example `es.json`), translate its values, and register it in `DICTIONARIES` and `LANGUAGES` in [`language.service.ts`](FrontAngularFilm/src/app/i18n/language.service.ts). Every dictionary must have the same keys as `en.json`.

## API

Base URL: `http://localhost:8000`. Request and response bodies are JSON.

**Interactive documentation:** start the API and open http://localhost:8000/api/docs (or http://localhost:4200/api/docs through the Angular dev server). Swagger UI lists every route with its parameters and schemas; click **Authorize** and paste a token to try the protected routes. The OpenAPI 3 specification is written in [`docs/openapi.yaml`](docs/openapi.yaml) and served as JSON at `/api/docs/openapi.json`. When you change a route, update the specification too: the tests check that it is valid and that every documented route exists.

Routes marked **User** or **Admin** need a token: send `Authorization: Bearer <token>`, with the token returned by `/api/auth/register` or `/api/auth/login`. Without a valid token they answer `401`; **Admin** routes answer `403` to regular users.

| Method   | Route                              | Auth  | Description                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------- | ---------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET`    | `/api/health`                      | —     | Service status: `200` `{ status: "ok", database: "connected" }`, or `503` when MongoDB is unreachable.                                                                                                                                                                                                                                                                                                       |
| `POST`   | `/api/auth/register`               | —     | Create a user and log in. Body: `username`, `password` (8+ characters), optional `name`, `firstname`, `email`. `201` `{ token, user }`, `409` if the username is taken, `400` if invalid.                                                                                                                                                                                                                    |
| `POST`   | `/api/auth/login`                  | —     | Log in. Body: `username`, `password`. `200` `{ token, user }`, `401` if the credentials are wrong.                                                                                                                                                                                                                                                                                                           |
| `GET`    | `/api/auth/me`                     | User  | The current user.                                                                                                                                                                                                                                                                                                                                                                                            |
| `GET`    | `/api/me/lists`                    | User  | The user's lists, with their films: `{ watchlist: [film], favorites: [film], watched: [film] }`.                                                                                                                                                                                                                                                                                                             |
| `PUT`    | `/api/me/lists/:list/:filmId`      | User  | Add a film to `watchlist`, `favorites` or `watched`. `200` `{ list, filmIds }`, `400` for an unknown list, `404` for an unknown film.                                                                                                                                                                                                                                                                        |
| `DELETE` | `/api/me/lists/:list/:filmId`      | User  | Remove a film from a list. Same responses as `PUT`.                                                                                                                                                                                                                                                                                                                                                          |
| `GET`    | `/api/films`                       | —     | List the films, one page at a time. Query parameters, all optional: `q` (text searched in the title and the original title), `genre`, `year`, `minRating` (1 to 5, minimum average user rating), `sort` (`title` by default, `year`, `rating` or `added`), `page` (from 1) and `pageSize` (1 to 100, default 20). Returns `{ items, total, page, pageSize, totalPages }`, or `400` for an invalid parameter. |
| `GET`    | `/api/genres`                      | —     | The genres of the films in the catalogue, sorted by name.                                                                                                                                                                                                                                                                                                                                                    |
| `GET`    | `/api/films/:id`                   | —     | Get one film, with `ratingAverage` (1 to 5, `null` without ratings) and `ratingCount`. `404` if it does not exist.                                                                                                                                                                                                                                                                                           |
| `GET`    | `/api/tmdb/search?query=&year=`    | Admin | Search TMDB. Returns `[{ tmdbId, title, originalTitle, releaseDate, overview, posterUrl, tmdbRating, filmId }]`; `filmId` is the catalogue id of a film that is already imported, otherwise `null`.                                                                                                                                                                                                          |
| `POST`   | `/api/films/import`                | Admin | Import a film. Body: `{ tmdbId }`, or `{ title, year? }` to import the first TMDB result. `201` with the new film, `200` if it was already imported, `404` if TMDB finds nothing, `503` if TMDB is not configured.                                                                                                                                                                                           |
| `DELETE` | `/api/films/:id`                   | Admin | Delete a film (it is also removed from every user's lists, and its reviews are deleted). `204`.                                                                                                                                                                                                                                                                                                              |
| `GET`    | `/api/films/:id/reviews`           | —     | The reviews of a film, newest first: `[{ _id, rating, comment, user: { _id, username }, createdAt, updatedAt }]`.                                                                                                                                                                                                                                                                                            |
| `PUT`    | `/api/films/:id/reviews/me`        | User  | Create or update your review. Body: `{ rating, comment? }`, `rating` an integer from 1 to 5, `comment` up to 2000 characters. `201` when created, `200` when updated.                                                                                                                                                                                                                                        |
| `DELETE` | `/api/films/:id/reviews/:reviewId` | User  | Delete a review: your own, or any review for admins (`403` otherwise). `204`.                                                                                                                                                                                                                                                                                                                                |

Example:

```bash
# Register, keep the token, then add a film to the watchlist
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","password":"correct-horse"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')

curl -X PUT http://localhost:8000/api/me/lists/watchlist/<filmId> -H "Authorization: Bearer $TOKEN"
```

## Contributing

Contributions of all sizes are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) to set up the project and open a pull request, and follow our [Code of Conduct](CODE_OF_CONDUCT.md). Issues labelled [`good first issue`](https://github.com/woodenkoder/NodeAngularFilmRepot/labels/good%20first%20issue) are a great place to start.

To report a security vulnerability, see [SECURITY.md](SECURITY.md).

## License

This project is licensed under the [MIT License](LICENSE).
