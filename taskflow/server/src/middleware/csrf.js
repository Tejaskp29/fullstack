import {randomBytes, timingSafeEqual} from 'node:crypto';

const COOKIE_NAME = 'taskflow_csrf';
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function csrfCookieOptions() {
  const production = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true' || production,
    sameSite: production ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

export function issueCsrfToken(req, res) {
  const token = req.cookies?.[COOKIE_NAME] || randomBytes(32).toString('base64url');
  if (!req.cookies?.[COOKIE_NAME]) res.cookie(COOKIE_NAME, token, csrfCookieOptions());
  res.set('X-CSRF-Token', token);
  res.json({message: 'CSRF token issued'});
}

export function createCsrfProtection(allowedOrigins) {
  return function csrfProtection(req, res, next) {
    const origin = req.get('origin');
    if (origin && !allowedOrigins.includes(origin)) {
      return res.status(403).json({message: 'Origin not allowed'});
    }

    if (!MUTATING_METHODS.has(req.method)) return next();

    const hasCookieSession = Boolean(req.cookies?.taskflow_token);
    const hasBearerToken = req.headers.authorization?.startsWith('Bearer ');
    if (!hasCookieSession && hasBearerToken) return next();

    const cookieToken = req.cookies?.[COOKIE_NAME];
    const headerToken = req.get('x-csrf-token');
    if (
      typeof cookieToken !== 'string' ||
      typeof headerToken !== 'string' ||
      cookieToken.length !== headerToken.length ||
      !timingSafeEqual(Buffer.from(cookieToken), Buffer.from(headerToken))
    ) {
      return res.status(403).json({message: 'CSRF token missing or invalid'});
    }
    return next();
  };
}
