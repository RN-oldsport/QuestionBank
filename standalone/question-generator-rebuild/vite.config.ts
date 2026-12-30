// ساخت مستقل همراه قلم‌ها و سبک‌های محلی
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
export default defineConfig({ plugins: [react(), tailwind()] });
