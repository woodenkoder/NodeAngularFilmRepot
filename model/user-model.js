const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

require('mongoose-type-email');

const SALT_WORK_FACTOR = 10;

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: Number, default: 0 },
  firstname: String,
  name: String,
  email: mongoose.SchemaTypes.Email,
});

// Hash the password before saving, only when it is new or modified.
UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, SALT_WORK_FACTOR);
});

UserSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
