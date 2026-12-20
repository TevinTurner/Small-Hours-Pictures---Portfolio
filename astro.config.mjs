// @ts-check
import { defineConfig } from 'astro/config';

// When the site has its real address, set it here (used for links shared on social media).
export default defineConfig({
  // site: 'https://smallhourspictures.com',
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
});
