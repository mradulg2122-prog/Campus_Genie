// ============================================================
// config/envValidator.js — Validates required environment
// variables at server startup. Crashes early with a clear
// message instead of failing mysteriously at runtime.
// ============================================================

const REQUIRED_ENV_VARS = [
  { key: 'MONGO_URI',             description: 'MongoDB connection string' },
  { key: 'JWT_SECRET',            description: 'JWT access token signing secret' },
  { key: 'JWT_REFRESH_SECRET',    description: 'JWT refresh token signing secret' },
];

const WARN_ENV_VARS = [
  { key: 'CORS_ORIGIN',           description: 'CORS allowed origin (defaults to localhost:5173)' },
  { key: 'PORT',                  description: 'Server port (defaults to 5000)' },
  { key: 'JWT_EXPIRES_IN',        description: 'Access token expiry (defaults to 7d)' },
  { key: 'JWT_REFRESH_EXPIRES_IN',description: 'Refresh token expiry (defaults to 30d)' },
];

const INSECURE_DEFAULTS = [
  'campusgenie_dev_jwt_secret_change_in_prod',
  'campusgenie_dev_refresh_secret_change_in_prod',
  'changeme',
  'secret',
  'password',
];

export function validateEnv() {
  const errors = [];
  const warnings = [];

  // Check required vars
  for (const { key, description } of REQUIRED_ENV_VARS) {
    if (!process.env[key]) {
      errors.push(`  ❌ Missing: ${key} — ${description}`);
    }
  }

  if (errors.length > 0) {
    console.error('\n🚨 FATAL: Missing required environment variables:');
    errors.forEach((e) => console.error(e));
    console.error('\nSet them in your .env file and restart.\n');
    process.exit(1);
  }

  // Warn about insecure defaults in production
  if (process.env.NODE_ENV === 'production') {
    for (const { key } of REQUIRED_ENV_VARS) {
      const val = process.env[key];
      if (val && INSECURE_DEFAULTS.some((d) => val.includes(d))) {
        warnings.push(`  ⚠️  ${key} is using an insecure default value. Change it immediately!`);
      }
    }

    if (warnings.length > 0) {
      console.warn('\n⚠️  SECURITY WARNING: Insecure environment configuration detected:');
      warnings.forEach((w) => console.warn(w));
      console.warn('');
    }
  }

  // Check optional (warn only)
  for (const { key, description } of WARN_ENV_VARS) {
    if (!process.env[key]) {
      warnings.push(`  ℹ️  Optional missing: ${key} — ${description}`);
    }
  }

  return { warnings };
}
