const express = require('express');
const cors = require('cors');
const config = require('./config');
const UserController = require('./controller/UserController');
const SessionController = require('./controller/SessionController');

const app = express();

app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json());

app.use('/api/registers', UserController);
app.use('/api', SessionController);

module.exports = app;
