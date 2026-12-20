import { defineConfig } from 'astro/config';

/* Static site. Everything in public/ (css, js, img, /privacy, /support,
   /survey) is copied as-is, so the old URLs keep working. */
export default defineConfig({
  site: 'https://rilo.one',
});
