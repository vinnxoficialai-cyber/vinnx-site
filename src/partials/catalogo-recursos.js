import barber from '../data/recursos-barber.js';
import book from '../data/recursos-book.js';
import capturasBarber from '../data/capturas-barber.js';
import capturasBook from '../data/capturas-book.js';

const categorias = [
    ['servicos', 'Serviços'],
    // 14/12/2026 (dono: "colocar a recorrencia aqui dentro também"; "faz o mesmo no barber"): o produto sem a lista não mostra a aba.
    ['recorrencia', 'Recorrência'],
    ['comissoes', 'Comissões'],
    ['pdv', 'PDV'],
    ['estoque', 'Controle de estoque'],
    ['financeiro', 'Financeiro'],
    ['cadastros', 'Cadastros'],
    ['fiscal', 'Notas fiscais'],
    ['pagamentos', 'Meios de pagamento'],
];

function escapar(texto) {
    return texto.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

// 30/11/2026 (dono, com 3 fotos: "deixar os cards iguais ao estilo da segunda foto, mantendo o visual da segunda. Ao
// clicar em um card, quero que abra igual à terceira foto, mantendo a funcionalidade que já temos"; depois, "pode fazer o
// mesmo com o barber"): cada categoria é uma lista à esquerda com a tela do item à direita (a vitrine). Passar o mouse ou o
// foco num item mostra a tela dele; o clique abre o mesmo destino de antes (o painel ao vivo do Book ou a tela ampliada,
// agora na moldura do painel do produto). Os cards antigos (ícone, ilustração e "Ver tela") saíram.
const produtos = {
    Book: { recursos: book, capturas: capturasBook },
    Barber: { recursos: barber, capturas: capturasBarber },
};
const previasDoAdmin = {
    servicos: ['/produtos/procedimentos-clinica-book-desktop.webp', 'Procedimentos e preços'],
    agenda: ['/produtos/agenda-clinica-book-desktop.webp', 'Agenda da clínica'],
};

function itemDaVitrine(item, id) {
    const situacao = item.situacao ? `<small class="recurso-situacao">${escapar(item.situacao)}</small>` : '';
    const texto = `<strong>${escapar(item.titulo)}</strong>${situacao}<span class="recurso-item-texto">${escapar(item.descricao)}</span>`;
    const ver = '<span class="recurso-item-ver">Ver tela <span aria-hidden="true">→</span></span>';
    const destino = item.destino;
    const ilustracao = item.ilustracao ? ` data-ilustracao="${escapar(item.ilustracao)}"` : '';
    if (destino?.tipo === 'captura') {
        const alvo = escapar(destino.id);
        return `<li><button type="button" class="recurso-item" id="${id}" popovertarget="${alvo}" aria-haspopup="dialog" data-captura="${alvo}"${ilustracao}>${texto}${ver}</button></li>`;
    }
    if (destino?.tipo === 'admin') {
        const [previa, legenda] = previasDoAdmin[destino.cena];
        return `<li><a class="recurso-item" id="${id}" href="#ver-produto" data-cena-admin="${destino.cena}" data-previa="${previa}" data-legenda="${escapar(legenda)}"${ilustracao}>${texto}${ver}</a></li>`;
    }
    if (destino) throw new Error(`O recurso "${item.titulo}" precisa de uma demonstração local.`);
    return `<li><button type="button" class="recurso-item" id="${id}"${ilustracao}>${texto}</button></li>`;
}

function janelaNoPainel(produto, [id, tela]) {
    const titulo = escapar(tela.titulo);
    return `<div id="${id}" class="captura-painel" popover role="dialog" aria-labelledby="${id}-titulo">
        <div class="captura-painel-interior">
            <p class="captura-painel-topo">Admin do VINNX ${produto}</p>
            <figure class="captura-painel-janela">
                <div class="captura-painel-barra"><i aria-hidden="true"></i><span>Painel do ${produto}</span>
                    <button type="button" popovertarget="${id}" popovertargetaction="hide" autofocus><span aria-hidden="true">←</span> Voltar</button></div>
                <div class="captura-visor" tabindex="0" role="region" aria-label="${titulo}">
                    <img src="${escapar(tela.imagem)}" width="${tela.largura}" height="${tela.altura}" loading="lazy" alt="${escapar(tela.alt)}">
                </div>
                <figcaption><h4 id="${id}-titulo">${titulo}</h4></figcaption>
            </figure>
        </div>
    </div>`;
}

export function catalogoRecursos(produto) {
    const { recursos, capturas } = produtos[produto];
    const doProduto = categorias.filter(([id]) => recursos[id]);
    const abas = doProduto.map(([id, nome]) => `<a id="aba-${id}" href="#recursos-${id}">${nome}</a>`);
    const paineis = doProduto.map(([id, nome]) =>
        `<div class="recursos-painel" id="recursos-${id}" aria-label="${nome}">
            <div class="recursos-vitrine">
                <ul class="recursos-lista" role="list">${recursos[id].map((item, i) => itemDaVitrine(item, `abrir-${id}-${i + 1}`)).join('')}</ul>
                <figure class="recursos-previa" aria-hidden="true">
                    <div class="recursos-previa-tela"></div>
                    <figcaption><span class="recursos-previa-legenda"></span><span class="recursos-previa-ver">Ver tela <span>→</span></span></figcaption>
                </figure>
            </div>
        </div>`);
    return `<div class="recursos-catalogo recursos-catalogo-vitrine"><div class="recursos-abas" aria-label="Categorias de funcionalidades">${abas.join('')}</div>
        <div class="recursos-paineis">${paineis.join('')}</div></div>
        <div class="capturas-recursos">${Object.entries(capturas).map(tela => janelaNoPainel(produto, tela)).join('')}</div>`;
}
