import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// base: './' zorgt ervoor dat alle paden relatief zijn, zodat de app
// werkt op https://gebruikersnaam.github.io/repo-naam/
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
