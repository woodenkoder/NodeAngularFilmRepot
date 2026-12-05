const express = require('express');
const cors = require('cors');
const config = require('./config');
const { authenticate } = require('./middleware/auth');
const { serveFrontend } = require('./middleware/frontend');
const AuthController = require('./controller/AuthController');
const ListController = require('./controller/ListController');
const FilmController = require('./controller/FilmController');
const ReviewController = require('./controller/ReviewController');
const DocsController = require('./controller/DocsController');
const HealthController = require('./controller/HealthController');

const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(authenticate);

app.use('/api/health', HealthController);
app.use('/api/docs', DocsController);
app.use('/api/auth', AuthController);
app.use('/api/me', ListController);
app.use('/api/films/:id/reviews', ReviewController);
app.use('/api', FilmController);

// In production, the same server also serves the Angular application.
const frontend = serveFrontend(config.frontendDir);
if (frontend) {
  app.use(frontend);
}

module.exports = app;
