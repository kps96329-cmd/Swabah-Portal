import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative assets work on both a custom domain and username.github.io/repository/.
export default defineConfig({ base: './', plugins: [react()] });
