// @ts-check
import { defineConfig } from 'astro/config';

// When the site has its real address, set it here (used for links shared on social media).
export default defineConfig({
  // site: 'https://smallhourspictures.com',
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
  // start loading a page as soon as a visitor hovers or focuses its link, so the click feels instant
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
