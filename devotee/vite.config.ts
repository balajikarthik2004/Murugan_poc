import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { createStoreCheckoutHandler } from './api/store-checkout';

function storeCheckout(mode: string): Plugin {
  const handle = createStoreCheckoutHandler(loadEnv(mode, process.cwd(), 'RAZORPAY_'));
  const install = (server: Pick<import('vite').ViteDevServer, 'middlewares'>) => {
    server.middlewares.use('/api/store-checkout', (req, res) => {
      void handle(req, res);
    });
  };
  return {
    name: 'temple-store-checkout',
    configureServer: install,
    configurePreviewServer: install,
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), storeCheckout(mode)],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@shared': path.resolve(__dirname, './src/shared'),
    },
  },
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          charts: ['recharts'],
        },
      },
    },
  },
}));
