const express = require('express');
const cors = require('cors');
const config = require('./config');
const { authenticate } = require('./middleware/auth');
const AuthController = require('./controller/AuthController');
const ListController = require('./controller/ListController');
const FilmController = require('./controller/FilmController');
const ReviewController = require('./controller/ReviewController');
const DocsController = require('./controller/DocsController');

const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(authenticate);

app.use('/api/docs', DocsController);
app.use('/api/auth', AuthController);
app.use('/api/me', ListController);
app.use('/api/films/:id/reviews', ReviewController);
app.use('/api', FilmController);

module.exports = app;
