const crypto = require('crypto');
const express = require('express');

const secret = () => process.env.AUTH_SECRET || process.env.APP_PASSWORD || 'dev-secret';
const enabled = () => !!process.env.APP_PASSWORD;
const sign = (payload) => crypto.createHmac('sha256', secret()).update(payload).digest('hex');

function makeToken() {
  const exp = String(Date.now() + 1000 * 60 * 60 * 24 * 90); // 90 days
  return `${exp}.${sign(exp)}`;
}

function validToken(token) {
  if (!token) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const expected = sign(exp);
  return sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

const bearer = (req) => (req.headers.authorization || '').replace('Bearer ', '');

const authRouter = express.Router();

authRouter.get('/status', (req, res) => {
  res.json({ required: enabled(), authenticated: !enabled() || validToken(bearer(req)) });
});

authRouter.post('/login', (req, res) => {
  if (!enabled()) return res.json({ token: '' });
  const given = Buffer.from(String(req.body.password || ''));
  const real = Buffer.from(process.env.APP_PASSWORD);
  const ok = given.length === real.length && crypto.timingSafeEqual(given, real);
  if (!ok) return res.status(401).json({ error: 'Wrong password' });
  res.json({ token: makeToken() });
});

function requireAuth(req, res, next) {
  if (!enabled() || validToken(bearer(req))) return next();
  res.status(401).json({ error: 'Please log in' });
}

module.exports = { authRouter, requireAuth };
