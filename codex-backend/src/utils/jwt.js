const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const EXPIRES_IN = '7d';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Secrets that used to be hardcoded here or shipped in .env.example. Treating
// them as "unset" stops a deployment from silently signing tokens that anyone
// holding a copy of this repository could forge.
const PLACEHOLDER_SECRETS = new Set([
  'dev-secret-change-me',
  'change-this-to-a-long-random-string',
  'secret',
  'changeme',
]);

function resolveSecret() {
  const configured = (process.env.JWT_SECRET || '').trim();

  if (configured && !PLACEHOLDER_SECRETS.has(configured) && configured.length >= 32) {
    return configured;
  }

  const reason = !configured
    ? 'JWT_SECRET is not set'
    : PLACEHOLDER_SECRETS.has(configured)
      ? 'JWT_SECRET is still set to a placeholder value'
      : `JWT_SECRET is only ${configured.length} characters (32 minimum)`;

  if (IS_PRODUCTION) {
    throw new Error(
      `${reason}. Refusing to start: anyone could forge a login token. ` +
      'Generate one with `node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"` ' +
      'and put it in codex-backend/.env as JWT_SECRET.'
    );
  }

  console.warn(
    `[codex] ${reason}. Falling back to a random development secret, so every ` +
    'server restart will log everyone out. Create codex-backend/.env to keep sessions alive.'
  );
  return crypto.randomBytes(32).toString('hex');
}

const SECRET = resolveSecret();

function signToken(userId) {
  return jwt.sign({ sub: userId }, SECRET, { expiresIn: EXPIRES_IN });
}

function verifyToken(token) {
  return jwt.verify(token, SECRET);
}

module.exports = { signToken, verifyToken };
