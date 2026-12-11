// @ts-check
import { defineConfig } from 'astro/config';

// {{TODO: final production domain}}. Used for canonical URLs, the sitemap and Open Graph tags.
const SITE_URL = 'https://hyprlabs.example';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'directory',
  },
});
