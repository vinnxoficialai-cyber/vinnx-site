import '../styles/apresentacao-admin.css';
import { prepararPalco } from './palco-admin.js';

const divulgacao = document.querySelector('#conteudo');
const apresentacao = document.querySelector('#ver-produto');
const linkProduto = divulgacao.querySelector('.ver-produto');
const voltar = apresentacao.querySelector('.vista-admin-voltar');
const titulo = apresentacao.querySelector('h1');
const tituloDivulgacao = document.title;

const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
const chave = 'apresentacaoProduto';
const restauracaoPadrao = history.scrollRestoration;
let mostrandoAdmin = false;
let versaoDaTroca = 0;
let transicao;
let voltando = false;
const palco = prepararPalco(apresentacao, movimentoReduzido);
const janela = apresentacao.querySelector('.vista-admin-janela');
let movimentoDeEntrada;

function enquadrarPalco() {
    movimentoDeEntrada?.abort();
    const interrupcao = new AbortController();
    movimentoDeEntrada = interrupcao;
    const cancelar = () => interrupcao.abort();
    for (const evento of ['pointerdown', 'wheel', 'touchstart', 'keydown']) {
        window.addEventListener(evento, cancelar, { once: true, passive: true, signal: interrupcao.signal });
    }
    // Na gravação, 17 quadros de espera antecedem a rolagem de 300 px.
    // Estes pontos são as posições medidas a 30 fps, normalizadas à altura da vitrine.
    const curva = [0, .023, .09, .207, .38, .603, .823, .99, .99, 1];
    const inicio = performance.now() + 560;
    const yInicial = scrollY;
    const nav = document.querySelector('#mainNav').getBoundingClientRect().bottom;
    const area = janela.getBoundingClientRect();
    const topoFinal = Math.max(nav + 12, nav + (innerHeight - nav - area.height) * .5 + innerHeight * .035);
    const distancia = Math.max(0, area.top - topoFinal);
    function avancar(agora) {
        if (interrupcao.signal.aborted || !mostrandoAdmin) return;
        if (agora >= inicio) {
            const indice = Math.min((agora - inicio) * .03, curva.length - 1);
            const base = Math.floor(indice);
            const peso = curva[base] + ((curva[base + 1] ?? 1) - curva[base]) * (indice - base);
            window.scrollTo({ top: yInicial + distancia * peso, behavior: 'instant' });
            if (indice === curva.length - 1) { cancelar(); return; }
        }
        requestAnimationFrame(avancar);
    }
    if (movimentoReduzido.matches) {
        window.scrollTo({ top: yInicial + distancia, behavior: 'instant' });
        cancelar();
    } else requestAnimationFrame(avancar);
}

function mostrarDestino(animar = true) {
    const abrirAdmin = location.hash === linkProduto.hash;
    const posicao = history.state?.[chave]?.posicao;
    if (!abrirAdmin && !posicao) history.scrollRestoration = restauracaoPadrao;
    if (mostrandoAdmin === abrirAdmin) return;
    mostrandoAdmin = abrirAdmin;
    voltando = false;
    const versao = ++versaoDaTroca;
    transicao?.skipTransition();
    movimentoDeEntrada?.abort();
    if (!abrirAdmin) palco.fechar();

    function trocar() {
        if (versao !== versaoDaTroca) return;
        divulgacao.hidden = abrirAdmin;
        apresentacao.hidden = !abrirAdmin;
        document.title = abrirAdmin ? titulo.textContent + ' | VINNX AI' : tituloDivulgacao;
        if (abrirAdmin) {
            palco.abrir(history.state?.[chave]?.cena);
            titulo.focus({ preventScroll: true });
            window.scrollTo({ top: 0, behavior: 'instant' });
            enquadrarPalco();
        } else if (posicao) {
            const origem = document.getElementById(posicao.link) || linkProduto;
            const restaurarOrigem = () => {
                origem.focus({ preventScroll: true });
                window.scrollTo({ left: posicao.x, top: posicao.y, behavior: 'instant' });
            };
            restaurarOrigem();
            // Ao percorrer o histórico, o navegador ainda processa a âncora depois de popstate.
            requestAnimationFrame(() => {
                const foco = document.activeElement;
                // O visitante pode ter aberto outra prévia entre a volta e este quadro.
                if (versao === versaoDaTroca && (foco === origem || foco === document.body)) restaurarOrigem();
            });
        } else {
            // Entrada por link direto ou saída pelo menu de seções.
            const secao = document.getElementById(location.hash.slice(1)) || divulgacao;
            if (secao.id === 'demonstracao') linkProduto.focus({ preventScroll: true });
            secao.scrollIntoView({ behavior: 'instant' });
        }
    }

    if (animar && !movimentoReduzido.matches && document.startViewTransition) {
        transicao = document.startViewTransition(trocar);
        // Avançar ou voltar de novo pode cancelar a captura antes do primeiro quadro.
        transicao.ready.catch(erro => {
            if (erro.name !== 'AbortError') throw erro;
        });
    } else {
        trocar();
        if (animar && !movimentoReduzido.matches) {
            (abrirAdmin ? apresentacao : divulgacao).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-in-out' });
        }
    }
}

function cliqueNaMesmaAba(evento) {
    return evento.button === 0 && !evento.ctrlKey && !evento.metaKey && !evento.shiftKey && !evento.altKey;
}

divulgacao.addEventListener('click', evento => {
    const link = evento.target.closest('a.ver-produto, a[data-cena-admin]');
    if (!link || !cliqueNaMesmaAba(evento)) return;
    evento.preventDefault();
    if (mostrandoAdmin) return;
    // Salva no histórico da página que permanece montada, inclusive seus formulários e seções abertas.
    history.scrollRestoration = 'manual';
    history.replaceState({ ...history.state, [chave]: { posicao: { x: scrollX, y: scrollY, link: link.id } } }, '');
    history.pushState({ [chave]: { veioDaDivulgacao: true, cena: link.dataset.cenaAdmin } }, '', linkProduto.hash);
    mostrarDestino();
});

voltar.addEventListener('click', evento => {
    if (!cliqueNaMesmaAba(evento)) return;
    evento.preventDefault();
    if (voltando) return;
    if (history.state?.[chave]?.veioDaDivulgacao) {
        voltando = true;
        history.back();
    } else {
        history.replaceState(null, '', voltar.hash);
        mostrarDestino();
    }
});

window.addEventListener('popstate', () => mostrarDestino());
window.addEventListener('hashchange', () => mostrarDestino());

mostrarDestino(false);
