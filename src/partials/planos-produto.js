const beneficios = [
    ['Teste grátis<span data-oferta-prazo></span>', 'Conheça antes de contratar.',
        '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M7.5 3v4m9-4v4M4 10h16"/>'],
    ['Cancele quando quiser', 'Sem burocracia.',
        '<path d="m5 12 4.5 4.5L19 7"/>'],
    ['Seus dados protegidos', 'Segurança e privacidade.',
        '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5M12 12v9"/>'],
    ['Suporte humanizado', 'Ajuda quando precisar.',
        '<path d="M4 13v-2a8 8 0 0 1 16 0v5a4 4 0 0 1-4 4h-2"/><rect x="3.5" y="11" width="4" height="6.5" rx="1.5"/><rect x="16.5" y="11" width="4" height="6.5" rx="1.5"/>'],
];

function faixaBeneficios() {
    const itens = beneficios.map(([titulo, descricao, desenho]) => `<li>
        <span class="planos-beneficio-icone" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${desenho}</svg></span>
        <div><strong>${titulo}</strong><p>${descricao}</p></div>
    </li>`).join('');
    return `<div class="planos-beneficios">
        <ul role="list" aria-label="Benefícios dos planos">${itens}</ul>
        <ul aria-hidden="true">${itens}</ul>
    </div>`;
}

// 30/11/2026 (dono: "Podemos colocar mais beneficios dentro dos cards"; "pode fazer o mesmo no barber"): o que o plano
// inclui, abaixo dos limites que vêm do Hub. Só o que o produto entrega e a página já mostra, conferido nos planos
// publicados (platform_plan_versions; a adesão pelo Hub copia os recursos do plano de mesmo código):
// - Book: Silver, Gold e Black liberam os mesmos recursos (assinaturas, promoções, tarefas e adicionais);
// - Barber: o Start não tem assinaturas, promoções nem tarefas; o Pro e o Max têm. O item com `planos` só fica no card
//   desses planos (links-planos.js tira o resto).
const recursosPorProduto = {
    Book: [
        'Agendamento online pelo site da clínica',
        'Reserva de salas e equipamentos',
        'Ficha de anamnese e histórico',
        'Orçamentos com sinal',
        'Comanda e comissões',
        'Assinaturas, promoções e cupons',
    ],
    Barber: [
        'Agenda da equipe e encaixes',
        'Agendamento pelo link da barbearia',
        'Comandas e caixa',
        'Controle de estoque',
        'Comissões por barbeiro',
        ['Assinaturas, promoções e cupons', ['pro', 'max']],
        ['Tarefas da equipe', ['pro', 'max']],
    ],
};

function listaDeRecursos(nomeProduto) {
    const recursos = recursosPorProduto[nomeProduto];
    if (!recursos) return '';
    const itens = recursos.map(recurso => Array.isArray(recurso)
        ? `<li data-planos="${recurso[1].join(' ')}">${recurso[0]}</li>`
        : `<li>${recurso}</li>`);
    return `<ul class="plano-recursos" role="list" aria-label="Recursos do plano">
            ${itens.join('\n            ')}
        </ul>`;
}

// 30/11/2026 (dono, com a foto de outra página de preços: "vamos tentar fazer desse jeito mais com o mesmo visual do
// book"; depois, "pode fazer o mesmo no barber"): cards brancos e separados, nas cores de cada produto. Primeiro o preço
// (no anual, o valor do mês com o preço cheio riscado, o total do ano e a economia), depois o botão e, abaixo, os limites e
// os recursos. A primeira lista é a dos limites (links-planos.js preenche `card.querySelector('ul')`).
// 02/12/2026 (dono, sobre a análise da compra: "Sim, preparar"): o card tinha um botão só, "Solicitar teste grátis",
// e quem queria comprar caía no cadastro do teste. Agora são dois: "Assinar agora" leva ao cadastro já na assinatura
// (`modalidade=assinatura`, com o plano e o período do card; src/components/cadastro-teste.js abre direto nela) e
// "Testar grátis" continua levando ao teste. links-planos.js põe plano, revisão e período nos dois.
// 08/12/2026 (dono: "pode remover o botao assinar agora e deixar só os sete dias gratis"; "coloca o teste como
// obrigatorio, que so cobrar quando o teste dos sete dias vence"; sem cartão no cadastro): o card volta a ter um botão
// só, o do teste grátis com o plano e o período do card. A cobrança começa quando o teste vence.
function modeloPlano(botaoTeste, comCadastro, nomeProduto) {
    const botao = comCadastro
        ? `<a class="produto-teste" data-escolher-plano="teste" href="{{urlComecar}}"><span>Testar grátis<span data-oferta-prazo></span></span> <span aria-hidden="true">→</span></a>`
        : botaoTeste;
    return `<template><article class="plano">
        <p class="plano-selo">Mais vendido</p>
        <h3></h3>
        <div class="plano-valor">
            <div class="valor-anual">
                <p class="plano-anterior"><span class="sr-only">Preço antes do desconto: </span><s></s> <span class="plano-desconto"></span></p>
                <p class="plano-preco"><strong><span class="plano-moeda">R$</span></strong> <span>/ mês</span></p>
                <p class="plano-periodo"></p>
                <p class="plano-economia"></p>
            </div>
            <div class="valor-mensal"><p class="plano-preco"><strong><span class="plano-moeda">R$</span></strong> <span>/ mês</span></p></div>
        </div>
        ${botao}
        <ul role="list"></ul>
        ${listaDeRecursos(nomeProduto)}
    </article></template>`;
}

export function planosProduto(nomeProduto, botaoTeste, whatsapp, comCadastro) {
    const nomePeriodo = `periodo-${nomeProduto.toLowerCase()}`;
    return `<section class="produto-planos planos-cartoes" id="planos" data-oferta-produto="${nomeProduto.toLowerCase()}" aria-labelledby="titulo-planos">
        <div class="planos-cabecalho">
            <h2 id="titulo-planos" data-i18n-bloco>Planos do <span>${nomeProduto}</span></h2>
            <p class="planos-subtitulo">Todos os planos começam com um teste grátis<span data-oferta-prazo></span>.</p>
            <fieldset class="planos-cobranca" hidden>
                <legend class="sr-only">Período de cobrança</legend>
                <label>
                    <input type="radio" name="${nomePeriodo}" value="anual" checked>
                    <span>Anual <small data-oferta-desconto hidden></small></span>
                </label>
                <label>
                    <input type="radio" name="${nomePeriodo}" value="mensal">
                    <span>Mensal</span>
                </label>
            </fieldset>
        </div>
        <p class="oferta-status" role="status" data-oferta-status>Carregando os planos…</p>
        <button type="button" class="oferta-repetir" data-oferta-repetir hidden>Tentar novamente</button>
        <div class="planos-grade"></div>
        ${modeloPlano(botaoTeste, comCadastro, nomeProduto)}
        ${faixaBeneficios()}
        <a class="planos-contato" href="${whatsapp}" target="_blank" rel="noopener noreferrer">
            <span class="whatsapp-circulo" aria-hidden="true"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></span>
            Tirar dúvidas no WhatsApp
        </a>
    </section>`;
}
