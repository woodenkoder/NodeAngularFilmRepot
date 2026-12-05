const fs = require('node:fs');
const path = require('node:path');
const express = require('express');

// Files that must always be checked again, so that a new deployment is picked up.
const NO_CACHE = /(\.html|\.webmanifest|^ngsw\.json|^ngsw-worker\.js|^safety-worker\.js)$/;

/**
 * Serve the Angular production build found in `dir`, if there is one:
 * the static files, and index.html for the other GET and HEAD requests outside /api (client-side routes).
 * Returns null when the folder has no index.html, e.g. when the front end is not built.
 */
function serveFrontend(dir) {
  const index = path.join(dir, 'index.html');
  if (!fs.existsSync(index)) {
    return null;
  }
  const router = express.Router();
  router.use(
    express.static(dir, {
      index: false,
      setHeaders(res, filePath) {
        if (NO_CACHE.test(path.basename(filePath))) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    }),
  );
  router.use((req, res, next) => {
    if (
      !['GET', 'HEAD'].includes(req.method) ||
      req.path === '/api' ||
      req.path.startsWith('/api/')
    ) {
      return next();
    }
    res.setHeader('Cache-Control', 'no-cache');
    return res.sendFile(index);
  });
  return router;
}

module.exports = { serveFrontend };
