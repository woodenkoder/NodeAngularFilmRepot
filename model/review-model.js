const mongoose = require('mongoose');

const MAX_COMMENT_LENGTH = 2000;

const ReviewSchema = new mongoose.Schema(
  {
    film: { type: mongoose.Schema.Types.ObjectId, ref: 'Film', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: { validator: Number.isInteger, message: 'The rating must be an integer.' },
    },
    comment: { type: String, trim: true, maxlength: MAX_COMMENT_LENGTH, default: '' },
  },
  { timestamps: true },
);

// One review per user and per film.
ReviewSchema.index({ film: 1, user: 1 }, { unique: true });

ReviewSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.__v;
    return ret;
  },
});

/**
 * Recompute the average rating and the number of ratings of a film.
 */
ReviewSchema.statics.updateFilmRating = async function updateFilmRating(filmId) {
  const Film = mongoose.model('Film');
  const [stats] = await this.aggregate([
    { $match: { film: new mongoose.Types.ObjectId(String(filmId)) } },
    { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Film.updateOne(
    { _id: filmId },
    {
      ratingAverage: stats ? Math.round(stats.average * 10) / 10 : null,
      ratingCount: stats ? stats.count : 0,
    },
  );
};

const Review = mongoose.model('Review', ReviewSchema);
Review.MAX_COMMENT_LENGTH = MAX_COMMENT_LENGTH;

module.exports = Review;
