const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Sign a JWT for a user. The payload holds the user id, username and role.
 */
function signToken(user) {
  return jwt.sign({ sub: user.id, username: user.username, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

/**
 * Read the "Authorization: Bearer <token>" header and set req.user when the token is valid.
 * Requests without a valid token go on as anonymous requests.
 */
function authenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme === 'Bearer' && token) {
    try {
      const payload = jwt.verify(token, config.jwtSecret);
      req.user = { id: payload.sub, username: payload.username, role: payload.role };
    } catch {
      // Invalid or expired token: treated as anonymous.
    }
  }
  next();
}

/**
 * Only let authenticated users through.
 */
function requireLogin(req, res, next) {
  if (req.user) {
    return next();
  }
  return res.status(401).json({ errorMessage: 'You must be logged in.' });
}

/**
 * Only let admins (role 1) through.
 */
function requireAdmin(req, res, next) {
  return requireLogin(req, res, () => {
    if (req.user.role === 1) {
      return next();
    }
    return res.status(403).json({ errorMessage: 'Access Denied.' });
  });
}

module.exports = { signToken, authenticate, requireLogin, requireAdmin };
