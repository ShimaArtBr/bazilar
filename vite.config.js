/**
 * @file vite.config.js
 * @description ConfiguraÃ§Ã£o Vite para o BaZi PWA.
 *
 * MIGRAÃ‡ÃƒO (REQ-04): sw-hash-inject manual â†’ vite-plugin-pwa (injectManifest).
 * - strategy: 'injectManifest' preserva public/sw.js como arquivo-fonte.
 * - self.__WB_MANIFEST substitui CACHE_ASSETS manual com hashes reais dos bundles.
 * - injectRegister: false â€” registro manual em src/app.js preservado.
 * - O plugin gera dist/sw.js com __WB_MANIFEST injetado automaticamente.
 * - getBuildHash() mantÃ©m CACHE_VERSION dinÃ¢mico â†’ limpeza de cache no activate.
 *
 * ADIÃ‡ÃƒO: apoie.html declarado como segundo entry point (build.rollupOptions.input)
 * para que o Vite o inclua no dist e a Vercel sirva /apoie via cleanUrls.
 *
 * VARIÃVEIS DE AMBIENTE VERCEL (Settings â†’ Environment Variables):
 * VITE_BAZI_STEMS_V2=0
 * VITE_BAZI_SOLAR_V2=0
 * VITE_BAZI_JIEQI_V2=0
 * VITE_BAZI_EPHEM_V2=0
 */

import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { createHash } from 'crypto';
import { resolve } from 'path';

/**
 * Gera um hash de build determinÃ­stico de 8 caracteres.
 * Usado para CACHE_VERSION no sw.js â€” garante que activate limpe caches antigos.
 * @returns {string}
 */
function getBuildHash() {
  if (process.env.GIT_SHA) return process.env.GIT_SHA.slice(0, 8);
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 8);
  return createHash('sha256').update(Date.now().toString()).digest('hex').slice(0, 8);
}

export default defineConfig(() => {
  const buildHash = getBuildHash();

  return {
    root: '.',
    publicDir: 'public',

    build: {
      outDir: 'dist',
      emptyOutDir: true,
      rollupOptions: {
        input: {
         main:  resolve(__dirname, 'index.html'),
        apoie: resolve(__dirname, 'apoie.html'),
        trilha: resolve(__dirname, 'trilha/index.html'),
        trilha_level01: resolve(__dirname, 'trilha/level-01.html'),
        trilha_level02: resolve(__dirname, 'trilha/level-02.html'),
        trilha_level03: resolve(__dirname, 'trilha/level-03.html'),
        trilha_level04: resolve(__dirname, 'trilha/level-04.html'),
        trilha_level05: resolve(__dirname, 'trilha/level-05.html'),
        trilha_level06: resolve(__dirname, 'trilha/level-06.html'),
        trilha_level07: resolve(__dirname, 'trilha/level-07.html'),
        trilha_level08: resolve(__dirname, 'trilha/level-08.html'),
        trilha_level09: resolve(__dirname, 'trilha/level-09.html'),
        trilha_level10: resolve(__dirname, 'trilha/level-10.html'),
        trilha_level11: resolve(__dirname, 'trilha/level-11.html'),
        trilha_level12: resolve(__dirname, 'trilha/level-12.html'),
        trilha_int_level05: resolve(__dirname, 'trilha/interativos/level-05.html'),
        trilha_int_level06: resolve(__dirname, 'trilha/interativos/level-06.html'),
        trilha_int_level07: resolve(__dirname, 'trilha/interativos/level-07.html'),
        trilha_int_level09: resolve(__dirname, 'trilha/interativos/level-09.html'),
        trilha_int_level10: resolve(__dirname, 'trilha/interativos/level-10.html'),
        trilha_int_level12: resolve(__dirname, 'trilha/interativos/level-12.html'),
        },
      },
    },

    // ExpÃµe o hash para flags.js e sw.js (substituiÃ§Ã£o via define no bundle)
    define: {
      '__BUILD_HASH__': JSON.stringify(buildHash),
    },

    plugins: [
      VitePWA({
        strategies: 'injectManifest',
        srcDir: 'public',
        filename: 'sw.js',
        injectRegister: false,
        manifest: {
          name: 'BaZi å…«å­— â€” Quatro Pilares',
          short_name: 'BaZi',
          description: 'Calcule seu Mapa BaZi com precisÃ£o astronÃ´mica.',
          start_url: '/',
          display: 'standalone',
          background_color: '#0F0E0A',
          theme_color: '#0F0E0A',
          icons: [
            {
              src: '/icons/icon-192.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: '/icons/icon-512.png',
              sizes: '512x512',
              type: 'image/png',
            },
          ],
        },
        injectManifestConfig: {
          globPatterns: ['**/*.{html,js,css,png,svg,ico,json,woff2}'],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
    ],
  };
});

