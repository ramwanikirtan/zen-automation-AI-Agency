import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://ramwanikirtan.github.io',
  base: '/zen-automation-AI-Agency/',
  output: 'static',
  trailingSlash: 'always',
  i18n: { defaultLocale: 'en', locales: ['en', 'hu'] },
  devToolbar: { enabled: false },
});
