// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// ANPASSEN PRO PROJEKT: Die echte Domain des Kunden.
// Sie wird für sitemap.xml und die kanonischen URLs gebraucht — steht hier
// die falsche Domain, zeigen alle canonical-Tags ins Leere.
const SITE = 'https://DOMAIN-DES-KUNDEN.at';

export default defineConfig({
  site: SITE,

  // 'static' ist Absicht: Astro erzeugt fertiges HTML zur Build-Zeit.
  // Damit steht der komplette Inhalt im ausgelieferten Quelltext, ohne dass
  // JavaScript laufen muss — genau das, was für SEO gebraucht wird.
  output: 'static',

  integrations: [sitemap()],

  vite: {
    plugins: [tailwindcss()],
  },
});
