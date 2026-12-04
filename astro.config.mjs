import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://basher007.github.io',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  image: {
    // Astro's default service uses sharp; explicit for clarity.
    service: { entrypoint: 'astro/assets/services/sharp' },
  },
});
