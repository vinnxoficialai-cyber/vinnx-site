// 30/11/2026 (dono: "pode fazer o mesmo com o barber não esquece de corrigir os erros"): telas reais do Barber para a
// vitrine de funcionalidades, como tools/telas-book: as páginas do produto compiladas com dados fictícios da Barbearia Ipê,
// sem rede e sem sessão, no tema escuro do painel. Gera um documento único para a captura (capturar.mjs).
//   node tools/telas-barber/gerar.mjs <saida.html> [pasta do Barber] [--cliente]
// Com --cliente, o documento é o app do cliente da barbearia (pages/PublicSite.tsx, app-cliente.jsx) em vez do painel.
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const pasta = dirname(fileURLToPath(import.meta.url));
const site = resolve(pasta, '../..');
const argumentos = process.argv.slice(2).filter(a => !a.startsWith('--'));
const cliente = process.argv.includes('--cliente');
const saida = resolve(argumentos[0] || join(site, '../telas-barber.html'));
const produto = resolve(argumentos[1] || join(site, '../vinnxbarber-wip-canonical'));
const raiz = produto.replaceAll('\\', '/');
const virtual = join(produto, '__telas_barber__/fontes').replaceAll('\\', '/');
const modulo = nome => virtual + '/' + nome;
const fontes = new Set(['app.jsx', 'dados.js', 'isolamento.js', 'exemplos.js', 'tema.css', 'supabase-falso.js',
  'app-cliente.jsx', 'cliente.js', 'cliente-inicio.js', 'tema-cliente.css']);
// As fotos do feed do app do cliente (fotos/*.webp) entram no documento como data URI.
const fotos = !cliente ? {} : Object.fromEntries(readdirSync(join(pasta, 'fotos')).filter(n => /\.(webp|jpe?g|png)$/.test(n))
  .map(n => [n.replace(/\.[a-z]+$/, ''), 'data:image/' + (n.endsWith('.png') ? 'png' : n.endsWith('.webp') ? 'webp' : 'jpeg') + ';base64,' + readFileSync(join(pasta, 'fotos', n)).toString('base64')]));
const svgs = sub => readdirSync(join(produto, 'public/flags', sub)).filter(n => n.endsWith('.svg'))
  .map(n => [sub + n.slice(0, -4), 'data:image/svg+xml;base64,' + readFileSync(join(produto, 'public/flags', sub, n)).toString('base64')]);
const bandeiras = !cliente ? {} : Object.fromEntries([...svgs(''), ...svgs('1x1/')]);
// O site público só liga o laboratório de dados fictícios (Mock Lab) no servidor de desenvolvimento. No documento das
// telas, só nesse arquivo, o portão vira verdadeiro, e a pessoa fictícia do laboratório ganha o nome de um cliente da Ipê.
const trocasDoSitePublico = [[/import\.meta\.env\.DEV/g, 'true'], [/Cliente Mock QA/g, 'Daniel Rocha'], [/cliente\.mock@vinnx\.dev/g, 'daniel.rocha@exemplo.com'],
  [/\(37\) 9 9974-5723/g, '(11) 9 8765-4321'], [/Barbearia Mock QA/g, 'Barbearia Ipê']];
const hooks = new Set(['AppDataContext', 'UnitContext', 'useFilteredData', 'usePermissions', 'useStoreCustomization',
  'useAgendaPublicInfoSettings', 'useAttendanceFormsModuleEnabled', 'useAppData', 'RolePreviewContext']);
const transporte = new Set(['supabase', 'client-boundary', 'tenantClaim']);
// Só as dependências de leitura e escrita do produto viram adaptadores fictícios; a apresentação é a do Book.
const operacoes = new Set(['dataService', 'storage', 'commissionAdminApiClient', 'fiscalService', 'authenticatedApiClient',
  'pushAdminClient', 'barberDashboardSummaryClient', 'weatherService']);
const identificador = p => basename(p).replace(/\.[jt]sx?$/, '');
const rede = '\0book:operacoes';
const plugin = {
  name: 'telas-barber-somente-leitura', enforce: 'pre',
  resolveId(id, from) {
    if (id.startsWith(virtual + '/')) return id;
    if (id === '@supabase/supabase-js') return modulo('supabase-falso.js');
    if (from?.startsWith(virtual + '/') && id.startsWith('./')) {
      const nome = id.slice(2), arquivo = fontes.has(nome) ? nome : nome + '.js';
      if (fontes.has(arquivo)) return modulo(arquivo);
    }
    const nome = identificador(id);
    if (hooks.has(nome)) return modulo('dados.js');
    if (transporte.has(nome)) return modulo('isolamento.js');
    if (operacoes.has(nome)) return rede;
  },
  // As imagens que o produto serve da raiz (`/pix.svg`) não existem num arquivo aberto do disco: viram data URI no build.
  transform(codigo, id) {
    if (cliente && id === raiz + '/pages/PublicSite.tsx') codigo = trocasDoSitePublico.reduce((c, [de, para]) => c.replace(de, para), codigo);
    // A bandeira do país monta o caminho na hora (`/flags/${code}.svg`): no app do cliente, vem das bandeiras embutidas.
    if (cliente && id === raiz + '/components/public/CountryFlag.tsx') {
      return { code: codigo.replace('round ? `/flags/1x1/${code}.svg` : `/flags/${code}.svg`', "(__BANDEIRAS__[(round ? '1x1/' : '') + code] || '')"), map: null };
    }
    if (!id.startsWith(raiz + '/') || id.includes('/node_modules/') || !/\.[jt]sx?$/.test(id)) return;
    let mudou = false;
    const novo = codigo.replace(/(["'`])(\/[A-Za-z0-9_\-./]+\.(svg|png|webp|jpe?g))\1/g, (trecho, aspas, caminho, tipo) => {
      const arquivo = join(produto, 'public', caminho);
      if (!existsSync(arquivo) || statSync(arquivo).size > 200_000) return trecho;
      mudou = true;
      const mime = tipo === 'svg' ? 'image/svg+xml' : tipo === 'jpg' || tipo === 'jpeg' ? 'image/jpeg' : 'image/' + tipo;
      return aspas + 'data:' + mime + ';base64,' + readFileSync(arquivo).toString('base64') + aspas;
    });
    if (mudou || (cliente && id === raiz + '/pages/PublicSite.tsx')) return { code: novo, map: null };
  },
  async load(id) {
    if (id.startsWith(virtual + '/')) return readFile(join(pasta, basename(id)), 'utf8');
    if (id === rede) return { code: "export {operacoes as adaptadores} from '" + modulo('isolamento.js') + "'", syntheticNamedExports: 'adaptadores' };
  },
};
const dependencias = createRequire(join(produto, 'package.json'));
const { build } = await import(pathToFileURL(join(produto, 'node_modules/vite/dist/node/index.js')));
const resultado = await build({
  root: produto, configFile: false, envDir: false, publicDir: false, plugins: [plugin],
  define: { 'import.meta.env.VITE_PRODUCT_ID': JSON.stringify('barber'), __FOTOS__: JSON.stringify(fotos), __BANDEIRAS__: JSON.stringify(bandeiras) }, logLevel: 'warn',
  resolve: { alias: { '@': produto } }, esbuild: { jsx: 'automatic' },
  css: { postcss: { plugins: [dependencias('tailwindcss')({ ...dependencias('./tailwind.config.cjs'), content: [raiz + '/pages/**/*.tsx', raiz + '/components/**/*.{ts,tsx}'] }), dependencias('autoprefixer')()] } }, build: { write: false, assetsInlineLimit: 10_000_000, minify: false, cssCodeSplit: false, reportCompressedSize: false,
    rollupOptions: { input: modulo(cliente ? 'app-cliente.jsx' : 'app.jsx'), output: { inlineDynamicImports: true, format: 'iife', name: 'TelasBarber' } } },
});
const itens = (Array.isArray(resultado) ? resultado[0] : resultado).output;
const js = itens.find(a => a.type === 'chunk' && a.isEntry);
const css = itens.find(a => a.fileName.endsWith('.css'));
if (!js || !css) throw Error('O build não gerou as telas.');
const proibidos = Object.keys(js.modules).filter(id => /node_modules\/(?:@supabase\/|@auth\/)|(?:^|\/)lib\/supabase\.[jt]sx?$/.test(id));
if (proibidos.length) throw Error('Dependência operacional incluída no build: ' + proibidos.join(', '));
const html = '<!doctype html><html lang="pt-BR"' + (cliente ? '' : ' class="dark"') + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1' + (cliente ? ',viewport-fit=cover' : '') + '"><title>Telas do Barber</title><style>'
  + String(css.source).replace(/<\/style/gi, '<\/style') + '</style></head><body><div id="root"></div><div id="admin-overlay-root"></div><script>'
  + js.code.replace(/<\/script/gi, '<\/script') + '</script></body></html>';
await writeFile(saida, html);
console.log('Telas do Barber geradas:', saida, Buffer.byteLength(html), 'bytes.');
