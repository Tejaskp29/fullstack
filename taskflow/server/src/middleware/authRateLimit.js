import {createHash} from 'node:crypto';
import rateLimit from 'express-rate-limit';

const windowMs = 15 * 60 * 1000;

function accountKey(req) {
  const email = typeof req.body?.email === 'string'
    ? req.body.email.trim().toLowerCase()
    : '';
  return createHash('sha256').update(email || req.ip || 'unknown').digest('hex');
}

export const loginIpRateLimit = rateLimit({
  windowMs,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});

export const loginAccountRateLimit = rateLimit({
  windowMs,
  limit: 30,
  keyGenerator: accountKey,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});

export const registerRateLimit = rateLimit({
  windowMs,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
});
