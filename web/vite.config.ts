import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// SvelteKit 3 reads its config from here; svelte.config.js is no longer supported.
export default defineConfig({
  plugins: [
    sveltekit({
      preprocess: vitePreprocess(),
      // Build the SPA into the repo's dashboard/ dir, served by the express server.
      adapter: adapter({
        pages: '../dashboard',
        assets: '../dashboard',
        fallback: 'index.html',
        precompress: false,
        strict: false
      }),
      paths: { base: '' }
    })
  ]
});
