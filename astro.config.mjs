// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// {{TODO: final production domain}}. Used for canonical URLs, the sitemap, robots.txt and Open Graph tags.
const SITE_URL = 'https://hyprlabs.example';

// Internal or utility pages that should never be listed in the sitemap.
const EXCLUDE = ['/styleguide', '/404'];

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      filter: (page) => !EXCLUDE.some((path) => new URL(page).pathname.replace(/\/$/, '') === path),
    }),
  ],
});
