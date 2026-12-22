import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';

// Optional plugins for one machine, in a git-ignored vite.local.js
// The path is a computed URL because esbuild resolves a literal import path while bundling this config, even if the file is absent
const localUrl = new URL('./vite.local.js', import.meta.url);
const local = existsSync(localUrl) ? (await import(localUrl.href)).default : [];

// `npm run dev`: the dashboard runs against the live site's public content (/api goes to designtales.dev), and you
// see it as a signed-in Cohort 3 student without signing in. Nothing here is part of the build.
const devData = {
  name: 'dev-data',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url === '/api/me') { res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify({ data: { email: 'you@local.test', name: 'You', role: 'student', cohort: 3 } })); }
      next();
    });
  },
};

export default defineConfig({
  plugins: [...local, devData, react()],
  server: { proxy: { '/api': { target: 'https://designtales.dev', changeOrigin: true, headers: { 'user-agent': 'Mozilla/5.0' } } } },
});
