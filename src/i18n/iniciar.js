// O idioma da página (27/11/2026): carregado em TODAS as páginas pelo build (vite.config.js, plugin vinnx-idioma).
//
// O script do <head> já escolheu o idioma (idiomas.js, escolherIdioma), marcou <html data-idioma> e, fora do
// português do Brasil, escondeu a página até a tradução. Aqui: carrega o catálogo daquele idioma, traduz, mostra,
// observa o que for desenhado depois e monta o seletor (seletor.js: o botão redondo e o painel "Idioma", como no Book)
// em cada [data-seletor-idioma] (no menu, no rodapé e no topo do cadastro; a página sem nenhum ganha um flutuante).
import { CHAVE_GUARDADA, IDIOMA_FONTE, IDIOMAS, NOMES_DOS_IDIOMAS, escolherIdioma } from './idiomas.js';
import { criarSeletor } from './seletor.js';
import { criarTradutor } from './traducao.js';
import { aplicarNaPagina, observarPagina } from './pagina.js';

const CATALOGOS = {
    'pt-PT': () => import('./catalogos/pt-PT.js'),
    'en-US': () => import('./catalogos/en-US.js'),
    'es-419': () => import('./catalogos/es-419.js'),
};
const raiz = document.documentElement;
const tradutores = new Map();

// Em desenvolvimento (ou com ?textos=faltando), junta o texto que ficou sem tradução: window.__textosSemTraducao.
const coletar = import.meta.env.DEV || new URLSearchParams(location.search).get('textos') === 'faltando';
const faltando = coletar ? (window.__textosSemTraducao = window.__textosSemTraducao || new Set()) : null;

function lerGuardado() {
    try { return localStorage.getItem(CHAVE_GUARDADA); } catch { return null; }
}
function guardar(idioma) {
    try { localStorage.setItem(CHAVE_GUARDADA, idioma); } catch { /* sem armazenamento: vale só nesta página */ }
}

async function tradutorDe(idioma) {
    if (idioma === IDIOMA_FONTE || !CATALOGOS[idioma]) return null;
    if (!tradutores.has(idioma)) tradutores.set(idioma, CATALOGOS[idioma]().then((modulo) => criarTradutor(modulo.default)));
    return tradutores.get(idioma);
}

let atual = null;

async function aplicar(idioma) {
    atual = idioma;
    let tradutor = null;
    try { tradutor = await tradutorDe(idioma); } catch (erro) { console.error('[idioma] catálogo', idioma, erro); }
    if (atual !== idioma) return; // trocou de novo enquanto carregava
    // Só observa depois do primeiro idioma traduzido: em português nada precisa ser trocado.
    if (tradutor) observarPagina();
    raiz.lang = idioma;
    raiz.dataset.idioma = idioma;
    // pt-PT só lista o que muda: o que falta nele é o próprio português e não conta como faltando.
    aplicarNaPagina(tradutor, { faltando: faltando && idioma !== 'pt-PT' ? (texto) => faltando.add(texto.replace(/\s+/g, ' ').trim()) : null });
    document.querySelectorAll('[data-aviso-traducao]').forEach((aviso) => { aviso.hidden = idioma === IDIOMA_FONTE; });
    seletor.definir(idioma);
    raiz.classList.remove('i18n-traduzindo');
    document.dispatchEvent(new CustomEvent('vinnx:idioma', { detail: { idioma } }));
    if (faltando && tradutor && idioma !== 'pt-PT') coletarModelos(tradutor);
}

// Só no levantamento: o texto dos <template> (que a página clona depois) também entra na lista do que falta.
function coletarModelos(tradutor) {
    const ver = (texto) => { if (/\p{L}/u.test(texto) && tradutor(texto) == null) faltando.add(texto.replace(/\s+/g, ' ').trim()); };
    document.querySelectorAll('template').forEach((modelo) => {
        const caminho = document.createTreeWalker(modelo.content, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
        for (let no = caminho.nextNode(); no; no = caminho.nextNode()) {
            if (no.nodeType === Node.TEXT_NODE) {
                if (!no.parentElement?.closest('[translate="no"], script, style')) ver(no.nodeValue);
            } else if (no.nodeName === 'TEMPLATE') {
                modelo.content.contains(no) && coletarModelosDe(no, ver);
            } else {
                for (const nome of ['placeholder', 'title', 'aria-label', 'alt']) if (no.hasAttribute(nome)) ver(no.getAttribute(nome));
            }
        }
    });
}
function coletarModelosDe(modelo, ver) {
    const caminho = document.createTreeWalker(modelo.content, NodeFilter.SHOW_TEXT);
    for (let no = caminho.nextNode(); no; no = caminho.nextNode()) ver(no.nodeValue);
}

const seletor = criarSeletor({
    idiomas: IDIOMAS,
    nomes: NOMES_DOS_IDIOMAS,
    aoEscolher(idioma) {
        guardar(idioma);
        // O link com ?idioma= valeria de novo no próximo carregamento; a escolha agora é a do seletor.
        const url = new URL(location.href);
        if (url.searchParams.has('idioma')) { url.searchParams.delete('idioma'); history.replaceState(history.state, '', url); }
        aplicar(idioma);
    },
});
const montarSeletor = (lugar) => seletor.botao(lugar);

function iniciar() {
    const lugares = document.querySelectorAll('[data-seletor-idioma]');
    if (lugares.length) lugares.forEach(montarSeletor);
    else {
        const flutuante = document.createElement('div');
        flutuante.className = 'seletor-idioma-flutuante';
        flutuante.dataset.seletorIdioma = '';
        document.body.appendChild(flutuante);
        montarSeletor(flutuante);
    }
    const idioma = raiz.dataset.idioma && IDIOMAS.includes(raiz.dataset.idioma)
        ? raiz.dataset.idioma
        : escolherIdioma(lerGuardado(), navigator.languages || [navigator.language], new URLSearchParams(location.search).get('idioma'));
    aplicar(idioma);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, { once: true });
else iniciar();
