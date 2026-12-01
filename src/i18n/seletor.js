// O seletor de idioma do site (30/11/2026; dono: "nos idioma eu quero que você faz a mesma coisa que esta no vídeo"),
// igual ao da área do cliente do VINNX Book (pages/PublicSite.tsx, LanguageGlobeSwap e o modal "Idioma"):
//   - o botão é redondo; o globo TROCA com a bandeira do idioma ativo num laço lento (7 s), pista de que ali se troca o
//     idioma sem virar enfeite piscante; com "reduzir movimento" o globo fica parado;
//   - o clique abre o painel "Idioma · Escolha o idioma do site" com as quatro opções (bandeira + nome no próprio
//     idioma); a ativa fica marcada. Esc, o X e o clique fora fecham, e o foco volta ao botão.
// O painel é um <dialog> nativo (foco preso, Esc e fundo do próprio navegador). Os textos estão em português e o
// tradutor da página os traduz como qualquer outro; o nome dos idiomas nunca é traduzido.
import br from './bandeiras/br.svg?raw';
import pt from './bandeiras/pt.svg?raw';
import us from './bandeiras/us.svg?raw';
import es from './bandeiras/es.svg?raw';

const BANDEIRAS = { 'pt-BR': br, 'pt-PT': pt, 'en-US': us, 'es-419': es };
const GLOBO = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>';
const MARCA = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
const FECHAR = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';

const urlDaBandeira = (idioma) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(BANDEIRAS[idioma] || '');

export function criarSeletor({ idiomas, nomes, aoEscolher }) {
    let ativo = idiomas[0];
    let painel = null;
    let origem = null;
    const botoes = [];

    function montarPainel() {
        painel = document.createElement('dialog');
        painel.className = 'idioma-painel';
        painel.setAttribute('aria-labelledby', 'idioma-painel-titulo');
        painel.innerHTML = '<div class="idioma-painel-topo">'
            + '<span class="idioma-painel-icone">' + GLOBO + '</span>'
            + '<div><h2 id="idioma-painel-titulo">Idioma</h2><p>Escolha o idioma do site</p></div>'
            + '<button type="button" class="idioma-painel-fechar" aria-label="Fechar" data-idioma-fechar>' + FECHAR + '</button>'
            + '</div><div class="idioma-opcoes"></div>';
        const lista = painel.querySelector('.idioma-opcoes');
        for (const idioma of idiomas) {
            const opcao = document.createElement('button');
            opcao.type = 'button';
            opcao.className = 'idioma-opcao';
            opcao.dataset.idioma = idioma;
            opcao.innerHTML = '<span class="idioma-opcao-nome"><img class="idioma-bandeira" alt="" src="' + urlDaBandeira(idioma) + '">'
                + '<span translate="no" lang="' + idioma + '">' + nomes[idioma] + '</span></span>'
                + '<span class="idioma-opcao-marca">' + MARCA + '</span>';
            opcao.addEventListener('click', () => {
                painel.close();
                if (idioma !== ativo) aoEscolher(idioma);
            });
            lista.appendChild(opcao);
        }
        painel.querySelector('[data-idioma-fechar]').addEventListener('click', () => painel.close());
        // Clique no fundo (fora do painel) fecha.
        painel.addEventListener('click', (evento) => { if (evento.target === painel) painel.close(); });
        painel.addEventListener('close', () => { origem?.focus(); origem = null; });
        document.body.appendChild(painel);
        marcar();
    }

    function marcar() {
        if (!painel) return;
        for (const opcao of painel.querySelectorAll('.idioma-opcao')) {
            const eh = opcao.dataset.idioma === ativo;
            opcao.classList.toggle('idioma-opcao-ativa', eh);
            if (eh) opcao.setAttribute('aria-current', 'true'); else opcao.removeAttribute('aria-current');
        }
    }

    function abrir(botao) {
        if (!painel) montarPainel();
        if (painel.open) return;
        origem = botao;
        painel.showModal();
        painel.querySelector('.idioma-opcao-ativa')?.focus();
    }

    return {
        /** Põe o botão redondo no lugar dado. */
        botao(lugar) {
            if (lugar.querySelector('.seletor-idioma')) return;
            const botao = document.createElement('button');
            botao.type = 'button';
            botao.className = 'seletor-idioma';
            botao.setAttribute('aria-label', 'Alterar idioma');
            botao.setAttribute('aria-haspopup', 'dialog');
            botao.innerHTML = '<span class="idioma-troca" aria-hidden="true">'
                + '<span class="idioma-troca-globo">' + GLOBO + '</span>'
                + '<span class="idioma-troca-bandeira"><img class="idioma-bandeira-redonda" alt="" src="' + urlDaBandeira(ativo) + '"></span>'
                + '</span>';
            botao.addEventListener('click', () => abrir(botao));
            botoes.push(botao);
            lugar.appendChild(botao);
        },
        /** O idioma ativo: a bandeira dos botões e a marca do painel. */
        definir(idioma) {
            ativo = idioma;
            for (const botao of botoes) botao.querySelector('.idioma-bandeira-redonda').src = urlDaBandeira(idioma);
            marcar();
        },
    };
}
