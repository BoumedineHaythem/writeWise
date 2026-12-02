// Preview-only Vite config: same app, but /api goes to the throwaway verify API on port 3011,
// so checks never touch the database behind the usual port 3001.
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  root: new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
  plugins: [react()],
  server: {
    proxy: { '/api': 'http://localhost:3011' },
  },
});
