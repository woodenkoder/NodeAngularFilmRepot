# FrontAngularFilm

Angular 21 front end of [NodeAngularFilmRepot](../README.md). It uses standalone components, Angular Material and Bootstrap 5, and talks to the Express API through the `/api` proxy defined in [`proxy.conf.json`](proxy.conf.json).

Requires Node.js `^20.19`, `^22.12` or `>=24`.

| Command           | Description                                                     |
| ----------------- | --------------------------------------------------------------- |
| `npm start`       | Dev server on http://localhost:4200 (proxies `/api` to :8000)   |
| `npm run build`   | Production build in `dist/FrontAngularFilm/`                    |
| `npm run lint`    | Lint TypeScript and templates with angular-eslint               |
| `npm test`        | Unit tests (Karma + Jasmine) in watch mode                      |
| `npm run test:ci` | Unit tests once in headless Chrome (set `CHROME_BIN` if needed) |

See the main [README](../README.md) and [CONTRIBUTING](../CONTRIBUTING.md) for the full setup.
