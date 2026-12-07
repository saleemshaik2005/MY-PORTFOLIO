import { checkPassword, createSession, isAuthenticated, sameOrigin, sendJson, sessionCookie } from '../../server/admin-auth.js';

export default async function handler(req, res) {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method === 'POST') {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: 'Request origin could not be verified.' });
    const password = req.body?.password;
    if (!checkPassword(password)) return sendJson(res, 401, { error: 'Password is incorrect or editor access is not configured.' });
    res.setHeader('Set-Cookie', sessionCookie(createSession()));
    return sendJson(res, 200, { ok: true });
  }
  if (req.method === 'DELETE') {
    if (!sameOrigin(req) || !isAuthenticated(req)) return sendJson(res, 403, { error: 'Sign-in required.' });
    res.setHeader('Set-Cookie', sessionCookie());
    return sendJson(res, 200, { ok: true });
  }
  res.setHeader('Allow', 'POST, DELETE');
  return sendJson(res, 405, { error: 'Method not allowed.' });
}
