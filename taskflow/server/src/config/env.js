const PLACEHOLDER_SECRETS = new Set([
  'replace_with_a_long_random_secret',
  'your_jwt_secret',
  'changeme',
  'secret',
]);

export function validateEnvironment(env = process.env) {
  const secret = env.JWT_SECRET;
  if (
    typeof secret !== 'string' ||
    secret.length < 32 ||
    PLACEHOLDER_SECRETS.has(secret.toLowerCase()) ||
    new Set(secret).size < 16 ||
    !/[a-z]/i.test(secret) ||
    !/[0-9]/.test(secret) ||
    !/[^a-z0-9]/i.test(secret)
  ) {
    throw new Error('JWT_SECRET must be a strong, unique secret of at least 32 characters');
  }
}
