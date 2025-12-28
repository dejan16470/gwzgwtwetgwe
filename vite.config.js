import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                storitve: resolve(__dirname, 'storitve/index.html'),
                kontakt: resolve(__dirname, 'kontakt/index.html'),
                faq: resolve(__dirname, 'faq/index.html'),
                blogIndex: resolve(__dirname, 'blog/index.html'),
                blogAutomatizacija: resolve(__dirname, 'blog/avtomatizacija-poslovanja-za-mala-podjetja.html'),
                blogProfessionalSite: resolve(__dirname, 'blog/zakaj-mala-podjetja-potrebujejo-profesionalno-spletno-stran.html'),
            },
        },
    },
});
