// Uso: node tools/admin-compartilhado/conferir-navegacao.mjs [URL da prévia] [módulo Playwright]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const origem = process.argv[2] || 'http://127.0.0.1:4381';
const { chromium } = createRequire(import.meta.url)(process.argv[3] || 'playwright');
const navegador = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });

async function conferir(produto, largura) {
    const pagina = await navegador.newPage({
        viewport: { width: largura, height: 850 },
        reducedMotion: largura === 390 ? 'reduce' : 'no-preference',
        hasTouch: largura === 390,
    });
    try {
        const erros = [];
        pagina.on('pageerror', erro => erros.push(erro.message));
        const endereco = new URL('/' + produto.toLowerCase(), origem);
        await pagina.goto(endereco + '#demonstracao');
        const abrir = pagina.getByRole('link', { name: 'Ver produto', exact: true });
        const voltar = pagina.getByRole('link', { name: 'Voltar', exact: true });
        const titulo = pagina.getByRole('heading', { name: 'Admin do VINNX ' + produto, exact: true });

        await pagina.evaluate(() => document.fonts.ready);
        await abrir.scrollIntoViewIfNeeded();
        await abrir.evaluate(link => {
            const pergunta = document.querySelector('.perguntas-do-produto details');
            pergunta.open = true;
            link.addEventListener('click', () => {
                window.origemDaProva = { pergunta, x: scrollX, y: scrollY };
            }, { once: true, capture: true });
        });
        await abrir.click();
        await titulo.waitFor();
        const dispositivo = largura === 390 ? 'celular' : 'principal';
        const visor = pagina.locator('[data-visor="' + dispositivo + '"] iframe:not([inert])');
        const principal = visor.contentFrame();
        const palco = pagina.locator('.vista-admin-palco');
        const fundoDoPalco = await palco.evaluate(el => getComputedStyle(el).backgroundImage);
        if (produto === 'Book') {
            const verdeDaDemonstracao = await pagina.locator('#demonstracao').evaluate(el => getComputedStyle(el).backgroundColor);
            assert.equal(fundoDoPalco, 'none');
            assert.equal(verdeDaDemonstracao, 'rgb(96, 116, 90)');
            assert.equal(await palco.evaluate(el => getComputedStyle(el).backgroundColor), verdeDaDemonstracao);
        } else {
            const superficieDosCards = await pagina.locator('#beneficios li').first()
                .evaluate(el => getComputedStyle(el).backgroundImage);
            assert.match(superficieDosCards, /gradient/);
            assert.equal(fundoDoPalco, superficieDosCards);
        }
        assert.equal(await palco.locator('button').count(), 0);
        const imagem = palco.locator('picture img');
        await imagem.evaluate(img => img.decode());
        assert.equal(await imagem.evaluate(img => img.naturalWidth), largura === 390 ? 576 : 1920);
        await principal.locator('nav a[aria-current="page"]').filter({ hasText: /preços/i }).waitFor();
        if (largura === 1280) {
            await principal.locator('body').evaluate(() => new Promise((resolve, reject) => {
                const limite = performance.now() + 6000;
                function conferirMovimento() {
                    if (document.scrollingElement.scrollTop > 15) return resolve();
                    if (performance.now() > limite) return reject(Error('O catálogo ficou parado.'));
                    requestAnimationFrame(conferirMovimento);
                }
                conferirMovimento();
            }));
            await pagina.locator('[data-nome-cena]').filter({ hasText: /agenda/i }).waitFor();
            await pagina.locator('[data-nome-cena]').filter({ hasText: /preços/i }).waitFor();
        }
        // O driver devolve coordenadas internas sem a escala CSS do iframe isolado.
        // Envia o toque físico ao pixel que a pessoa vê no aparelho.
        const alvo = await principal.getByRole('link', { name: /agenda/i }).evaluate(link => {
            const area = link.getBoundingClientRect();
            return { x: area.left + area.width / 2, y: area.top + area.height / 2, largura: innerWidth };
        });
        const caixa = await visor.boundingBox();
        const escala = caixa.width / alvo.largura;
        const x = caixa.x + escala * alvo.x, y = caixa.y + escala * alvo.y;
        if (largura === 390) await pagina.touchscreen.tap(x, y);
        else await pagina.mouse.click(x, y);
        await principal.locator('nav a[aria-current="page"]').filter({ hasText: /agenda/i }).waitFor();
        if (largura === 1280) {
            const celular = pagina.frameLocator('[data-visor="celular"] iframe:not([inert])');
            await celular.locator('nav a[aria-current="page"]').filter({ hasText: /agenda/i }).waitFor();
        }
        async function conferirRetorno() {
            await abrir.waitFor();
            await pagina.waitForFunction(() => {
                const { pergunta, x, y } = window.origemDaProva;
                return pergunta.isConnected && pergunta.open && scrollX === x && scrollY === y
                    && document.activeElement.matches('.ver-produto');
            }, null, { timeout: 5000 });
            assert.equal(new URL(pagina.url()).hash, '#demonstracao');
        }
        await voltar.click();
        await conferirRetorno();
        await pagina.goForward();
        await titulo.waitFor();
        await pagina.goBack();
        await conferirRetorno();
        await pagina.goto(endereco + '#ver-produto');
        await voltar.click();
        await abrir.waitFor();
        assert.equal(new URL(pagina.url()).hash, '#demonstracao');
        assert.deepEqual(erros, []);
        console.log(produto, largura + ' px — abertura, agenda, histórico e posição de retorno conferidos.');
    } finally {
        await pagina.close();
    }
}

try {
    for (const produto of ['Barber', 'Book']) {
        for (const largura of [1280, 390]) await conferir(produto, largura);
    }
} finally {
    await navegador.close();
}
