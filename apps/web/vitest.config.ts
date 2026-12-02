import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Component tests run in a simulated browser (jsdom). They never call Supabase:
// tests provide a fake sign-in state with src/test/fakeAuth.tsx.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
