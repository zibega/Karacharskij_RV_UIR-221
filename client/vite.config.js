import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {

  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': env.API_URL, // Proxy API requests to the Express server
      },
      allowedHosts: (env.ALLOWED_HOSTS || "").split(","),
      watch: {
        usePolling: true,
      },
    },
    build: {
      outDir: 'dist', // Ensure output directory is named 'dist'
    },
  }
});
