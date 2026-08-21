import { defineConfig } from 'vite';
import { resolve } from 'path';
import { readFileSync } from 'fs';

const PARTIALS_DIR = resolve(__dirname, 'src/partials');
const INCLUDE_PATTERN = /^[ \t]*<!--#include\s+([a-z0-9-]+)\s*-->[ \t]*$/gim;

/**
 * Injects src/partials/<name>.html wherever `<!--#include <name>-->` appears.
 * Runs on the dev server and at build time, so the shipped HTML stays fully
 * static and crawlable - navbar and footer links exist in the served markup.
 */
function htmlPartials() {
    return {
        name: 'vinnx-html-partials',
        transformIndexHtml: {
            order: 'pre',
            handler(html) {
                return html.replace(INCLUDE_PATTERN, (match, name) => {
                    const file = resolve(PARTIALS_DIR, `${name}.html`);
                    try {
                        return readFileSync(file, 'utf-8').replace(/\s+$/, '');
                    } catch {
                        throw new Error(
                            `[vinnx-html-partials] Partial nao encontrado: src/partials/${name}.html`
                        );
                    }
                });
            },
        },
    };
}

export default defineConfig({
    root: '.',
    publicDir: 'public',
    // MPA: sem isto o dev server devolve a home para qualquer rota desconhecida.
    appType: 'mpa',
    plugins: [htmlPartials()],
    build: {
        outDir: 'dist',
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                vinnxAutomacao: resolve(__dirname, 'vinnx-automacao.html'),
                privacidade: resolve(__dirname, 'privacidade.html'),
                termos: resolve(__dirname, 'termos.html'),
                exclusaoDeDados: resolve(__dirname, 'exclusao-de-dados.html'),
                notFound: resolve(__dirname, '404.html'),
            },
        },
    },
    server: { port: 5173, open: true },
});
