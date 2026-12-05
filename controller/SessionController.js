const express = require('express');
const router = express.Router();
const User = require('../model/user-model');
const { requireAdmin } = require('../middleware/auth');

/**
 * User log in.
 */
router.post('/login', async (req, res) => {
  const { username, password } = req.body ?? {};
  try {
    const user = await User.findOne({ username });
    if (!user || !(await user.comparePassword(password ?? ''))) {
      return res.status(401).json({ errorMessage: 'Invalid username or password.' });
    }
    req.session.user = user.username;
    req.session.role = user.role;
    return res.status(200).send({
      user: req.session.user,
      role: req.session.role,
    });
  } catch {
    return res.status(400).json({ errorMessage: 'Could not log in.' });
  }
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
router.get('/balance', requireAdmin, (req, res) => {
  res.status(200).send({ success: 'Authorized' });
});

module.exports = router;
