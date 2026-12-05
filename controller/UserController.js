const express = require('express');
const router = express.Router();
const User = require('../model/user-model');

/**
 * Register a new user.
 */
router.post('/', (req, res) => {
  User.findOne({ username: req.body.username }, (err, user) => {
    if (err) {
      return res.status(400).json(err);
    }
    if (user) {
      return res.status(401).json({ errorMessage: 'Username already taken.' });
    }
    const newUser = new User({
      username: req.body.username,
      password: req.body.password,
      name: req.body.name,
      firstname: req.body.firstname,
      email: req.body.email,
    });
    newUser.save((saveErr) => {
      if (saveErr) {
        return res.status(400).json({ errorMessage: saveErr.message });
      }
      return res.status(201).json({ username: newUser.username });
    });
  });
});

module.exports = router;
