// Configuración de Vite para reconocer y compilar los componentes .vue.
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: '/Gestion-de-Mobiliarion-Uleam/'
})
