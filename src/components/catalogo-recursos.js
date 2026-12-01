const catalogo = document.querySelector('.recursos-catalogo');
const barra = catalogo.querySelector('.recursos-abas');
const abas = [...barra.querySelectorAll('a')];
const paineis = abas.map(aba => document.getElementById(aba.hash.slice(1)));

function selecionar(indice) {
    abas.forEach((aba, i) => {
        const atual = i === indice;
        aba.setAttribute('aria-selected', String(atual));
        aba.tabIndex = atual ? 0 : -1;
        paineis[i].hidden = !atual;
    });
}

barra.setAttribute('role', 'tablist');
abas.forEach((aba, indice) => {
    const painel = paineis[indice];
    aba.setAttribute('role', 'tab');
    aba.setAttribute('aria-controls', painel.id);
    painel.setAttribute('role', 'tabpanel');
    painel.setAttribute('aria-labelledby', aba.id);
    painel.tabIndex = 0;
    aba.addEventListener('click', evento => {
        if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
        evento.preventDefault();
        selecionar(indice);
    });
    aba.addEventListener('keydown', evento => {
        const destinos = {
            ArrowRight: (indice + 1) % abas.length,
            ArrowLeft: (indice - 1 + abas.length) % abas.length,
            Home: 0, End: abas.length - 1, ' ': indice,
        };
        const proxima = destinos[evento.key];
        if (proxima === undefined) return;
        evento.preventDefault();
        selecionar(proxima);
        abas[proxima].focus();
    });
});

function categoriaDaUrl() {
    return abas.findIndex(aba => aba.hash === location.hash);
}
selecionar(Math.max(0, categoriaDaUrl()));
catalogo.setAttribute('data-pronto', '');
window.addEventListener('hashchange', () => {
    const indice = categoriaDaUrl();
    if (indice >= 0) selecionar(indice);
});

// Cada tela aberta ocupa uma entrada na mesma URL, inclusive quando o visitante
// usa o gesto Voltar do celular. O popover nativo cuida de Fechar, Escape e foco.
const janelas = [...document.querySelectorAll('.capturas-recursos > [popover]')];
let sincronizando = false;
let fechamentoPendente;
let origemAberta;
let ultimoBotao;

// 30/11/2026: também os cards da seção Benefícios (beneficios-produto.js), que abrem janelas no mesmo histórico.
document.addEventListener('click', evento => {
    ultimoBotao = evento.target.closest('button[data-captura], button.beneficio-card');
}, true);

function retornarAoCard(origem) {
    const botao = document.getElementById(origem.botao);
    if (!botao?.getClientRects().length) return;
    const restaurar = () => {
        botao.focus({ preventScroll: true });
        window.scrollTo({ left: origem.x, top: origem.y, behavior: 'instant' });
    };
    restaurar();
    // A restauração nativa do histórico pode acontecer logo depois de popstate.
    requestAnimationFrame(() => {
        if (!origemAberta && !fechamentoPendente &&
            (document.activeElement === botao || document.activeElement === document.body)) restaurar();
    });
}

for (const janela of janelas) {
    janela.addEventListener('beforetoggle', evento => {
        if (sincronizando) return;
        if (evento.newState === 'open') {
            const botao = evento.source || ultimoBotao || document.activeElement;
            origemAberta = { janela: janela.id, botao: botao.id, x: scrollX, y: scrollY };
            if (!fechamentoPendente) {
                history.pushState({ ...history.state, capturaRecurso: origemAberta }, '');
            }
        } else {
            origemAberta = null;
            if (history.state?.capturaRecurso?.janela !== janela.id || fechamentoPendente) return;
            fechamentoPendente = history.state.capturaRecurso;
            history.back();
        }
    });
}

window.addEventListener('popstate', () => {
    if (fechamentoPendente) {
        const origem = fechamentoPendente;
        fechamentoPendente = null;
        // Outra tela pode ter sido aberta enquanto o navegador concluía a volta.
        if (origemAberta) history.pushState({ ...history.state, capturaRecurso: origemAberta }, '');
        else retornarAoCard(origem);
        return;
    }

    const anterior = origemAberta;
    const captura = history.state?.capturaRecurso;
    sincronizando = true;
    try {
        for (const janela of janelas) {
            if (janela.id !== captura?.janela && janela.matches(':popover-open')) janela.hidePopover();
        }
        if (captura) {
            const botao = document.getElementById(captura.botao);
            const janela = document.getElementById(captura.janela);
            if (botao?.popoverTargetElement === janela && janela && !janela.matches(':popover-open')) {
                const painel = paineis.indexOf(botao.closest('.recursos-painel'));
                if (painel >= 0) selecionar(painel);
                botao.focus({ preventScroll: true });
                janela.showPopover({ source: botao });
            }
        }
        origemAberta = captura;
        if (!captura && anterior) retornarAoCard(anterior);
    } finally {
        sincronizando = false;
    }
});


// 30/11/2026 (dono, com 3 fotos: "deixar os cards iguais ao estilo da segunda foto ... Ao clicar em um card, quero que abra
// igual à terceira foto, mantendo a funcionalidade que já temos"): a vitrine do Book. O item com o mouse ou o foco mostra a
// sua tela ao lado (a imagem da tela ampliada, a prévia da cena do painel ou, sem tela, a ilustração); o clique no item, ou
// na tela ao lado, abre o mesmo destino de antes.
if (catalogo.classList.contains('recursos-catalogo-vitrine')) {
    const ilustracoes = __MIDIA_PRODUTO__ + 'produtos/ilustracoes-servicos-barber.svg#';
    const svg = 'http://www.w3.org/2000/svg';

    // 01/12/2026 (dono, com vídeo: "tem alguns cards que não está aparecendo a foto"): a tela de cada item só era baixada
    // no momento do mouse, e até chegar a caixa ficava em branco. Agora as telas da aba aberta vêm antes (as das outras
    // abas, ao abrir a aba), a caixa mostra que está carregando e, se a imagem falhar, aparece o desenho do item.
    function imagemDoItem(item) {
        if (item.dataset.captura) return document.getElementById(item.dataset.captura)?.querySelector('img')?.getAttribute('src') || '';
        return item.dataset.previa || '';
    }
    const jaPedidas = new Set();
    const quandoLivre = window.requestIdleCallback ?? (fazer => setTimeout(fazer, 200));
    function carregarTelasDoPainel(painel) {
        // Sem disputar com o carregamento da página: espera o navegador ficar livre.
        quandoLivre(() => {
            for (const item of painel.querySelectorAll('.recurso-item')) {
                const endereco = imagemDoItem(item);
                if (!endereco || jaPedidas.has(endereco)) continue;
                jaPedidas.add(endereco);
                const antecipada = new Image();
                antecipada.decoding = 'async';
                antecipada.src = endereco;
            }
        });
    }
    abas.forEach((aba, indice) => aba.addEventListener('click', () => carregarTelasDoPainel(paineis[indice])));

    function desenhoDoItem(item) {
        const partes = [];
        if (item.dataset.ilustracao) {
            const desenho = document.createElementNS(svg, 'svg');
            desenho.setAttribute('viewBox', '0 0 64 64');
            const uso = document.createElementNS(svg, 'use');
            uso.setAttribute('href', ilustracoes + item.dataset.ilustracao);
            desenho.append(uso);
            partes.push(desenho);
        }
        return partes;
    }

    function mostrarNaVitrine(item) {
        const painel = item.closest('.recursos-painel');
        for (const outro of painel.querySelectorAll('.recurso-item[data-escolhido]')) outro.removeAttribute('data-escolhido');
        item.setAttribute('data-escolhido', '');
        const previa = painel.querySelector('.recursos-previa');
        const tela = previa.querySelector('.recursos-previa-tela');
        let imagem = item.dataset.previa || '';
        let legenda = item.dataset.legenda || item.querySelector('strong').textContent;
        if (item.dataset.captura) {
            legenda = document.getElementById(item.dataset.captura)?.querySelector('h4')?.textContent || legenda;
        }
        imagem = imagemDoItem(item);
        previa.dataset.alvo = item.id;
        previa.toggleAttribute('data-com-tela', Boolean(item.dataset.captura || item.dataset.cenaAdmin));
        if (!painel.hidden) carregarTelasDoPainel(painel);
        if (imagem) {
            const img = new Image();
            const pronta = () => {
                // A tela bem mais larga que a vitrine aparece inteira (sem corte nas laterais); as outras, pelo topo.
                img.classList.toggle('recursos-previa-larga', img.naturalWidth / img.naturalHeight > 1.75);
                tela.removeAttribute('data-carregando');
            };
            img.addEventListener('load', pronta);
            img.addEventListener('error', () => {
                if (previa.dataset.alvo !== item.id) return;
                tela.removeAttribute('data-carregando');
                tela.replaceChildren(...desenhoDoItem(item));
            });
            img.alt = '';
            img.decoding = 'async';
            img.src = imagem;
            tela.replaceChildren(img);
            if (img.complete && img.naturalWidth) pronta();
            else tela.setAttribute('data-carregando', '');
        } else {
            // 30/11/2026: o item sem tela no Book (emissão externa, a desenvolver) mostra a ilustração e a situação dele.
            tela.removeAttribute('data-carregando');
            const partes = desenhoDoItem(item);
            const situacao = item.querySelector('.recurso-situacao')?.textContent;
            if (situacao) {
                const aviso = document.createElement('span');
                aviso.className = 'recursos-previa-situacao';
                aviso.textContent = situacao;
                partes.push(aviso);
            }
            tela.replaceChildren(...partes);
        }
        previa.querySelector('.recursos-previa-legenda').textContent = legenda;
    }

    for (const painel of paineis) {
        const itens = [...painel.querySelectorAll('.recurso-item')];
        if (!itens.length) continue;
        mostrarNaVitrine(itens[0]);
        for (const item of itens) {
            item.addEventListener('pointerenter', evento => { if (evento.pointerType === 'mouse') mostrarNaVitrine(item); });
            item.addEventListener('focus', () => mostrarNaVitrine(item));
            item.addEventListener('click', () => mostrarNaVitrine(item));
        }
        const previa = painel.querySelector('.recursos-previa');
        previa.addEventListener('click', () => {
            if (previa.hasAttribute('data-com-tela')) document.getElementById(previa.dataset.alvo)?.click();
        });
    }

    // 01/12/2026 (dono, com a foto da lista no celular: "Em ver tela, na versão mobile, quando clicar em cima, o video
    // dessa tela, expandir ali mesmo ... pois expandi para baixo"): no celular, onde a tela ao lado some, o toque no item
    // abre a tela dele logo abaixo, na própria lista, e fecha a que estava aberta. Tocar de novo fecha. Tocar na imagem
    // aberta leva ao destino de antes (a tela ampliada ou o painel ao vivo).
    const celular = matchMedia('(max-width: 899px)');
    let abrindoDestino = false;

    function telaDoItem(item) {
        if (item.dataset.captura) {
            const original = document.getElementById(item.dataset.captura)?.querySelector('img');
            return original && { src: original.getAttribute('src'), largura: original.getAttribute('width'), altura: original.getAttribute('height'), alt: original.alt };
        }
        return item.dataset.previa ? { src: item.dataset.previa, alt: item.dataset.legenda || '' } : null;
    }

    function fecharExpandido(item) {
        item.setAttribute('aria-expanded', 'false');
        const aberto = item.parentElement.querySelector('.recurso-expandido');
        if (!aberto) return;
        aberto.removeAttribute('data-aberto');
        // Sai depois de recolher (a transição do CSS dura .28s).
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) aberto.remove();
        else setTimeout(() => aberto.remove(), 320);
    }

    function abrirExpandido(item) {
        const tela = telaDoItem(item);
        if (!tela) return false;
        for (const outro of item.closest('.recursos-lista').querySelectorAll('.recurso-item[aria-expanded="true"]')) {
            if (outro !== item) fecharExpandido(outro);
        }
        item.parentElement.querySelector('.recurso-expandido')?.remove();
        const caixa = document.createElement('div');
        caixa.className = 'recurso-expandido';
        caixa.id = item.id + '-tela';
        const interior = document.createElement('div');
        const img = new Image();
        img.src = tela.src;
        if (tela.largura) img.width = Number(tela.largura);
        if (tela.altura) img.height = Number(tela.altura);
        img.alt = tela.alt;
        img.decoding = 'async';
        img.addEventListener('click', () => {
            abrindoDestino = true;
            try { item.click(); } finally { abrindoDestino = false; }
        });
        interior.append(img);
        caixa.append(interior);
        item.after(caixa);
        item.setAttribute('aria-controls', caixa.id);
        item.setAttribute('aria-expanded', 'true');
        requestAnimationFrame(() => requestAnimationFrame(() => {
            caixa.setAttribute('data-aberto', '');
            const topo = item.getBoundingClientRect().top;
            if (topo < 90 || topo > innerHeight * .6) item.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }));
        return true;
    }

    for (const item of catalogo.querySelectorAll('.recurso-item[data-captura], .recurso-item[data-cena-admin]')) {
        item.addEventListener('click', evento => {
            if (abrindoDestino || !celular.matches) return;
            if (evento.button !== 0 || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
            const aberto = item.getAttribute('aria-expanded') === 'true';
            if (!aberto && !telaDoItem(item)) return;
            // Sem o destino de antes: nem a janela da tela (popovertarget) nem o painel ao vivo (apresentacao-admin.js).
            evento.preventDefault();
            evento.stopPropagation();
            if (aberto) fecharExpandido(item);
            else abrirExpandido(item);
        });
    }
    // Ao voltar para a largura do computador, a tela ao lado reaparece e as abertas na lista fecham.
    celular.addEventListener('change', () => {
        if (celular.matches) return;
        for (const item of catalogo.querySelectorAll('.recurso-item[aria-expanded]')) {
            item.removeAttribute('aria-expanded');
            item.parentElement.querySelector('.recurso-expandido')?.remove();
        }
    });
}

// 30/11/2026 (dono, com um vídeo da vitrine acima: "deixa o card com o mesmo visual que está, mais coloca essa função do
// video para ver todas as informações"): na seção Benefícios, o card com o mouse ou o foco mostra o benefício inteiro no
// painel ao lado, copiado da janela dele (texto, lista e telas). O clique no card ou no painel abre a janela.
const vitrineBeneficios = document.querySelector('.beneficios-vitrine');
if (vitrineBeneficios) {
    const previa = vitrineBeneficios.querySelector('.beneficios-previa');
    const texto = previa.querySelector('.beneficios-previa-texto');
    const telas = previa.querySelector('.beneficios-previa-telas');
    const cards = [...vitrineBeneficios.querySelectorAll('.beneficio-card')];
    let atual = null;
    function mostrarBeneficio(card) {
        if (card === atual) return;
        atual = card;
        for (const outro of cards) outro.toggleAttribute('data-escolhido', outro === card);
        const janela = document.getElementById(card.getAttribute('popovertarget'));
        if (!janela) return;
        const conteudo = janela.querySelector('.beneficio-texto').cloneNode(true);
        conteudo.querySelector('h4')?.removeAttribute('id');
        texto.replaceChildren(...conteudo.childNodes);
        telas.replaceChildren(...[...janela.querySelectorAll('.beneficio-telas img')].map(img => {
            const copia = img.cloneNode();
            copia.alt = '';
            copia.loading = 'eager';
            return copia;
        }));
        telas.className = 'beneficios-previa-telas beneficios-previa-telas-' + telas.children.length;
        previa.dataset.alvo = card.id;
    }
    for (const card of cards) {
        card.addEventListener('pointerenter', evento => { if (evento.pointerType === 'mouse') mostrarBeneficio(card); });
        card.addEventListener('focus', () => mostrarBeneficio(card));
    }
    previa.addEventListener('click', () => document.getElementById(previa.dataset.alvo)?.click());
    if (cards.length) mostrarBeneficio(cards[0]);
}
