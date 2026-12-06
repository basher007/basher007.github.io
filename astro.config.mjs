import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://xn--90abjb4abb6k.xn--p1ai',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  image: {
    // Astro's default service uses sharp; explicit for clarity.
    service: { entrypoint: 'astro/assets/services/sharp' },
  },
});
