// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://d3jgxjqpbuq7sf.cloudfront.net',
  output: 'static',
  trailingSlash: 'never',
  build: {
    format: 'file',
  },
  compressHTML: true,
  experimental: {
    incrementalBuild: true,
  },
});
