const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const inteiros = new Intl.NumberFormat('pt-BR');
export const parcelas = 12;

export function preco(centavos) {
    return reais.format(centavos / 100);
}

export function parcelaAnual(plano, desconto) {
    return Math.round(plano.mensalEmCentavos * (100 - desconto) / 100);
}

export function prazo(dias) {
    return dias === 1 ? '1 dia' : dias + ' dias';
}

export function limiteFormatado(limite) {
    return limite.rotulo + ': ' + inteiros.format(limite.valor);
}

const inteiro = valor => Number.isSafeInteger(valor) && valor >= 0;
const texto = valor => typeof valor === 'string' && valor.trim().length > 0;

function ofertaValida(oferta, produto) {
    if (!oferta || oferta.produto !== produto || !inteiro(oferta.dias) || !inteiro(oferta.descontoAnual)
        || oferta.descontoAnual > 100 || !inteiro(oferta.revisao) || !Array.isArray(oferta.planos)) return false;
    const codigos = new Set();
    return oferta.planos.every(plano => {
        if (!plano || !texto(plano.codigo) || codigos.has(plano.codigo) || !texto(plano.nome)
            || !inteiro(plano.mensalEmCentavos) || !Array.isArray(plano.limites)) return false;
        codigos.add(plano.codigo);
        return plano.limites.every(limite => limite && texto(limite.chave) && texto(limite.rotulo) && inteiro(limite.valor));
    });
}

export async function buscarOferta(produto) {
    const url = new URL('/api/publico/oferta', __HUB_OFERTAS_URL__);
    url.searchParams.set('produto', produto);
    const resposta = await fetch(url, { credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!resposta.ok) throw new Error('Oferta indisponível.');
    const oferta = await resposta.json();
    if (!ofertaValida(oferta, produto)) throw new Error('Oferta inválida.');
    return oferta;
}

export function preencherLimites(lista, limites) {
    lista.replaceChildren(...limites.map(limite => {
        const item = document.createElement('li');
        item.textContent = limiteFormatado(limite);
        return item;
    }));
}

export function mostrarCondicoes(oferta) {
    for (const campo of document.querySelectorAll('[data-oferta-prazo]')) {
        campo.textContent = oferta ? ' por ' + prazo(oferta.dias) : '';
    }
    for (const campo of document.querySelectorAll('[data-oferta-desconto]')) {
        const desconto = oferta?.descontoAnual || 0;
        campo.hidden = !desconto;
        campo.textContent = desconto ? desconto + '% OFF' : '';
    }
}
