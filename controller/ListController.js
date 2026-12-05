const express = require('express');
const mongoose = require('mongoose');
const User = require('../model/user-model');
const Film = require('../model/film-model');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();

router.use(requireLogin);

/**
 * Check the :list and :filmId parameters.
 */
async function checkParams(req, res, next) {
  if (!User.LISTS.includes(req.params.list)) {
    return res
      .status(400)
      .json({ errorMessage: `Unknown list. Use one of: ${User.LISTS.join(', ')}.` });
  }
  if (
    !mongoose.isValidObjectId(req.params.filmId) ||
    !(await Film.exists({ _id: req.params.filmId }))
  ) {
    return res.status(404).json({ errorMessage: 'Film not found.' });
  }
  return next();
}

/**
 * Get the three lists of the current user, with their films.
 */
router.get('/lists', async (req, res) => {
  const user = await User.findById(req.user.id).populate(User.LISTS.join(' '));
  if (!user) {
    return res.status(401).json({ errorMessage: 'You must be logged in.' });
  }
  return res.json(Object.fromEntries(User.LISTS.map((list) => [list, user[list]])));
});

/**
 * Add a film to a list. Adding it twice has no effect.
 */
router.put('/lists/:list/:filmId', checkParams, async (req, res) => {
  const { list, filmId } = req.params;
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $addToSet: { [list]: filmId } },
    { new: true },
  );
  if (!user) {
    return res.status(401).json({ errorMessage: 'You must be logged in.' });
  }
  return res.json({ list, filmIds: user[list] });
});

/**
 * Remove a film from a list.
 */
router.delete('/lists/:list/:filmId', checkParams, async (req, res) => {
  const { list, filmId } = req.params;
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $pull: { [list]: filmId } },
    { new: true },
  );
  if (!user) {
    return res.status(401).json({ errorMessage: 'You must be logged in.' });
  }
  return res.json({ list, filmIds: user[list] });
});

module.exports = router;
