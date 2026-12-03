/**
 * Paginas legais (03/12/2026): o sumario acompanha a leitura.
 * - acende o item da secao que esta na tela (aria-current="true");
 * - barra fina de progresso de leitura no topo;
 * - no celular o sumario vira um botao que mostra a secao atual e abre a lista.
 * Nao cria texto novo: o botao usa o titulo "Nesta pagina" e os itens do proprio sumario, que ja sao traduzidos.
 */

export function initSumarioLegal(root = document) {
    const main = root.querySelector('.page-legal');
    const toc = main?.querySelector('.page-toc');
    if (!main || !toc) return null;

    const links = [...toc.querySelectorAll('a[href^="#"]')];
    const secoes = links
        .map(link => ({ link, secao: document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1))) }))
        .filter(item => item.secao);
    if (!secoes.length) return null;

    // Botao do celular (o CSS so o mostra abaixo de 1024px).
    const titulo = toc.querySelector('h2');
    const lista = toc.querySelector('ol');
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'page-toc-toggle';
    botao.setAttribute('aria-expanded', 'false');
    if (lista) {
        lista.id ||= 'sumario-legal-lista';
        botao.setAttribute('aria-controls', lista.id);
    }
    const rotulo = document.createElement('span');
    rotulo.textContent = titulo?.textContent.trim() || '';
    botao.append(rotulo);
    toc.insertBefore(botao, lista);

    const abrir = aberto => {
        toc.classList.toggle('is-aberto', aberto);
        botao.setAttribute('aria-expanded', String(aberto));
        // Ao abrir, a lista ja mostra a secao em leitura.
        if (aberto && atual && lista) lista.scrollTop = Math.max(0, atual.link.offsetTop - lista.clientHeight / 2);
    };
    botao.addEventListener('click', () => abrir(!toc.classList.contains('is-aberto')));
    links.forEach(link => link.addEventListener('click', () => abrir(false)));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') abrir(false); });
    document.addEventListener('click', event => { if (!toc.contains(event.target)) abrir(false); });

    let atual = null;
    const marcar = item => {
        if (item === atual) return;
        atual?.link.removeAttribute('aria-current');
        atual = item;
        item.link.setAttribute('aria-current', 'true');
        rotulo.textContent = item.link.textContent.trim();
        // No desktop o sumario rola sozinho para o item aceso continuar visivel.
        if (getComputedStyle(toc).position === 'sticky' && toc.scrollHeight > toc.clientHeight) {
            const topo = item.link.offsetTop - toc.clientHeight / 2;
            toc.scrollTo({ top: Math.max(0, topo) });
        }
    };

    const barra = document.createElement('div');
    barra.className = 'leitura-progresso';
    barra.setAttribute('aria-hidden', 'true');
    document.body.append(barra);

    let agendado = false;
    const atualizar = () => {
        agendado = false;
        // A secao atual e a ultima cujo topo ja passou de 35% da altura da tela.
        const linha = window.innerHeight * 0.35;
        let escolhida = null;
        for (const item of secoes) {
            if (item.secao.getBoundingClientRect().top <= linha) escolhida = item;
            else break;
        }
        const fim = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        marcar(fim ? secoes[secoes.length - 1] : escolhida || secoes[0]);

        const prosa = main.querySelector('.page-prose') || main;
        const caixa = prosa.getBoundingClientRect();
        const total = caixa.height - window.innerHeight * 0.6;
        const lido = Math.min(1, Math.max(0, (window.innerHeight * 0.4 - caixa.top) / Math.max(1, total)));
        barra.style.setProperty('--progresso', String(fim ? 1 : lido));
    };
    const agendar = () => {
        if (agendado) return;
        agendado = true;
        requestAnimationFrame(atualizar);
    };
    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar);
    atualizar();

    return { atualizar, get atual() { return atual?.link.getAttribute('href') || null; } };
}
