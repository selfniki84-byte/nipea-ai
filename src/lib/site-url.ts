const RESERVED_HOST = /(^|\.)(localhost|local|test|invalid|example|example\.(com|net|org))$/;
const LOCAL_ADDRESS = /^(127\.|0\.0\.0\.0$|\[::1?\]$|\[::ffff:7f[0-9a-f]{2}:)/;

function parseOrigin(value: string): URL {
  // URL alone repairs missing slashes, dot segments and empty query/fragment
  // markers. Accept only an authority and optional trailing slashes as input.
  if (!/^https?:\/\/[^/\\@?#\s]+\/*$/i.test(value) || /:\/*$/.test(value) || !URL.canParse(value)) {
    throw new Error('NEXT_PUBLIC_SITE_URL must be an HTTP(S) origin without credentials, path, query or fragment.');
  }

  const url = new URL(value);
  const host = url.hostname.replace(/\.$/, '');
  const validLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
  if (!host.startsWith('[') && (host.length > 253 || host.split('.').some((label) => !validLabel.test(label)))) {
    throw new Error('NEXT_PUBLIC_SITE_URL has an invalid hostname.');
  }
  return url;
}

/**
 * These URLs are prerendered. Vercel must expose system variables at build
 * time. Other production builders must also set VERCEL_ENV=production and
 * NEXT_PUBLIC_SITE_URL to the verified permanent HTTPS origin. Never promote
 * a preview artifact. NODE_ENV=production also applies to local and CI builds.
 */
export function getSiteUrl(): string {
  const production = process.env.VERCEL_ENV === 'production';
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (!configured) {
    if (production) throw new Error('Set NEXT_PUBLIC_SITE_URL before building for production.');
    return 'http://localhost:3000';
  }

  const url = parseOrigin(configured);
  const host = url.hostname.replace(/\.$/, '');
  // Only an explicitly configured, confirmed production alias may use vercel.app.
  const unverifiedAlias = host.endsWith('.vercel.app') &&
    host !== process.env.VERCEL_PROJECT_PRODUCTION_URL;

  if (production && (
    url.protocol !== 'https:' ||
    RESERVED_HOST.test(host) ||
    LOCAL_ADDRESS.test(host) ||
    unverifiedAlias
  )) {
    throw new Error('Production requires a permanent public HTTPS origin in NEXT_PUBLIC_SITE_URL.');
  }
  return url.origin;
}
