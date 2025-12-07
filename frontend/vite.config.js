import react from '@vitejs/plugin-react-swc';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    cors: false,
  },
  resolve: {
    alias: {}, // This is now at the correct level
  },
});