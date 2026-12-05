const express = require('express');
const cors = require('cors');
const session = require('express-session');
const config = require('./config');
const UserController = require('./controller/UserController');
const SessionController = require('./controller/SessionController');
const FilmController = require('./controller/FilmController');

const app = express();

app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json());
app.use(
  session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
  }),
);

app.use('/api/registers', UserController);
app.use('/api', SessionController);
app.use('/api', FilmController);

module.exports = app;
