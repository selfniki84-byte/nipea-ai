import type { MetadataRoute } from 'next';

import { getSiteUrl } from '@/lib/site-url';
import { updatePath, updates } from '@/lib/updates/collection';

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteUrl();
  return [
    { url: origin + '/updates', lastModified: updates[0]?.modified },
    ...updates.map(story => ({ url: origin + updatePath(story), lastModified: story.modified })),
  ];
}
