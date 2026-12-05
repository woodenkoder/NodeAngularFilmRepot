const express = require('express');
const session = require('express-session');
const config = require('../config');
const router = express.Router();
const User = require('../model/user-model');

router.use(
  session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
  }),
);

const authMiddleware = (req, res, next) => {
  if (req.session && req.session.user) {
    next();
  } else {
    res.status(403).send({
      errorMessage: 'You must be logged in.',
    });
  }
};
/**
 * User log in.
 */
router.post('/login', function (req, res) {
  User.findOne({ username: req.body.username }, function (err, user) {
    if (err) {
      res.status(400).json(err);
    } else if (user == null) {
      res.status(401).json({ errorMessage: 'Invalid username or password.' });
    } else {
      user.comparePassword(req.body.password, function (err, isMatch) {
        if (err) {
          return res.status(500).json({ errorMessage: 'Could not check password.' });
        }
        if (!isMatch) {
          res.status(401).json({ errorMessage: 'Invalid username or password.' });
        } else {
          req.session.user = req.body.username;
          req.session.role = user.role;
          res.status(200).send({
            user: req.session.user,
            role: req.session.role,
          });
        }
      });
    }
  });
});

/**
 * Check if user is logged in.
 */
router.get('/login', (req, res) => {
  req.session.user
    ? res.status(200).send({ loggedIn: true })
    : res.status(200).send({ loggedIn: false });
});

/**
 * Log the user out of the application.
 */
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      res.status(500).send('Could not log out.');
    } else {
      res.status(200).send({});
    }
  });
});

/**
 * Check permission session
 */
router.get('/balance', authMiddleware, (req, res) => {
  const user = req.session.user;
  const userRole = req.session.role;
  if (user && userRole === 1) {
    res.status(200).send({
      success: 'Authorized',
    });
  } else {
    res.status(403).send({
      errorMessage: 'Access Denied.',
    });
  }
});

module.exports = router;
