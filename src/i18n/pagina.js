// Aplica um tradutor (traducao.js) na página inteira e no que o JavaScript desenhar depois.
//
// Cada texto e cada atributo guarda o ORIGINAL em português: trocar de idioma traduz de novo a partir dele, e voltar ao
// português devolve o texto exato. Se um componente reescreve um texto já traduzido, o texto novo vira o original.
import { manterEspacos, temTexto } from './traducao.js';

const ATRIBUTOS = ['placeholder', 'title', 'aria-label', 'alt', 'aria-roledescription'];
const METAS = 'meta[name="description"], meta[property="og:title"], meta[property="og:description"], meta[name="twitter:title"], meta[name="twitter:description"]';
const NAO_TRADUZ = 'script, style, noscript, template, textarea, code, pre, [translate="no"], [contenteditable=""], [contenteditable="true"]';

/** Original e tradução de cada nó de texto e de cada atributo. */
const textos = new WeakMap();
const atributos = new WeakMap();

let traduzir = null;
let aoFaltar = null;

function deixarDeFora(elemento) {
    return !elemento || Boolean(elemento.closest(NAO_TRADUZ));
}

function traduzirValor(registro, atual) {
    // O componente escreveu outro texto depois da última tradução: ele passa a ser o original.
    if (!registro || registro.mostrado !== atual) registro = { original: atual, mostrado: atual };
    const traducao = traduzir && temTexto(registro.original) ? traduzir(registro.original) : null;
    if (traduzir && traducao == null && aoFaltar && temTexto(registro.original)) aoFaltar(registro.original);
    registro.mostrado = traducao == null ? registro.original : manterEspacos(registro.original, traducao);
    return registro;
}

function noDeTexto(no) {
    if (deixarDeFora(no.parentElement)) return;
    const atual = no.nodeValue;
    const registro = traduzirValor(textos.get(no), atual);
    textos.set(no, registro);
    if (registro.mostrado !== atual) no.nodeValue = registro.mostrado;
}

function atributo(elemento, nome) {
    if (!elemento.hasAttribute(nome) || deixarDeFora(elemento.parentElement) || elemento.matches(NAO_TRADUZ.replace(', textarea', ''))) return;
    let doElemento = atributos.get(elemento);
    if (!doElemento) atributos.set(elemento, (doElemento = new Map()));
    const atual = elemento.getAttribute(nome);
    const registro = traduzirValor(doElemento.get(nome), atual);
    doElemento.set(nome, registro);
    if (registro.mostrado !== atual) elemento.setAttribute(nome, registro.mostrado);
}

// O bloco (data-i18n-bloco): os pedaços de texto do elemento, juntos, são a chave; a tradução vem repartida.
const BLOCO = '[data-i18n-bloco]';
function bloco(alvo) {
    const pedacos = [];
    const caminho = document.createTreeWalker(alvo, NodeFilter.SHOW_TEXT);
    for (let no = caminho.nextNode(); no; no = caminho.nextNode()) if (temTexto(no.nodeValue)) pedacos.push(no);
    const originais = pedacos.map((no) => {
        const registro = textos.get(no);
        return registro && registro.mostrado === no.nodeValue ? registro.original : no.nodeValue;
    });
    const partes = traduzir?.bloco ? traduzir.bloco(originais.join(' ')) : null;
    const usar = partes && partes.length === pedacos.length ? partes : null;
    if (traduzir && !usar && aoFaltar) aoFaltar('[bloco] ' + originais.join(' '));
    pedacos.forEach((no, indice) => {
        const mostrado = usar ? manterEspacos(originais[indice], usar[indice]) : originais[indice];
        textos.set(no, { original: originais[indice], mostrado });
        if (no.nodeValue !== mostrado) no.nodeValue = mostrado;
    });
}

function elemento(raiz) {
    if (raiz.nodeType === Node.TEXT_NODE) {
        const doBloco = raiz.parentElement?.closest(BLOCO);
        return doBloco ? bloco(doBloco) : noDeTexto(raiz);
    }
    if (raiz.nodeType !== Node.ELEMENT_NODE) return;
    const dentroDeBloco = raiz.closest(BLOCO);
    if (dentroDeBloco) return bloco(dentroDeBloco);
    const caminho = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
        acceptNode: (no) => (no.nodeType === Node.ELEMENT_NODE && no.matches(NAO_TRADUZ)
            ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    for (let no = caminho.currentNode; no; no = caminho.nextNode()) {
        if (no.nodeType === Node.ELEMENT_NODE && no !== raiz && no.matches(BLOCO)) { bloco(no); continue; }
        if (no.nodeType === Node.TEXT_NODE) { if (!no.parentElement?.closest(BLOCO)) noDeTexto(no); }
        else {
            for (const nome of ATRIBUTOS) atributo(no, nome);
            if (no.matches(METAS)) atributo(no, 'content');
        }
    }
}

/** Traduz a página toda com o tradutor dado (null = o português original). */
export function aplicarNaPagina(tradutor, { faltando = null } = {}) {
    traduzir = tradutor;
    aoFaltar = faltando;
    elemento(document.documentElement);
}

let observador = null;

/** Traduz também o que for desenhado ou reescrito depois. Repetir não liga outro observador. */
export function observarPagina() {
    if (observador) return;
    observador = new MutationObserver((mudancas) => {
        for (const mudanca of mudancas) {
            if (mudanca.type === 'childList') mudanca.addedNodes.forEach(elemento);
            else if (mudanca.type === 'characterData') elemento(mudanca.target);
            else if (mudanca.type === 'attributes' && (mudanca.attributeName !== 'content' || mudanca.target.matches(METAS))) {
                atributo(mudanca.target, mudanca.attributeName);
            }
        }
    });
    observador.observe(document.documentElement, {
        subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATRIBUTOS, 'content'],
    });
}
