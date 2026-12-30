import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://fmbrand.github.io',
  base: '/fmprotfolio/',
  integrations: [react()]
});
