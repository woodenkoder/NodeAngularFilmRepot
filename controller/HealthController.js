const express = require('express');
const mongoose = require('mongoose');

// Mounted on /api/health. Used by hosting platforms to check that the service is up.
const router = express.Router();

router.get('/', (req, res) => {
  const connected = mongoose.connection.readyState === mongoose.ConnectionStates.connected;
  res
    .status(connected ? 200 : 503)
    .json({
      status: connected ? 'ok' : 'error',
      database: connected ? 'connected' : 'disconnected',
    });
});

module.exports = router;
