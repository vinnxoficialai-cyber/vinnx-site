import { buscarOferta, limiteFormatado, mostrarCondicoes, parcelaAnual, parcelas, preencherLimites, preco } from '../data/planos-produto.js';

const secao = document.querySelector('[data-oferta-produto]');
if (secao) {
    const grade = secao.querySelector('.planos-grade');
    const modelo = secao.querySelector('template');
    const periodo = secao.querySelector('.planos-cobranca');
    const mensagem = secao.querySelector('[data-oferta-status]');
    const tentar = secao.querySelector('[data-oferta-repetir]');
    const faq = document.querySelector('[data-oferta-faq]');
    const produto = secao.dataset.ofertaProduto;
    let geracao = 0;

    function atualizarLinks() {
        for (const link of grade.querySelectorAll('[data-escolher-plano]')) {
            const url = new URL(link.href);
            url.searchParams.set('periodo', periodo.querySelector(':checked').value);
            link.href = url.href;
        }
    }

    function criarCard(plano, oferta, indice) {
        const card = modelo.content.firstElementChild.cloneNode(true);
        const destaque = plano.codigo === (produto === 'barber' ? 'pro' : 'gold');
        card.classList.toggle('plano-indicado', destaque);
        if (!destaque) card.querySelector('.plano-selo').remove();
        const titulo = card.querySelector('h3');
        titulo.textContent = plano.nome;
        titulo.id = 'nome-plano-' + indice;
        card.setAttribute('aria-labelledby', titulo.id);
        preencherLimites(card.querySelector('ul'), plano.limites);
        const mensal = plano.mensalEmCentavos;
        const anual = parcelaAnual(plano, oferta.descontoAnual);
        // 30/11/2026: o card mostra o valor do mês, com o preço cheio riscado, e a economia no ano.
        card.querySelector('s').textContent = preco(mensal);
        card.querySelector('.plano-economia').textContent = oferta.descontoAnual && mensal > anual
            ? 'Economia de ' + preco(parcelas * (mensal - anual)) + ' no ano' : '';
        // O recurso que só alguns planos têm (data-planos, de planos-produto.js) sai do card dos outros.
        for (const item of card.querySelectorAll('.plano-recursos [data-planos]')) {
            if (!item.dataset.planos.split(' ').includes(plano.codigo)) item.remove();
        }
        card.querySelector('.plano-anterior').hidden = !oferta.descontoAnual;
        card.querySelector('.plano-desconto').textContent = oferta.descontoAnual + '% OFF';
        card.querySelector('.plano-periodo').textContent = 'Total anual de ' + preco(parcelas * anual);
        for (const [seletor, valor] of [['.valor-anual strong', anual], ['.valor-mensal strong', mensal]]) {
            const caixa = card.querySelector(seletor);
            caixa.append(' ' + (valor / 100).toLocaleString('pt-BR', { minimumFractionDigits: valor % 100 ? 2 : 0 }));
        }
        for (const link of card.querySelectorAll('[data-escolher-plano]')) {
            const url = new URL(link.getAttribute('href'), document.baseURI);
            url.searchParams.set('plano', plano.codigo);
            url.searchParams.set('revisao', oferta.revisao);
            link.href = url.href;
        }
        return card;
    }

    async function carregar() {
        const minhaGeracao = ++geracao;
        grade.replaceChildren();
        mostrarCondicoes(null);
        faq.textContent = '';
        periodo.hidden = true;
        tentar.hidden = true;
        mensagem.textContent = 'Carregando os planos…';
        try {
            const oferta = await buscarOferta(produto);
            if (minhaGeracao !== geracao) return;
            grade.replaceChildren(...oferta.planos.map((plano, i) => criarCard(plano, oferta, i)));
            grade.classList.toggle('planos-quantidade-variavel', oferta.planos.length !== 3);
            mostrarCondicoes(oferta);
            // Um plano por linha (dono, 14/12/2026: "Vamos melhorar, dando espaço"). Cada limite fica num texto próprio,
            // para o tradutor achar "Clínicas: {1}" e os outros padrões.
            faq.replaceChildren(...oferta.planos.map(plano => {
                const item = document.createElement('li');
                const nome = document.createElement('strong');
                nome.textContent = plano.nome;
                item.append(nome);
                plano.limites.forEach((limite, i) => {
                    const parte = document.createElement('span');
                    parte.textContent = limiteFormatado(limite);
                    item.append(i ? ', ' : ' — ', parte);
                });
                return item;
            }));
            const vazio = !oferta.planos.length;
            periodo.hidden = vazio;
            tentar.hidden = !vazio;
            mensagem.textContent = vazio ? 'Nenhum plano disponível no momento.' : '';
            atualizarLinks();
        } catch {
            if (minhaGeracao !== geracao) return;
            mensagem.textContent = 'Não foi possível carregar os planos.';
            tentar.hidden = false;
        }
    }

    periodo.addEventListener('change', atualizarLinks);
    tentar.addEventListener('click', carregar);
    window.addEventListener('pageshow', evento => { if (evento.persisted) carregar(); });
    carregar();
}
