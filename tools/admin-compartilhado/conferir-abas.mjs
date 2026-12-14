// Uso: node tools/admin-compartilhado/conferir-abas.mjs [URL da prévia] [módulo Playwright]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const origem = process.argv[2] || 'http://127.0.0.1:4381';
const { chromium } = createRequire(import.meta.url)(process.argv[3] || 'playwright');
const navegador = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
const categoriasDe = produto => ['Serviços', ...(produto === 'Book' ? ['Recorrência'] : []), 'PDV', 'Controle de estoque', 'Financeiro',
    'Cadastros', 'Notas fiscais', 'Meios de pagamento'];

async function conferirPainel(aba, catalogo, largura) {
    assert.equal(await aba.getAttribute('aria-selected'), 'true');
    assert.equal(await catalogo.getByRole('tab', { selected: true }).count(), 1);
    const painel = catalogo.getByRole('tabpanel');
    assert.equal(await painel.count(), 1);
    assert.equal(await painel.getAttribute('id'), await aba.getAttribute('aria-controls'));
    assert.equal(await painel.getAttribute('aria-labelledby'), await aba.getAttribute('id'));

    // 30/11/2026: a vitrine (lista à esquerda e a tela do item à direita) no lugar dos cards.
    const cards = painel.locator('.recurso-item');
    const corpo = await cards.first().locator('.recurso-item-texto').evaluate(el => parseFloat(getComputedStyle(el).fontSize));
    assert(corpo >= 14, 'Texto de descrição pequeno a ' + largura + ' px');
    const geometria = await cards.evaluateAll(itens => itens.map(item => {
        const retangulo = item.getBoundingClientRect();
        return { topo: retangulo.top, esquerda: retangulo.left, direita: retangulo.right, texto: item.innerText.trim() };
    }));
    assert(geometria.length > 0, 'Categoria vazia');
    for (const item of geometria) {
        assert(item.texto.length > 10);
        assert(item.esquerda >= -1 && item.direita <= largura + 1, 'Card cortado');
    }
    // Um item por linha; a tela ao lado só aparece a partir de 900 px.
    assert(geometria.every((item, i) => i === 0 || item.topo > geometria[i - 1].topo), 'Lista a ' + largura + ' px');
    const previa = await painel.locator('.recursos-previa').evaluate(el => getComputedStyle(el).display !== 'none');
    assert.equal(previa, largura >= 900, 'Tela ao lado a ' + largura + ' px');
    if (previa) assert.equal(await painel.locator('.recursos-previa-tela img').count(), 1, 'A tela do item aparece ao lado');
    return geometria.map(item => item.texto).join('\n');
}

async function conferirTeclado(abas) {
    await abas.first().focus();
    const ultima = await abas.count() - 1;
    for (const [tecla, indice] of [['End', ultima], ['ArrowRight', 0], ['ArrowLeft', ultima], ['Home', 0], ['ArrowRight', 1]]) {
        await abas.first().page().keyboard.press(tecla);
        const ativa = abas.nth(indice);
        assert.equal(await ativa.getAttribute('aria-selected'), 'true', tecla);
        assert(await ativa.evaluate(el => el === document.activeElement), 'Foco da aba após ' + tecla);
    }
}

async function conferirAbertura(pagina, acao, produto, largura) {
    const captura = await acao.getAttribute('data-captura');
    const cena = await acao.getAttribute('data-cena-admin');
    assert(captura || cena, 'Cada ação deve mostrar uma tela do produto dentro da página');
    const url = pagina.url();
    await acao.scrollIntoViewIfNeeded();
    await acao.evaluate(el => {
        el.addEventListener('click', () => {
            window.posicaoAntesDeAbrir = { y: scrollY, acao: el };
        }, { once: true, capture: true });
    });
    await acao.click();
    if (cena) {
        await pagina.getByRole('heading', { name: 'Admin do VINNX ' + produto, exact: true }).waitFor();
        const visor = pagina.frameLocator('[data-visor="' + (largura <= 700 ? 'celular' : 'principal') + '"] iframe:not([inert])');
        await visor.locator('nav a[aria-current="page"]').filter({ hasText: cena === 'agenda' ? /agenda/i : /preços/i }).waitFor();
        await pagina.getByRole('link', { name: 'Voltar', exact: true }).click();
    } else {
        const aberto = pagina.getByRole('dialog');
        assert.equal(await aberto.getAttribute('id'), captura);
        assert.equal(pagina.url(), url);
        const imagem = aberto.locator('img').first();
        await imagem.evaluate(img => img.decode());
        assert.equal(new URL(await imagem.evaluate(img => img.currentSrc)).origin, new URL(url).origin);
        if (largura === 390) {
            await pagina.goBack();
            await aberto.waitFor({ state: 'hidden' });
            await pagina.waitForFunction(() => {
                const { acao, y } = window.posicaoAntesDeAbrir;
                return document.activeElement === acao && Math.abs(scrollY - y) <= 1;
            }, null, { timeout: 5000 });
            await pagina.goForward();
            await pagina.locator('#' + captura + ':popover-open').waitFor();
        }
        await aberto.getByRole('button', { name: 'Voltar', exact: true }).click();
        await aberto.waitFor({ state: 'hidden' });
        await pagina.waitForFunction(() => !history.state?.capturaRecurso);
    }
    await pagina.waitForFunction(() => {
        const { acao, y } = window.posicaoAntesDeAbrir;
        return acao === document.activeElement && Math.abs(scrollY - y) <= 1 && acao.getClientRects().length > 0;
    }, null, { timeout: 5000 });
}

async function conferir(produto, largura) {
    const pagina = await navegador.newPage({
        viewport: { width: largura, height: 850 },
        reducedMotion: largura <= 390 ? 'reduce' : 'no-preference',
        hasTouch: largura <= 768,
    });
    const erros = [];
    pagina.on('pageerror', erro => erros.push(erro.message));
    const endereco = new URL('/' + produto.toLowerCase(), origem);
    try {
        await pagina.goto(endereco + '#funcionalidades');
        await pagina.evaluate(() => document.fonts.ready);
        const catalogo = pagina.locator('#funcionalidades .recursos-catalogo');
        // Todo item abre uma tela real do produto (dono, 30/11: "não esta aparecendo a tela real do site").
        assert.equal(await catalogo.locator('.recurso-item:not([data-captura]):not([data-cena-admin])').count(), 0, 'Item sem tela');
        if (produto === 'Barber') assert.equal(await catalogo.locator('.recurso-item:not(button[popovertarget][data-captura])').count(), 0);
        assert.equal(await catalogo.locator('.recurso-item[target], .recurso-item[href]:not([href="#ver-produto"])').count(), 0);
        const categorias = categoriasDe(produto);
        const abas = catalogo.getByRole('tablist').getByRole('tab');
        const conteudos = new Set();
        const destinos = new Set();
        const inicio = await pagina.evaluate(() => performance.timeOrigin);
        await abas.first().waitFor();
        assert.deepEqual(await abas.allTextContents().then(rotulos => rotulos.map(v => v.trim())), categorias);
        assert.equal(await abas.first().getAttribute('aria-selected'), 'true');
        for (const nome of categorias) {
            const aba = catalogo.getByRole('tab', { name: nome, exact: true });
            await aba.click();
            const conteudo = await conferirPainel(aba, catalogo, largura);
            assert(!conteudos.has(conteudo), 'Conteúdo repetido em ' + nome);
            conteudos.add(conteudo);
            const acoes = catalogo.getByRole('tabpanel').locator('.recurso-item');
            for (const acao of await acoes.all()) {
                const alvo = await acao.getAttribute('data-captura') || await acao.getAttribute('data-cena-admin');
                assert(alvo, 'Card com ação sem prévia local');
                if (destinos.has(alvo)) continue;
                destinos.add(alvo);
                await conferirAbertura(pagina, acao, produto, largura);
            }
            assert.equal(new URL(pagina.url()).pathname, endereco.pathname);
            assert.equal(await pagina.evaluate(() => performance.timeOrigin), inicio, 'A página recarregou');
        }
        await abas.first().click();
        await conferirTeclado(abas);
        // A aba ativa tem o texto na cor do produto e o sublinhado. O ponteiro sai de cima das abas (o hover também escurece).
        await pagina.mouse.move(0, 0);
        const [cor, sublinhado] = await abas.nth(1).evaluate(async el => {
            await Promise.allSettled(el.getAnimations().map(animacao => animacao.finished));
            return [getComputedStyle(el).color, getComputedStyle(el).boxShadow];
        });
        const inativa = await abas.first().evaluate(el => getComputedStyle(el).color);
        assert.notEqual(cor, inativa, 'A aba ativa deve ter destaque visual');
        assert.notEqual(sublinhado, 'none', 'A aba ativa é sublinhada');
        assert(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Rolagem horizontal');
        assert.equal(await pagina.getByRole('heading', { name: 'Telas do ' + produto, exact: true }).count(), 0);
        assert.equal(await pagina.locator('#funcionalidades .funcionalidades-grade').count(), 0);
        assert.equal(await pagina.locator('#funcionalidades + #como-funciona').count(), 1);
        assert.deepEqual(erros, []);
        console.log(produto, largura + ' px — ' + categoriasDe(produto).length + ' categorias, teclado, telas de todos os itens e vitrine conferidos.');
        return cor;
    } finally {
        await pagina.close();
    }
}

try {
    for (const largura of [1280, 768, 390, 320]) {
        const barber = await conferir('Barber', largura);
        const book = await conferir('Book', largura);
        assert.notEqual(barber, book, 'A seleção deve usar a paleta do próprio produto');
    }
} finally {
    await navegador.close();
}
