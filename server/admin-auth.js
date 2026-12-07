import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE_NAME = 'saleem_portfolio_admin';
const SESSION_SECONDS = 8 * 60 * 60;

function secret() {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) throw new Error('ADMIN_SESSION_SECRET must contain at least 32 characters.');
  return value;
}

function signature(value) {
  return createHmac('sha256', secret()).update(value).digest('base64url');
}

function safeEqual(left, right) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function checkPassword(candidate) {
  const configured = process.env.ADMIN_PASSWORD;
  if (!configured || configured.length < 16 || typeof candidate !== 'string') return false;
  return safeEqual(candidate, configured);
}

export function createSession() {
  const payload = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS })).toString('base64url');
  return `${payload}.${signature(payload)}`;
}

export function isAuthenticated(req) {
  try {
    const cookies = Object.fromEntries((req.headers.cookie ?? '').split(';').map((part) => {
      const [key, ...value] = part.trim().split('=');
      return [key, value.join('=')];
    }));
    const token = cookies[COOKIE_NAME];
    if (!token) return false;
    const [payload, supplied, extra] = token.split('.');
    if (!payload || !supplied || extra) return false;
    if (!safeEqual(supplied, signature(payload))) return false;
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Number.isInteger(claims.exp) && claims.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function sessionCookie(token = '') {
  const secure = process.env.VERCEL || process.env.NODE_ENV === 'production' ? '; Secure' : '';
  const age = token ? `; Max-Age=${SESSION_SECONDS}` : '; Max-Age=0';
  return `${COOKIE_NAME}=${token}; Path=/api/admin; HttpOnly; SameSite=Strict${age}${secure}`;
}

export function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    const actual = new URL(origin).origin;
    const configured = process.env.SITE_ORIGIN;
    const requestHost = req.headers['x-forwarded-host'] || req.headers.host;
    const requestProtocol = req.headers['x-forwarded-proto'] || 'https';
    const requestOrigin = requestHost ? `${requestProtocol}://${requestHost}` : '';
    return actual === (configured ? new URL(configured).origin : requestOrigin) && actual === requestOrigin;
  } catch {
    return false;
  }
}

export function sendJson(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.end(JSON.stringify(body));
}

export function validateContent(value) {
  const requiredArrays = ['projects', 'skillCategories', 'educationHistory', 'relevantCoursework', 'certifications', 'achievements', 'experiences', 'readingList', 'quickFacts', 'socials', 'marqueeKeywords'];
  if (!value || typeof value !== 'object' || Array.isArray(value) || !value.personal || typeof value.personal !== 'object') return 'Portfolio content must include a personal profile object.';
  for (const key of requiredArrays) if (!Array.isArray(value[key])) return `Portfolio content is missing the ${key} list.`;
  if (!value.personal.name || !value.personal.email) return 'Name and contact email are required.';
  const raw = JSON.stringify(value);
  if (Buffer.byteLength(raw) > 900_000) return 'Portfolio content must be smaller than 900 KB.';
  const walk = (item) => {
    if (typeof item === 'string') {
      if (item.length > 20_000) throw new Error('A text field is too long.');
      return;
    }
    if (Array.isArray(item)) return item.forEach(walk);
    if (item && typeof item === 'object') {
      for (const [key, child] of Object.entries(item)) {
        if (/(url|link)$/i.test(key) && child && typeof child === 'string' && !(child.startsWith('/') && !child.startsWith('//') && !child.includes('\\')) && !/^https?:\/\//i.test(child)) throw new Error(`${key} must be a relative path or an http(s) URL.`);
        walk(child);
      }
    }
  };
  try { walk(value); }
  catch (error) { return error instanceof Error ? error.message : 'Portfolio content is invalid.'; }
  return null;
}
