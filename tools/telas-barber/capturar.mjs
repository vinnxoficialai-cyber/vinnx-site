// Abre cada tela do documento gerado e salva a captura em webp (public/produtos). Mostra os erros do console.
//   node tools/telas-barber/capturar.mjs <telas.html> <rota>=<arquivo.webp>[@larguraxaltura][~Texto[|n]] ...
// A rota pode ter "=" (#/site?t=barbearia-ipe): o arquivo começa no último "=" antes do .webp.
// Nada sai para a rede: só file:, data: e blob: carregam; o resto é bloqueado e aparece nos erros.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { join, resolve } from 'node:path';
// O Playwright e o sharp vêm do checkout do Book (o Barber não os instala); VINNX_BOOK troca a pasta.
const require = createRequire(join(process.env.VINNX_BOOK || resolve(import.meta.dirname, '../../../vinnxbook'), 'package.json'));
const { chromium } = require('playwright');
const sharp = require('sharp');
const [documento, ...pedidos] = process.argv.slice(2);
const navegador = await chromium.launch();
for (const pedido of pedidos) {
  // rota=arquivo@LxA~Texto: clica no botão (ou aba) com esse texto antes da captura; ~Texto|n clica no n-ésimo.
  const corte = pedido.search(/=[^=]*\.webp/);
  const rota = pedido.slice(0, corte), resto = pedido.slice(corte + 1);
  const [base, ...cliques] = resto.split('~');
  const [arquivo, medida = '1440x900'] = base.split('@');
  const [largura, altura] = medida.split('x').map(Number);
  // Janela estreita (menos de 600 px) é tela de celular: toque, densidade 2 e a captura só do que cabe na tela.
  const celular = largura < 600;
  const pagina = await navegador.newPage({ viewport: { width: largura, height: altura }, deviceScaleFactor: celular ? 2 : 1.25,
    isMobile: celular, hasTouch: celular, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });
  const erros = [];
  await pagina.route(url => !/^(file|data|blob):/.test(url.href), r => { erros.push('rede bloqueada: ' + r.request().url().slice(0, 120)); return r.abort(); });
  pagina.on('console', m => { if (m.type() === 'error') erros.push(m.text().slice(0, 300)); });
  pagina.on('pageerror', e => erros.push('pageerror: ' + String(e.message).slice(0, 300)));
  pagina.on('requestfailed', r => { if (!/^(data|blob):/.test(r.url())) erros.push('falhou: ' + r.url().slice(0, 160)); });
  await pagina.goto(pathToFileURL(resolve(documento)).href + '#' + rota);
  // ESPERA (ms) alonga a espera inicial: o app do cliente tem tela de abertura.
  await pagina.waitForTimeout(Number(process.env.ESPERA || 2500));
  for (const clique of cliques) {
    // ~rolar:N desce N px no elemento que rola (a página ou o painel de dentro), em vez de clicar.
    if (clique.startsWith('rolar:')) {
      await pagina.evaluate(px => {
        const rolaveis = [document.scrollingElement, ...document.querySelectorAll('*')].filter(el => el && el.scrollHeight - el.clientHeight > 40
          && (el === document.scrollingElement || /(auto|scroll)/.test(getComputedStyle(el).overflowY)));
        const maior = rolaveis.sort((a, b) => b.clientHeight - a.clientHeight)[0];
        if (maior) maior.scrollBy({ top: px, behavior: 'instant' });
      }, Number(clique.slice(6)));
      await pagina.waitForTimeout(800);
      continue;
    }
    // ~digitar:texto escreve no primeiro campo de texto visível (sem enviar nada).
    if (clique.startsWith('digitar:')) {
      await pagina.locator('input:visible, textarea:visible').first().fill(clique.slice(8));
      await pagina.waitForTimeout(Number(process.env.ESPERA_CLIQUE || 1200));
      continue;
    }
    const [texto, n = '1'] = clique.split('|');
    // Sem botão nem aba com esse nome, clica no n-ésimo elemento visível com o texto.
    let alvoDoClique = pagina.getByRole('button', { name: texto, exact: false }).or(pagina.getByRole('tab', { name: texto, exact: false }));
    if (!(await alvoDoClique.count())) alvoDoClique = pagina.getByText(texto, { exact: false });
    await alvoDoClique.nth(Number(n) - 1).click();
    await pagina.waitForTimeout(Number(process.env.ESPERA_CLIQUE || 1200));
  }
  // Com um modal aberto, a captura é só do modal; sem ele, a página inteira.
  const modal = cliques.length && !celular ? await pagina.$('.admin-modal-panel, [role=dialog]') : null;
  const alvo = celular ? null : modal || await pagina.$('[data-tela-alvo]');
  const png = await (alvo || pagina).screenshot({ animations: 'disabled' });
  await sharp(png).webp({ quality: 88 }).toFile(resolve(arquivo));
  console.log(rota, '->', arquivo, erros.length ? '\n  ERROS: ' + erros.join('\n  ') : 'ok');
  await pagina.close();
}
await navegador.close();
