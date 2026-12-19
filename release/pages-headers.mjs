// Keep all hosts out of search until the owner enables a fresh master build.
export function pagesHeaders(env) {
  const release = env.MAPLEENTRY_INDEXING === 'enabled';
  if (release && (env.CF_PAGES !== '1' || env.CF_PAGES_BRANCH !== 'master' ||
      env.NEXT_PUBLIC_SITE_URL !== 'https://mapleentry.com')) {
    throw new Error('Indexing requires the Cloudflare Pages master build for mapleentry.com');
  }
  const defaults = `/*
  X-Robots-Tag: noindex
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  X-Frame-Options: DENY
`;
  // Pages processes matching rules in file order. Other hosts keep noindex.
  return defaults + (release ? `
https://mapleentry.com/*
  ! X-Robots-Tag
` : '');
}
