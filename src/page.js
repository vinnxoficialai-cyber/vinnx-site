/**
 * Entry point das paginas de conteudo (produto e paginas legais).
 * Carrega apenas a navbar - as animacoes da home dependem de elementos
 * que nao existem aqui e trariam three.js e Spline junto.
 */

import './components/sem-clique-direito.js';
import { initNavbar } from './components/navbar.js';
import './components/links-planos.js';
import { initSumarioLegal } from './components/sumario-legal.js';

function bootstrap() {
    // Na home quem revela a navbar e a timeline do hero. Aqui nao ha hero,
    // entao a barra ja entra visivel.
    document.getElementById('mainNav')?.classList.add('nav-in');

    try {
        initNavbar();
    } catch (error) {
        console.error('[startup] Failed to initialize navbar:', error);
    }

    try {
        initSumarioLegal();
    } catch (error) {
        console.error('[startup] Failed to initialize legal summary:', error);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
    bootstrap();
}
