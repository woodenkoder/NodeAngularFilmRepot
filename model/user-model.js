const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

require('mongoose-type-email');

const SALT_WORK_FACTOR = 10;

/** Names of the personal film lists of a user. */
const LISTS = ['watchlist', 'favorites', 'watched'];

const filmList = { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Film' }], default: [] };

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    role: { type: Number, default: 0 },
    firstname: String,
    name: String,
    email: mongoose.SchemaTypes.Email,
    watchlist: filmList,
    favorites: filmList,
    watched: filmList,
  },
  {
    toJSON: {
      // Never send the password hash or the lists in user objects.
      transform(doc, ret) {
        delete ret.password;
        delete ret.__v;
        for (const list of LISTS) {
          delete ret[list];
        }
        return ret;
      },
    },
  },
);

// Hash the password before saving, only when it is new or modified.
UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, SALT_WORK_FACTOR);
});

UserSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', UserSchema);
User.LISTS = LISTS;

module.exports = User;
