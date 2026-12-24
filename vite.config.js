import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build`         normal build for Vercel, in dist/
// `npm run build:single`  everything in one HTML file, in dist-single/
export default defineConfig(({ mode }) =>
  mode === 'single'
    ? { plugins: [viteSingleFile()], build: { outDir: 'dist-single' } }
    : {}
);
