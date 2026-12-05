/**
 * Only let logged-in users through.
 */
function requireLogin(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.status(403).send({ errorMessage: 'You must be logged in.' });
}

/**
 * Only let admins (role 1) through.
 */
function requireAdmin(req, res, next) {
  return requireLogin(req, res, () => {
    if (req.session.role === 1) {
      return next();
    }
    return res.status(403).send({ errorMessage: 'Access Denied.' });
  });
}

module.exports = { requireLogin, requireAdmin };
