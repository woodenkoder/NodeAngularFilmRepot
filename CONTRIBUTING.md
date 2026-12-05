# Contributing to NodeAngularFilmRepot

Thanks for your interest in contributing! This guide explains how to set up the project and propose changes. By participating, you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

- Report a bug or suggest a feature by [opening an issue](https://github.com/woodenkoder/NodeAngularFilmRepot/issues/new/choose).
- Pick an issue labelled [`good first issue`](https://github.com/woodenkoder/NodeAngularFilmRepot/labels/good%20first%20issue) or [`help wanted`](https://github.com/woodenkoder/NodeAngularFilmRepot/labels/help%20wanted). Leave a comment so others know you are working on it.
- Improve the documentation.

## Development setup

1. [Fork](https://github.com/woodenkoder/NodeAngularFilmRepot/fork) the repository and clone your fork:

   ```bash
   git clone https://github.com/<your-username>/NodeAngularFilmRepot.git
   cd NodeAngularFilmRepot
   ```

2. Install the back-end dependencies (Node.js 22 or later, 24 LTS recommended; run `nvm use` if you use nvm):

   ```bash
   npm install
   cp .env.example .env
   ```

3. Start MongoDB (locally, or with `docker compose up mongo`), then the API:

   ```bash
   npm run dev
   ```

4. Start the front end:

   ```bash
   cd FrontAngularFilm
   npm install
   npm start
   ```

## Before you push

The CI runs these commands on every push and pull request.

At the root of the repository (back end):

```bash
npm run lint          # ESLint
npm run format:check  # Prettier, back end and front end (run `npm run format` to fix)
npm test              # Jest + Supertest, with an in-memory MongoDB
```

In `FrontAngularFilm/` (front end):

```bash
npm run lint          # angular-eslint
npm run build         # production build
npm run test:ci       # Karma + Jasmine in headless Chrome
```

Please add or update tests for any change to the API or to the front end.

## Branches

Create a branch from `master` with a short, descriptive name, prefixed by the type of change:

- `feat/tmdb-import`
- `fix/register-validation`
- `docs/api-routes`
- `chore/update-eslint`

## Commit messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<optional scope>): <short summary in the imperative mood>
```

Common types: `feat`, `fix`, `docs`, `test`, `refactor`, `style`, `chore`, `ci`, `build`. Examples:

```
feat(api): add a route to list films
fix(front): show the error message when the username is taken
docs: document the environment variables
```

Keep commits small and focused on one change.

## Opening a pull request

1. Push your branch to your fork.
2. Open a pull request against `master` and fill in the template.
3. Link the related issue (`Closes #12`).
4. Make sure the CI is green.
5. A maintainer will review your pull request. Please be patient and open to feedback.

## Reporting security issues

Please **do not** open a public issue for a security vulnerability. Follow the instructions in [SECURITY.md](SECURITY.md).
