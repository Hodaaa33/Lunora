// Route guards, e.g. router.get('/dashboard', requireAuth, dashboardController.show).
function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  next();
}

// Keeps a logged-in user from landing back on /login or /register.
function requireGuest(req, res, next) {
  if (req.session.user) {
    return res.redirect('/');
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.status(403).render('error', {
      pageTitle: 'Access Denied',
      message: 'You do not have permission to view this page.',
    });
  }
  next();
}

module.exports = { requireAuth, requireGuest, requireAdmin };
