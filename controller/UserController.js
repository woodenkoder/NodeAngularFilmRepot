const express = require('express');
const router = express.Router();
const User = require('../model/user-model');

/**
 * Register a new user.
 */
router.post('/', async (req, res) => {
  const { username, password, name, firstname, email } = req.body ?? {};
  try {
    if (await User.exists({ username })) {
      return res.status(401).json({ errorMessage: 'Username already taken.' });
    }
    const newUser = new User({ username, password, name, firstname, email });
    await newUser.save();
    return res.status(201).json({ username: newUser.username });
  } catch (err) {
    return res.status(400).json({ errorMessage: err.message });
  }
});

module.exports = router;
