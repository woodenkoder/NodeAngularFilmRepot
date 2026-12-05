const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yaml');

/** The OpenAPI specification of the API, read from docs/openapi.yaml. */
const spec = YAML.parse(
  fs.readFileSync(path.join(__dirname, '..', 'docs', 'openapi.yaml'), 'utf8'),
);

// Mounted on /api/docs.
const router = express.Router();

router.get('/openapi.json', (req, res) => res.json(spec));
router.use(
  '/',
  swaggerUi.serve,
  swaggerUi.setup(spec, { customSiteTitle: 'NodeAngularFilmRepot API' }),
);

module.exports = router;
module.exports.spec = spec;
