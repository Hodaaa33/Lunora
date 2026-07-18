// Sessions live in Postgres (via connect-pg-simple), not memory, so logins survive a restart.
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const { pool } = require('./db');

module.exports = {
  store: new pgSession({
    pool,
    tableName: 'session',
    createTableIfMissing: true,
  }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  },
};
