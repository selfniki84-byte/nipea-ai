import { NextResponse, type NextRequest } from 'next/server';

import { updatePath, updates } from '@/lib/updates/collection';

// Cache Components streams unknown dynamic paths with a 200 before notFound()
// runs. Reject non-public slugs before streaming, preserving Next's 404 page.
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === '/updates/sitemap.xml' || updates.some(story => updatePath(story) === path)) {
    return NextResponse.next();
  }
  return NextResponse.rewrite(new URL('/_not-found', request.url), { status: 404 });
}

export const config = { matcher: '/updates/:slug' };
