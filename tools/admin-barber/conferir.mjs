// Uso: node tools/admin-barber/conferir.mjs [caminho-do-modulo-playwright]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const {chromium} = createRequire(import.meta.url)(process.argv[2] || 'playwright');
const painel = await readFile(new URL('../../public/produtos/admin-barber/index.html', import.meta.url));
const rotas = ['/produtos/admin-barber/index.html', '/midia-vinnx/produtos/admin-barber/index.html'];
const servidor = createServer((req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (rotas.includes(req.url)) return res.end(painel);
    const indice = ['/desktop', '/celular'].indexOf(req.url);
    if (indice < 0) { res.writeHead(404); return res.end(); }
    res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
        <link rel="icon" href="data:,"><style>*{box-sizing:border-box;margin:0}iframe{border:0;width:100%;height:100dvh}</style>
        <script>window.avisos = []; addEventListener('message', evento => {
            if (evento.source === document.querySelector('iframe')?.contentWindow) window.avisos.push(evento.data);
        });</script>
        <iframe sandbox="allow-scripts" title="Demonstração do Barber" src="${rotas[indice]}"></iframe>`);
});
await new Promise((ok, erro) => { servidor.once('error',erro); servidor.listen(0, '127.0.0.1', ok); });
const origem = 'http://127.0.0.1:' + servidor.address().port;
let navegador;
try {
    navegador = await chromium.launch(process.env.CHROME_CHANNEL ? {channel: process.env.CHROME_CHANNEL} : {});
    for (const [indice, largura] of [1280, 390].entries()) {
        const contexto = await navegador.newContext({viewport:{width:largura,height:844}, locale:'pt-BR'});
        const page = await contexto.newPage();
        const erros = [], requisicoes = [];
        page.on('pageerror',e => erros.push(e.message));
        await contexto.route(url => url.origin !== origem && url.protocol !== 'data:', route => {
            requisicoes.push(route.request().url()); return route.abort();
        });
        page.on('request', req => {
            if (req.resourceType() !== 'document' && !req.url().startsWith('data:')) requisicoes.push(req.url());
        });
        await page.goto(origem + (indice ? '/celular' : '/desktop'));
        const tela = page.frames().find(frame => frame !== page.mainFrame());
        await tela.getByRole('heading', {name:'Serviços & Preços'}).waitFor();
        await page.waitForFunction(() => window.avisos.some(aviso => aviso.tipo === 'vinnx:visor-pronto'));
        assert.match(await tela.locator('meta[http-equiv]').getAttribute('content'), /connect-src 'none'/);
        assert.ok(await tela.evaluate(() => {
            try { void window.localStorage; return false; } catch (e) { return e.name === 'SecurityError'; }
        }));
        const busca = tela.getByPlaceholder('Buscar serviço...').filter({visible:true});
        await busca.fill('toalha');
        await tela.getByText('Barba com toalha quente',{exact:true}).filter({visible:true}).first().waitFor();
        assert.equal(await tela.getByText('Corte degradê',{exact:true}).filter({visible:true}).count(), 0);
        await busca.fill('');
        if (indice === 0) {
            await tela.getByRole('button',{name:'Lista',exact:true}).click();
            assert.ok(await tela.locator('table:visible').count());
            await tela.getByRole('button',{name:'Grade',exact:true}).click();
            assert.equal(await tela.locator('table:visible').count(), 0);
            await tela.getByRole('button',{name:'Editar',exact:true}).first().click();
            await tela.getByPlaceholder('Ex: Corte Masculino').fill('Corte de exemplo');
            await tela.getByRole('button',{name:'Salvar',exact:true}).click();
            await tela.getByText('Corte de exemplo',{exact:true}).filter({visible:true}).first().waitFor();
        }
        await tela.getByRole('link',{name:'Agenda da equipe'}).click();
        await tela.getByRole('heading',{name:'Agenda',exact:true}).waitFor();
        await page.waitForFunction(() => window.avisos.some(aviso => aviso.tipo === 'vinnx:tela-selecionada' && aviso.rota === '/agenda'));
        if (indice === 1) {
            const lista = tela.getByRole('button',{name:'Ver lista',exact:true});
            if (await lista.isVisible()) await lista.click();
            await tela.locator('.agenda-mobile-list-view').waitFor();
            assert.equal(await tela.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        } else {
            const grade = tela.locator('.agenda-day-scroll:visible');
            await grade.getByText('Pedro Rocha',{exact:true}).first().waitFor();
            await tela.getByPlaceholder('Buscar cliente, serviço...').fill('Bruno');
            await grade.getByText('Bruno Lima',{exact:true}).first().waitFor();
            assert.equal(await grade.getByText('Pedro Rocha',{exact:true}).count(), 0);
        }
        await tela.getByText('Bruno Lima',{exact:true}).filter({visible:true}).first().waitFor();
        await page.evaluate(() => document.querySelector('iframe').contentWindow.postMessage({tipo:'vinnx:abrir-tela', rota:'/services'}, '*'));
        await tela.getByRole('heading', {name:'Serviços & Preços'}).waitFor();
        if (indice === 0) {
            await tela.getByText('Corte de exemplo',{exact:true}).filter({visible:true}).first().waitFor();
            await page.reload();
            await page.frameLocator('iframe').getByText('Corte degradê',{exact:true}).filter({visible:true}).first().waitFor();
        }
        assert.deepEqual(erros, []);
        assert.deepEqual(requisicoes, []);
        console.log(largura + ' px: telas oficiais interativas, iframe isolado, dados fictícios e nenhuma requisição de subrecurso.');
        await contexto.close();
    }
} finally {
    if (navegador) await navegador.close();
    await new Promise(ok => servidor.close(ok));
}
