import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                enIndex: resolve(__dirname, 'en/index.html'),
                enStoritve: resolve(__dirname, 'en/storitve/index.html'),
                enKontakt: resolve(__dirname, 'en/kontakt/index.html'),
                enFaq: resolve(__dirname, 'en/faq/index.html'),
                enBlogIndex: resolve(__dirname, 'en/blog/index.html'),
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
