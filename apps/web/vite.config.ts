import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Vite config for the Admin Web. See https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
});
