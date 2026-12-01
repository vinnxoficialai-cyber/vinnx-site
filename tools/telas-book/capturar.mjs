// Abre cada tela do documento gerado e salva a captura em webp (public/produtos). Mostra os erros do console.
//   node tools/telas-book/capturar.mjs <telas.html> <rota>=<arquivo.webp>[@larguraxaltura[!]][~Texto[|n]] ...
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
// O Playwright e o sharp vêm do checkout do Book (o mesmo do gerador); VINNX_BOOK troca a pasta.
const produto = process.env.VINNX_BOOK || resolve(import.meta.dirname, '../../../vinnxbook');
const require = createRequire(join(produto, 'package.json'));
const { chromium } = require('playwright');
const sharp = require('sharp');
const [documento, ...pedidos] = process.argv.slice(2);
// Um servidor local (127.0.0.1) entrega o documento na raiz e os arquivos públicos do Book (/flags, /pix.svg...), como no
// produto. Nada sai da máquina: as rotas /api respondem pelos adaptadores dentro do documento.
const tipos = { '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.json': 'application/json' };
const servidor = createServer(async (pedido, resposta) => {
  const caminho = decodeURIComponent(new URL(pedido.url, 'http://127.0.0.1').pathname);
  const arquivo = caminho === '/' ? resolve(documento) : join(produto, 'public', normalize(caminho).replace(/^[\\/]+/, ''));
  const corpo = arquivo.startsWith(join(produto, 'public')) || caminho === '/' ? await readFile(arquivo).catch(() => null) : null;
  if (!corpo) { resposta.writeHead(404).end(); return; }
  resposta.writeHead(200, { 'content-type': caminho === '/' ? 'text/html; charset=utf-8' : tipos[extname(arquivo)] || 'application/octet-stream' }).end(corpo);
});
await new Promise(ok => servidor.listen(0, '127.0.0.1', ok));
const origem = 'http://127.0.0.1:' + servidor.address().port + '/';
const navegador = await chromium.launch();
for (const pedido of pedidos) {
  // rota=arquivo@LxA~Texto: clica no botão (ou aba) com esse texto antes da captura; ~Texto|n clica no n-ésimo.
  // A rota pode levar uma consulta (?a=1#/site); o arquivo é o que termina em .webp depois do último '='.
  const [, rota, resto] = /^(.*)=([^=]*\.webp.*)$/.exec(pedido) || [];
  const [base, ...cliques] = resto.split('~');
  const [arquivo, medidaPedida = '1440x900'] = base.split('@');
  // @LxA! fotografa só a tela visível (sem a página inteira que rola abaixo dela).
  const soTela = medidaPedida.endsWith('!');
  const [largura, altura] = medidaPedida.replace('!', '').split('x').map(Number);
  // Abaixo de 768 px a tela é de celular: toque e densidade 2, como num aparelho.
  const celular = largura < 768;
  const pagina = await navegador.newPage({ viewport: { width: largura, height: altura }, deviceScaleFactor: celular ? 2 : 1.25, isMobile: celular, hasTouch: celular });
  const erros = [];
  pagina.on('console', m => { if (m.type() === 'error') erros.push(m.text().slice(0, 300)); });
  pagina.on('pageerror', e => erros.push('pageerror: ' + String(e.message).slice(0, 300)));
  await pagina.goto(origem + (rota.startsWith('?') ? rota : '#' + rota));
  await pagina.waitForTimeout(2500);
  for (const clique of cliques) {
    // ~#N rola N pixels a área sob o centro da tela (a página ou o painel que rola por dentro).
    if (/^#\d+$/.test(clique)) {
      await pagina.mouse.move(largura / 2, altura / 2);
      await pagina.mouse.wheel(0, Number(clique.slice(1)));
      await pagina.waitForTimeout(900);
      continue;
    }
    // ~=texto escreve no primeiro campo de texto longo visível (o comentário de uma avaliação, por exemplo).
    if (clique.startsWith('=')) {
      await pagina.locator('textarea:visible').first().fill(clique.slice(1));
      await pagina.waitForTimeout(400);
      continue;
    }
    const [texto, n = '1'] = clique.split('|');
    // Botão ou aba com o texto; sem nenhum, o elemento visível que mostra o texto (cartões clicáveis do app do cliente).
    const botoes = pagina.getByRole('button', { name: texto, exact: false }).or(pagina.getByRole('tab', { name: texto, exact: false }));
    const alvoDoClique = await botoes.count() ? botoes.nth(Number(n) - 1) : pagina.getByText(texto, { exact: false }).locator('visible=true').nth(Number(n) - 1);
    await alvoDoClique.click();
    await pagina.waitForTimeout(1200);
  }
  // Com um modal aberto, a captura é só do modal; sem ele, a página inteira.
  // Com @LxA! a foto é da tela visível, com o modal por cima, como no aparelho.
  const modal = !soTela && cliques.some(c => !c.startsWith('#') && !c.startsWith('=')) ? await pagina.$('.admin-modal-panel, [role=dialog]') : null;
  const alvo = modal || (soTela ? null : await pagina.$('[data-tela-alvo]'));
  const png = await (alvo || pagina).screenshot({ animations: 'disabled' });
  await sharp(png).webp({ quality: 88 }).toFile(resolve(arquivo));
  console.log(rota, '->', arquivo, erros.length ? '\n  ERROS: ' + erros.join('\n  ') : 'ok');
  await pagina.close();
}
await navegador.close();
servidor.close();
