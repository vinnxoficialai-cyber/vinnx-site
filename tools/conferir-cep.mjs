// node tools/conferir-cep.mjs [módulo Playwright]
// 08/12/2026 (dono: "quando colocar o cep da tem que prencher o a rua o estado"). Sobe o site pelo Vite (modo dev, local),
// monta a aba Dados da unidade (a mesma peça do Barber e do Book), responde o ViaCEP com dados fictícios e confere:
//   ORDEM            -- o CEP vem antes do logradouro;
//   PREENCHE         -- com 8 números, rua, bairro, cidade e UF são preenchidos, o aviso diz para conferir e o rascunho é salvo;
//   SEM_RUA          -- CEP geral da cidade (sem rua): só cidade e UF, e a rua digitada continua;
//   NAO_ENCONTRADO   -- CEP que não existe: avisa e não apaga o que foi digitado;
//   FORA_DO_AR       -- sem resposta: nada muda e não aparece aviso;
//   OUTRO_PAIS       -- fora do Brasil não consulta.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright');
const RESPOSTAS = {
    '35523311': { cep: '35523-311', logradouro: 'Rua das Flores', bairro: 'Centro', localidade: 'Nova Serrana', uf: 'MG' },
    '35519000': { cep: '35519-000', logradouro: '', bairro: '', localidade: 'Nova Serrana', uf: 'MG' },
    '01001999': { erro: true },
};

const servidor = await createServer({ root: raiz, logLevel: 'silent', server: { host: '127.0.0.1', port: 0, open: false, strictPort: false } });
await servidor.listen();
const navegador = await chromium.launch({ headless: true });
try {
    const pagina = await navegador.newPage({ viewport: { width: 500, height: 900 } });
    const erros = [];
    pagina.on('pageerror', e => erros.push(e.message));
    const consultas = [];
    await pagina.route('https://viacep.com.br/**', rota => {
        const cep = new URL(rota.request().url()).pathname.split('/')[2];
        consultas.push(cep);
        if (cep === '30130000') return rota.abort('internetdisconnected');
        return rota.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
            body: JSON.stringify(RESPOSTAS[cep] || { erro: true }) });
    });
    await pagina.goto(new URL('/teste-book.html', servidor.resolvedUrls.local[0]).href);
    await pagina.evaluate(async () => {
        const { unidadeBarber } = await import('/src/partials/unidade-barber.js');
        const { iniciarUnidadeBarber } = await import('/src/components/unidade-barber.js');
        document.body.innerHTML = '<form id="f"><fieldset data-etapa="0"></fieldset></form>';
        const form = document.getElementById('f');
        form.firstChild.innerHTML = unidadeBarber({
            nome: '<label class="configuracao-campo"><span>Nome da unidade</span><input name="negocio"></label>',
            endereco: '<label class="configuracao-campo"><span>Logradouro</span><input name="endereco"></label>',
            logo: '', produto: 'Book',
        });
        window.salvos = 0;
        const unidade = iniciarUnidadeBarber(form, { salvar() { window.salvos++; }, aoTrocarAba() {}, avisar() {} });
        unidade.restaurar(null, { email: 'teste@exemplo.com', nome: 'Teste' });
    });
    const cep = pagina.locator('[data-u="zip"]');
    const aviso = pagina.locator('[data-cep-status]');
    const valores = () => pagina.evaluate(() => ({
        rua: document.querySelector('[name="endereco"]').value, bairro: document.querySelector('[data-u="district"]').value,
        cidade: document.querySelector('[data-u="city"]').value, uf: document.querySelector('[data-u="state"]').value,
    }));
    const limpar = () => pagina.evaluate(() => {
        for (const s of ['[name="endereco"]', '[data-u="district"]', '[data-u="city"]', '[data-u="zip"]']) document.querySelector(s).value = '';
        document.querySelector('[data-u="state"]').value = '';
    });

    // ORDEM
    assert.ok(await pagina.evaluate(() => Boolean(document.querySelector('[data-u="zip"]')
        .compareDocumentPosition(document.querySelector('[name="endereco"]')) & Node.DOCUMENT_POSITION_FOLLOWING)), 'ORDEM: o CEP vem antes do logradouro');

    // PREENCHE
    await cep.pressSequentially('35523311');
    await pagina.waitForFunction(() => document.querySelector('[data-u="city"]').value !== '');
    assert.equal(await cep.inputValue(), '35523-311', 'PREENCHE: a máscara do CEP continua');
    assert.deepEqual(await valores(), { rua: 'Rua das Flores', bairro: 'Centro', cidade: 'Nova Serrana', uf: 'MG' }, 'PREENCHE: rua, bairro, cidade e UF');
    assert.match(await aviso.innerText(), /Endereço preenchido pelo CEP\. Confira e informe o número\./, 'PREENCHE: o aviso');
    assert.ok(await pagina.evaluate(() => window.salvos) > 0, 'PREENCHE: o rascunho é salvo');
    assert.deepEqual(consultas, ['35523311'], 'PREENCHE: uma consulta só, com os 8 números');
    await cep.dispatchEvent('input');
    await pagina.waitForTimeout(300);
    assert.deepEqual(consultas, ['35523311'], 'PREENCHE: o mesmo CEP não consulta de novo');

    // SEM_RUA
    await limpar();
    await pagina.fill('[name="endereco"]', 'Rua digitada');
    await cep.pressSequentially('35519000');
    await pagina.waitForFunction(() => document.querySelector('[data-u="city"]').value !== '');
    assert.deepEqual(await valores(), { rua: 'Rua digitada', bairro: '', cidade: 'Nova Serrana', uf: 'MG' }, 'SEM_RUA: só cidade e UF');
    assert.match(await aviso.innerText(), /Cidade e UF preenchidas pelo CEP/, 'SEM_RUA: o aviso');

    // NAO_ENCONTRADO
    await limpar();
    await pagina.fill('[data-u="city"]', 'Cidade digitada');
    await cep.pressSequentially('01001999');
    await pagina.waitForFunction(() => /não encontrado/.test(document.querySelector('[data-cep-status]').textContent));
    assert.equal((await valores()).cidade, 'Cidade digitada', 'NAO_ENCONTRADO: não apaga o que foi digitado');

    // FORA_DO_AR
    await limpar();
    await cep.pressSequentially('30130000');
    await pagina.waitForFunction(() => document.querySelector('[data-cep-status]').hidden);
    assert.deepEqual(await valores(), { rua: '', bairro: '', cidade: '', uf: '' }, 'FORA_DO_AR: nada muda');

    // OUTRO_PAIS
    const antes = consultas.length;
    await pagina.selectOption('[data-u="country"]', 'US');
    await cep.pressSequentially('35523311');
    await pagina.waitForTimeout(500);
    assert.equal(consultas.length, antes, 'OUTRO_PAIS: fora do Brasil não consulta');

    assert.deepEqual(erros, [], 'sem erro na página');
    console.log('CEP_OK: ordem, preenche, sem rua, não encontrado, fora do ar e outro país conferidos.');
} finally {
    await navegador.close();
    await servidor.close();
}
