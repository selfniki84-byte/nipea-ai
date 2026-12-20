// Sample the all-path rule independently from global HOLD and calculator checks.
export async function transform(request) {
  const issues = [];
  for (const path of ['/', '/draws', '/privacy', '/robots.txt', '/sitemap.xml', '/updates/sitemap.xml']) {
    for (const query of ['', '?probe=1', '']) {
      const url = 'https://mapleentry.com' + path + query;
      try {
        const response = await request(url, { method: 'HEAD', redirect: 'manual',
          credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(10000) });
        const marker = response.headers.get('x-mapleentry-query');
        if (response.status !== 200 || marker !== (query ? 'v1' : null) ||
            response.headers.get('x-robots-tag') !== 'noindex' ||
            response.headers.get('referrer-policy') !== 'no-referrer')
          issues.push(url + ' failed protected hold');
      } catch {
        issues.push(url + ' unavailable');
      }
    }
  }
  return issues;
}

if (import.meta.main) {
  const issues = await transform(fetch);
  console.log(issues.length ? issues.join('\n') : 'Protected hold samples passed');
  process.exitCode = Number(Boolean(issues.length));
}
