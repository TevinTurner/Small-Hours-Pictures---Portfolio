// @ts-check
import { defineConfig } from 'astro/config';

// When the site has its real address, set it here (used for links shared on social media).
export default defineConfig({
  // site: 'https://smallhourspictures.com',
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
  // the résumé page was removed (December 27, 2026): old links land on About
  // Beat Sheet and the studio playbook came down January 2, 2027: old links land on the process page
  redirects: {
    '/resume': '/about',
    '/tools/beat-sheet': '/tools/how-i-work',
    '/tools/studio-playbook': '/tools/how-i-work',
  },
  // start loading a page as soon as a visitor hovers or focuses its link, so the click feels instant
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
