
import { defineConfig } from 'vite';

export default defineConfig({
  define: {
    // This allows process.env.API_KEY to work in the browser during production
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY)
  },
  build: {
    target: 'esnext'
  },
  server: {
    historyApiFallback: true
  }
});
