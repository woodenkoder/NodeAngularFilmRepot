const mongoose = require('mongoose');
const config = require('./config');

mongoose.connection.on('error', (err) => {
  console.error('> error occurred from the database', err.message);
});
mongoose.connection.once('open', () => {
  console.log('> successfully opened the database');
});

function connect(uri = config.mongodbUri) {
  return mongoose.connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useCreateIndex: true,
  });
}

function disconnect() {
  return mongoose.disconnect();
}

module.exports = { connect, disconnect, mongoose };
