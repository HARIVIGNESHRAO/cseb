import { defineConfig } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

export default defineConfig([
  ...nextVitals,
  // Keep the existing hydration of browser-only state visible during migration.
  {
    files: ['src/components/{ExamCountdown,Navbar,SavePdfOffline,SavedPdfLibrary,VisitCounter}.js'],
    rules: { 'react-hooks/set-state-in-effect': 'warn' },
  },
  {
    files: ['src/app/offline/page.js'],
    rules: { 'react-hooks/purity': 'warn' }, // Timestamp of the static PDF catalog.
  },
  {
    files: ['src/components/SavedPdfLibrary.js'],
    // Offline navigation needs a document request that the service worker can serve.
    rules: { '@next/next/no-html-link-for-pages': 'warn' },
  },
]);
