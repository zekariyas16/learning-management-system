const { requireAuth } = require('./requireAuth');

function requireInstructor(req, res, next) {
  requireAuth(req, res, (err) => {
    if (err) return next(err);
    if (req.user?.role !== 'instructor') {
      return res.status(403).json({ message: 'Instructor access required' });
    }
    return next();
  });
}

module.exports = { requireInstructor };

