// notFound: no route matched. errorHandler: something threw or called next(err).
function notFound(req, res) {
  res.status(404).render('404', { pageTitle: 'Page Not Found' });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).render('error', {
    pageTitle: 'Something Went Wrong',
    message: process.env.NODE_ENV === 'production' ? 'An unexpected error occurred. Please try again.' : err.message,
  });
}

module.exports = { notFound, errorHandler };
