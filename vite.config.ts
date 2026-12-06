import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import {writeSeoFiles} from './scripts/seoFiles';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = (env.VITE_SITE_URL || process.env.VITE_SITE_URL || 'https://devnovatools.com')
    .trim()
    .replace(/\/+$/, '');
  const gscVerification = (
    env.VITE_GOOGLE_SITE_VERIFICATION ||
    process.env.VITE_GOOGLE_SITE_VERIFICATION ||
    ''
  ).trim();

  return {
    plugins: [
      react(),
      tailwindcss(),
      // Automatically keeps public/sitemap.xml, public/robots.txt, and static HTML tags
      // synchronized with the centralized tool registry and configured production domain.
      {
        name: 'devnovatools-seo-generator',
        buildStart(): void {
          writeSeoFiles(__dirname, siteUrl);
        },
        configureServer(): void {
          writeSeoFiles(__dirname, siteUrl);
        },
        transformIndexHtml(html: string) {
          const updatedHtml = html.replace(/https:\/\/devnovatools\.com/g, siteUrl);
          if (!gscVerification) {
            return updatedHtml;
          }
          return {
            html: updatedHtml,
            tags: [
              {
                tag: 'meta',
                attrs: {
                  name: 'google-site-verification',
                  content: gscVerification,
                },
                injectTo: 'head' as const,
              },
            ],
          };
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/pdf-lib/')) {
              return 'pdf-lib-vendor';
            }
            if (id.includes('node_modules/pdfjs-dist/')) {
              return 'pdfjs-vendor';
            }
            return undefined;
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
