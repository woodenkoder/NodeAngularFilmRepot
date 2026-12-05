const express = require('express');
const User = require('../model/user-model');
const { signToken, requireLogin } = require('../middleware/auth');

const router = express.Router();

const MIN_PASSWORD_LENGTH = 8;

function authResponse(user) {
  return { token: signToken(user), user };
}

/**
 * Register a new user and log them in.
 */
router.post('/register', async (req, res) => {
  const { username, password, name, firstname, email } = req.body ?? {};
  if (typeof username !== 'string' || !username.trim()) {
    return res.status(400).json({ errorMessage: 'The username is required.' });
  }
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({
      errorMessage: `The password must contain at least ${MIN_PASSWORD_LENGTH} characters.`,
    });
  }
  try {
    if (await User.exists({ username: username.trim() })) {
      return res.status(409).json({ errorMessage: 'Username already taken.' });
    }
    const user = await User.create({ username, password, name, firstname, email });
    return res.status(201).json(authResponse(user));
  } catch (err) {
    return res.status(400).json({ errorMessage: err.message });
  }
});

/**
 * Log in with a username and a password.
 */
router.post('/login', async (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ errorMessage: 'The username and the password are required.' });
  }
  const user = await User.findOne({ username: username.trim() });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ errorMessage: 'Invalid username or password.' });
  }
  return res.json(authResponse(user));
});

/**
 * Get the current user.
 */
router.get('/me', requireLogin, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(401).json({ errorMessage: 'You must be logged in.' });
  }
  return res.json(user);
});

module.exports = router;
