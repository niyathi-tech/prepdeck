import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Same setup as production (see vercel.json): the browser only talks to /api on its own origin
const apiProxy = {
  '/api': {
    target: 'http://localhost:4000',
    rewrite: (path: string) => path.replace(/^\/api/, ''),
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, proxy: apiProxy },
  // `npm run preview` serves the production build, e.g. for Lighthouse runs
  preview: { port: 4173, proxy: apiProxy },
});
