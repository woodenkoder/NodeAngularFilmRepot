const listEndpoints = require('express-list-endpoints');
const config = require('./config');
const db = require('./db');
const app = require('./app');

db.connect().catch((err) => {
  console.error('> could not connect to MongoDB:', err.message);
  process.exit(1);
});

app.listen(config.port, () => {
  console.log('Express server listening on port ' + config.port);
  console.log(listEndpoints(app));
});
