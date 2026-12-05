const mongoose = require('mongoose');

const CastMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    character: String,
    profileUrl: String,
  },
  { _id: false },
);

const FilmSchema = new mongoose.Schema(
  {
    tmdbId: { type: Number, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    originalTitle: String,
    overview: String,
    releaseDate: Date,
    year: { type: Number, index: true },
    runtime: Number,
    posterUrl: String,
    genres: { type: [String], index: true },
    cast: [CastMemberSchema],
    directors: [String],
    tmdbRating: Number,
    tmdbVoteCount: Number,
    // Average of the users' ratings (1 to 5), kept up to date by the Review model.
    ratingAverage: { type: Number, default: null, index: true },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Film', FilmSchema);
