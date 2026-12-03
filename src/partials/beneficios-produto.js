import book from '../data/beneficios-book.js';
import barber from '../data/beneficios-barber.js';

// 30/11/2026 (dono: "Quero adicionar uma nova seção de Benefícios/Funcionalidades no site ... deixando os benefícios
// claros e profissionais. E, quando a pessoa clicar para conhecer cada benefício, quero que mostre as funcionalidades
// correspondentes de forma visual e explicativa"): a seção "Benefícios" das páginas do Book e do Barber. Cada benefício é
// um card; o clique abre a janela na moldura do painel, com a explicação, a lista do que o sistema faz e as telas reais.
// As janelas ficam em `.capturas-recursos`, logo depois da seção (fora dela, para não herdarem o estilo dos cards), e
// seguem o histórico e o "Voltar" de catalogo-recursos.js.
const conteudo = { Book: { beneficios: book, negocio: 'a sua clínica' }, Barber: { beneficios: barber, negocio: 'a sua barbearia' } };

const desenhos = {
    celular: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    feed: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M3.5 9h17M8 13.5h8M8 16.5h5"/>',
    painel: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l3-3 2 2 4-4"/>',
    chave: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8m-3 3 2 2m-4 0 2 2"/>',
    camadas: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>',
    ajustes: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    sino: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    pacote: '<path d="m3 7 9-4 9 4v10l-9 4-9-4V7Z"/><path d="m3 7 9 4 9-4M12 11v10"/>',
    caixa: '<path d="M3 8l9-5 9 5v13H3V8Z"/><path d="M7 21v-9h10v9M7 15h10M7 18h10"/>',
    recibo: '<path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21V3Z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    estrela: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8L12 3Z"/>',
    loja: '<path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 12.5V20h13v-7.5M10 20v-4.5h4V20"/>',
};

function escapar(texto) {
    return texto.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function icone(nome) {
    return `<svg aria-hidden="true" viewBox="0 0 24 24">${desenhos[nome]}</svg>`;
}

function card(produto, beneficio, i) {
    const alvo = `beneficio-${produto.toLowerCase()}-${beneficio.id}`;
    return `<li>
                        <button type="button" class="beneficio-card" id="abrir-${alvo}" popovertarget="${alvo}" aria-haspopup="dialog">
                            ${icone(beneficio.icone)}
                            <span class="beneficio-numero" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
                            <h3>${escapar(beneficio.titulo)}</h3>
                            <p>${escapar(beneficio.resumo)}</p>
                        </button>
                    </li>`;
}

function janela(produto, beneficio, i, total) {
    const alvo = `beneficio-${produto.toLowerCase()}-${beneficio.id}`;
    const situacao = beneficio.situacao ? `<small class="recurso-situacao">${escapar(beneficio.situacao)}</small>` : '';
    const telas = beneficio.telas.map(t => `<img class="beneficio-tela-${t.tipo}" src="${escapar(t.src)}" loading="lazy" alt="${escapar(t.alt)}">`).join('');
    return `<div id="${alvo}" class="captura-painel beneficio-painel" popover role="dialog" aria-labelledby="${alvo}-titulo">
                        <div class="captura-painel-interior">
                            <p class="captura-painel-topo">Benefícios do VINNX ${produto}</p>
                            <div class="captura-painel-janela">
                                <div class="captura-painel-barra"><i aria-hidden="true"></i><span>${i + 1} de ${total}</span>
                                    <button type="button" popovertarget="${alvo}" popovertargetaction="hide" autofocus><span aria-hidden="true">←</span> Voltar</button></div>
                                <div class="beneficio-corpo">
                                    <div class="beneficio-texto">
                                        ${icone(beneficio.icone)}
                                        <h4 id="${alvo}-titulo">${escapar(beneficio.titulo)}</h4>
                                        ${situacao}
                                        <p>${escapar(beneficio.texto)}</p>
                                        <ul role="list">${beneficio.itens.map(item => `<li>${escapar(item)}</li>`).join('')}</ul>
                                    </div>
                                    <div class="beneficio-telas beneficio-telas-${beneficio.telas.length}">${telas}</div>
                                </div>
                            </div>
                        </div>
                    </div>`;
}

export function beneficiosProduto(produto) {
    const { beneficios, negocio } = conteudo[produto];
    return `<section class="produto-beneficios produto-beneficios-11" id="beneficios" aria-labelledby="titulo-beneficios">
                <h2 id="titulo-beneficios">Benefícios para <span>${negocio}</span></h2>
                <p class="beneficios-chamada">Tudo o que o VINNX ${produto} entrega para o dia a dia. Clique em um benefício para ver como funciona no sistema.</p>
                <!-- 30/11/2026 (dono, com um vídeo da vitrine de Funcionalidades: "deixa o card com o mesmo visual que está, mais
                     coloca essa função do video para ver todas as informações"): o benefício com o mouse ou o foco aparece por
                     inteiro no painel ao lado (texto, lista e telas, copiados da janela dele). -->
                <div class="beneficios-vitrine">
                    <ul role="list" class="beneficios-grade">
                    ${beneficios.map((b, i) => card(produto, b, i)).join('\n                    ')}
                    </ul>
                    <aside class="beneficios-previa" aria-hidden="true">
                        <div class="beneficios-previa-texto"></div>
                        <div class="beneficios-previa-telas"></div>
                        <span class="beneficios-previa-ver">Ver em tela cheia <span>→</span></span>
                    </aside>
                </div>
            </section>
            <div class="capturas-recursos capturas-beneficios">
                ${beneficios.map((b, i) => janela(produto, b, i, beneficios.length)).join('\n                ')}
            </div>`;
}
