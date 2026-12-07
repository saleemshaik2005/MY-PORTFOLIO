import { isAuthenticated, sameOrigin, sendJson, validateContent } from '../../server/admin-auth.js';

const OWNER = 'saleemshaik2005';
const REPOSITORY = 'MY-PORTFOLIO';
const BRANCH = 'main';
const CONTENT_PATH = 'src/data/portfolioContent.json';

function githubHeaders() {
  const token = process.env.GITHUB_CONTENT_TOKEN;
  if (!token) throw new Error('GitHub content access is not configured yet.');
  return { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
}

async function githubRequest(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...githubHeaders(), ...options.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(response.status === 404 ? 'Portfolio content file was not found on GitHub.' : 'GitHub could not save the portfolio update. Check the editor setup and token permissions.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export default async function handler(req, res) {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (!isAuthenticated(req)) return sendJson(res, 401, { error: 'Sign in to the private editor first.' });
  if (req.method === 'GET') {
    try {
      const result = await githubRequest(`https://api.github.com/repos/${OWNER}/${REPOSITORY}/contents/${CONTENT_PATH}?ref=${BRANCH}`);
      const content = JSON.parse(Buffer.from(result.content, 'base64').toString('utf8'));
      return sendJson(res, 200, content);
    } catch (error) {
      return sendJson(res, error.status === 404 ? 404 : 503, { error: error.message || 'Unable to load portfolio content.' });
    }
  }
  if (req.method === 'PUT') {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: 'Request origin could not be verified.' });
    const validationError = validateContent(req.body);
    if (validationError) return sendJson(res, 400, { error: validationError });
    try {
      const endpoint = `https://api.github.com/repos/${OWNER}/${REPOSITORY}/contents/${CONTENT_PATH}`;
      const current = await githubRequest(`${endpoint}?ref=${BRANCH}`);
      const text = `${JSON.stringify(req.body, null, 2)}\n`;
      const result = await githubRequest(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Update portfolio content from private editor', content: Buffer.from(text).toString('base64'), sha: current.sha, branch: BRANCH }),
      });
      return sendJson(res, 200, { ok: true, commit: result.commit?.sha || '' });
    } catch (error) {
      return sendJson(res, error.status === 409 || error.status === 422 ? 409 : 503, { error: error.message || 'Unable to save portfolio content.' });
    }
  }
  res.setHeader('Allow', 'GET, PUT');
  return sendJson(res, 405, { error: 'Method not allowed.' });
}
