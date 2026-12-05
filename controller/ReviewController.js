const express = require('express');
const mongoose = require('mongoose');
const Film = require('../model/film-model');
const Review = require('../model/review-model');
const { requireLogin } = require('../middleware/auth');

// Mounted on /api/films/:id/reviews.
const router = express.Router({ mergeParams: true });

const ADMIN_ROLE = 1;

/**
 * Check that the film of the :id parameter exists.
 */
async function findFilm(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id) || !(await Film.exists({ _id: req.params.id }))) {
    return res.status(404).json({ errorMessage: 'Film not found.' });
  }
  return next();
}

router.use(findFilm);

/**
 * List the reviews of a film, newest first, with the username of their authors.
 */
router.get('/', async (req, res) => {
  const reviews = await Review.find({ film: req.params.id })
    .sort({ updatedAt: -1 })
    .populate('user', 'username');
  res.json(reviews);
});

/**
 * Create or update the review of the current user.
 * Body: { rating: 1-5, comment? }
 */
router.put('/me', requireLogin, async (req, res) => {
  const { rating, comment = '' } = req.body ?? {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ errorMessage: 'The rating must be an integer from 1 to 5.' });
  }
  if (typeof comment !== 'string' || comment.length > Review.MAX_COMMENT_LENGTH) {
    return res.status(400).json({
      errorMessage: `The comment must be a text of at most ${Review.MAX_COMMENT_LENGTH} characters.`,
    });
  }
  const filter = { film: req.params.id, user: req.user.id };
  const existing = await Review.exists(filter);
  const review = await Review.findOneAndUpdate(
    filter,
    { rating, comment },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  ).populate('user', 'username');
  await Review.updateFilmRating(req.params.id);
  return res.status(existing ? 200 : 201).json(review);
});

/**
 * Delete a review. Allowed for its author and for admins.
 */
router.delete('/:reviewId', requireLogin, async (req, res) => {
  const review = mongoose.isValidObjectId(req.params.reviewId)
    ? await Review.findOne({ _id: req.params.reviewId, film: req.params.id })
    : null;
  if (!review) {
    return res.status(404).json({ errorMessage: 'Review not found.' });
  }
  if (String(review.user) !== req.user.id && req.user.role !== ADMIN_ROLE) {
    return res.status(403).json({ errorMessage: 'You can only delete your own reviews.' });
  }
  await review.deleteOne();
  await Review.updateFilmRating(req.params.id);
  return res.status(204).end();
});

module.exports = router;
