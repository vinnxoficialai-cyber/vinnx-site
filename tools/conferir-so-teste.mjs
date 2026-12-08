// node tools/conferir-so-teste.mjs [módulo Playwright]
// 08/12/2026 (dono: "pode remover o botao assinar agora e deixar só os sete dias gratis"; "coloca o teste como obrigatorio,
// que so cobrar quando o teste dos sete dias vence"; sem cartão no cadastro). Sobe o site pelo Vite (modo dev, local), responde
// a oferta do Hub com dados fictícios e confere, no Barber e no Book:
//   CARDS_SO_TESTE   -- cada card dos planos tem um botão só, o do teste grátis, com o plano, a revisão e o período, e sem
//                       `modalidade`; "Assinar agora" não aparece na página;
//   FORM_SO_TESTE    -- o cadastro não oferece "Assinar agora": título, botão e envio são os do teste;
//   LINK_ANTIGO      -- um link antigo com `modalidade=assinatura` abre o teste, sem planos nem preços, e o endereço perde a
//                       `modalidade` (o plano e o período continuam).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright');
const oferta = produto => ({
    produto, dias: 7, descontoAnual: 16, revisao: 3,
    planos: ['primeiro', 'segundo', 'terceiro'].map((codigo, i) => ({
        codigo, nome: 'Plano de teste ' + (i + 1), mensalEmCentavos: 19700 + 10000 * i,
        limites: [{ chave: 'profissionais', rotulo: 'Profissionais', valor: 2 + i }],
    })),
});

const servidor = await createServer({ root: raiz, logLevel: 'silent', server: { host: '127.0.0.1', port: 0, open: false, strictPort: false } });
await servidor.listen();
const base = servidor.resolvedUrls.local[0];
const navegador = await chromium.launch({ headless: true });
try {
    for (const produto of ['barber', 'book']) {
        const pagina = await navegador.newPage({ viewport: { width: 1280, height: 900 } });
        const erros = [];
        pagina.on('pageerror', e => erros.push(e.message));
        await pagina.route('**/api/publico/oferta**', rota => rota.fulfill({
            status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
            body: JSON.stringify(oferta(new URL(rota.request().url()).searchParams.get('produto'))),
        }));

        // CARDS_SO_TESTE
        await pagina.goto(new URL('/' + produto + '.html#planos', base).href);
        const cards = pagina.locator('#planos article');
        await cards.nth(2).waitFor({ timeout: 20000 });
        assert.equal(await cards.count(), 3, produto + ' CARDS_SO_TESTE: três planos');
        for (let i = 0; i < 3; i++) {
            const links = cards.nth(i).locator('a[data-escolher-plano]');
            assert.equal(await links.count(), 1, produto + ' CARDS_SO_TESTE: um botão só no card ' + i);
            assert.match(await links.innerText(), /Testar grátis/, produto + ' CARDS_SO_TESTE: o botão é o do teste');
            const url = new URL(await links.getAttribute('href'));
            assert.equal(url.searchParams.get('modalidade'), null, produto + ' CARDS_SO_TESTE: sem modalidade no link');
            assert.equal(url.searchParams.get('plano'), ['primeiro', 'segundo', 'terceiro'][i]);
            assert.equal(url.searchParams.get('revisao'), '3');
            assert.ok(url.searchParams.get('periodo'), produto + ' CARDS_SO_TESTE: o período vai junto');
        }
        assert.doesNotMatch(await pagina.locator('#planos').innerText(), /Assinar agora/, produto + ' CARDS_SO_TESTE: sem "Assinar agora" nos planos');

        // LINK_ANTIGO e FORM_SO_TESTE
        await pagina.goto(new URL('/teste-' + produto + '.html?modalidade=assinatura&plano=segundo&revisao=3&periodo=anual', base).href);
        const main = pagina.getByRole('main');
        const marca = produto === 'barber' ? 'Barber' : 'Book';
        await main.getByRole('heading', { name: 'Comece seu teste grátis do ' + marca, exact: true }).waitFor({ timeout: 20000 });
        await main.getByRole('button', { name: 'Começar teste grátis', exact: true }).waitFor();
        await pagina.waitForFunction(() => !new URL(location.href).searchParams.has('modalidade'));
        const endereco = new URL(pagina.url());
        assert.equal(endereco.searchParams.get('plano'), 'segundo', produto + ' LINK_ANTIGO: o plano continua');
        assert.equal(endereco.searchParams.get('periodo'), 'anual', produto + ' LINK_ANTIGO: o período continua');
        assert.doesNotMatch(await main.innerText(), /Assinar agora|Continuar para assinatura|R\$\s*\d/, produto + ' FORM_SO_TESTE: sem assinatura nem preço');
        assert.equal(await main.locator('input[name="plano"], .cadastro-preco').count(), 0, produto + ' LINK_ANTIGO: sem a escolha de planos');
        assert.equal(await main.locator('input[name="modalidade"]:checked').getAttribute('value'), 'teste');
        // O envio do teste não leva `modalidade`, leva o plano do link.
        const envio = await pagina.evaluate(() => {
            const form = document.querySelector('.cadastro-form');
            const dados = new FormData(form);
            return { modalidade: dados.get('modalidade'), plano: dados.get('plano') };
        });
        assert.equal(envio.modalidade, null, produto + ' FORM_SO_TESTE: o envio não leva modalidade');
        assert.equal(envio.plano, 'segundo', produto + ' FORM_SO_TESTE: o envio leva o plano do link');
        assert.deepEqual(erros, [], produto + ': sem erro na página');
        await pagina.close();
        console.log(produto, '— só o teste grátis: cards, formulário e link antigo conferidos.');
    }
} finally {
    await navegador.close();
    await servidor.close();
}
