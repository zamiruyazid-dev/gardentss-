const fs = require('fs');
const path = require('path');

console.log('🔧 FIXING WHITE SCREEN AND ERRORS...\n');

// Fix 1: Update main.tsx - remove StrictMode causing double renders
const mainTsxPath = path.join(__dirname, '..', 'src', 'main.tsx');
const mainTsxContent = `
import React from 'react';
import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import { ErrorBoundary } from "./app/components/ErrorBoundary";
import "./styles/index.css";

window.addEventListener('unhandledrejection', (event) => {
  const errorMessage = event.reason?.message || '';
  const suppressKeywords = ['MetaMask', 'ethereum', 'web3', 'wallet', 'crypto', 'blockchain'];
  if (suppressKeywords.some(keyword => errorMessage.toLowerCase().includes(keyword.toLowerCase()))) {
    event.preventDefault();
  }
});

window.addEventListener('error', (event) => {
  const errorMessage = event.message || '';
  const suppressKeywords = ['MetaMask', 'ethereum', 'web3', 'wallet', 'inpage.js'];
  if (suppressKeywords.some(keyword => errorMessage.toLowerCase().includes(keyword.toLowerCase()))) {
    event.preventDefault();
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').catch(() => {});
  });
}

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}
`;

fs.writeFileSync(mainTsxPath, mainTsxContent.trim());
console.log('✅ Fixed main.tsx');

// Fix 2: Update vite.config.ts - fix incomplete config
const viteConfigPath = path.join(__dirname, '..', 'vite.config.ts');
const viteConfigContent = `import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: { enabled: false },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,jpeg}'],
        maximumFileSizeToCacheInBytes: 5000000
      }
    })
  ],
  define: {
    'process.env': {},
    global: 'globalThis'
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'react': path.resolve(__dirname, 'node_modules/react'),
      'react-dom': path.resolve(__dirname, 'node_modules/react-dom')
    }
  },
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 1000
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: false
  }
})
`;

fs.writeFileSync(viteConfigPath, viteConfigContent.trim());
console.log('✅ Fixed vite.config.ts');

console.log('\n✅ WHITE SCREEN FIXES COMPLETE!\n');
console.log('Run: cd backend && node fix-white-screen.js');
console.log('Then restart: npm run dev');
