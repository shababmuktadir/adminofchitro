import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    port: 5173, // ডিফল্ট পোর্ট
    open: true  // রান করার সাথে সাথে ব্রাউজারে ওপেন হবে
  }
});