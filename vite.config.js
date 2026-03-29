import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  plugins: [sveltekit()],
  resolve: {
    alias: {
      $lib: path.resolve('./src/lib')
    }
  },
  test: {
    // Only look for tests inside your src directory
    include: ['src/**/*.{test,spec}.{js,ts}'],
    // Explicitly ignore Nix, build directories, and SvelteKit internals
    exclude: ['node_modules', '.devenv', 'dist', 'build', '.svelte-kit'],
    environment: 'jsdom',
    globals: true,
  }
});
