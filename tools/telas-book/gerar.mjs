// 30/11/2026 (dono: "todas essas estão erradas ... e também no filtro notas fiscais"): telas reais do Book para a vitrine de
// funcionalidades do site, com o mesmo mecanismo de tools/admin-book: as páginas do produto compiladas com dados
// fictícios da Clínica Ipê, sem rede e sem sessão. Gera um documento único para a captura (capturar.mjs).
//   node tools/telas-book/gerar.mjs <saida.html> [pasta do Book] [--cliente]
// Com --cliente, gera o app do cliente da clínica (cliente.jsx) no lugar das telas do painel (app.jsx).
import { readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const pasta = dirname(fileURLToPath(import.meta.url));
const site = resolve(pasta, '../..');
const argumentos = process.argv.slice(2).filter(a => a !== '--cliente');
const cliente = process.argv.includes('--cliente');
const saida = resolve(argumentos[0] || join(site, '../telas-book.html'));
const produto = resolve(argumentos[1] || join(site, '../vinnxbook'));
const virtual = join(produto, '__telas_book__/fontes').replaceAll('\\', '/');
const modulo = nome => virtual + '/' + nome;
const fontes = new Set(['app.jsx', 'dados.js', 'isolamento.js', 'visual.css', 'paleta.js', 'cliente.jsx', 'cliente-preparo.js', 'cliente.css']);
const hooks = new Set(['AppDataContext', 'UnitContext', 'useFilteredData', 'usePermissions', 'useStoreCustomization',
  'useAgendaPublicInfoSettings', 'useAttendanceFormsModuleEnabled', 'useAppData']);
const transporte = new Set(['supabase', 'client-boundary', 'tenantClaim']);
// Só as dependências de leitura e escrita do produto viram adaptadores fictícios; a apresentação é a do Book.
const operacoes = new Set(['dataService', 'storage', 'commissionAdminApiClient', 'fiscalService', 'authenticatedApiClient',
  'weatherService', 'pushAdminClient']);
const identificador = p => basename(p).replace(/\.[jt]sx?$/, '');
const rede = '\0book:operacoes';
const plugin = {
  name: 'telas-book-somente-leitura', enforce: 'pre',
  resolveId(id, from) {
    if (id === './adminTheme' && from?.replaceAll('\\', '/').endsWith('/lib/adminClinicalTheme.ts')) return modulo('paleta.js');
    if (id.startsWith(virtual + '/')) return id;
    if (from?.startsWith(virtual + '/') && id.startsWith('./')) {
      const nome = id.slice(2), arquivo = fontes.has(nome) ? nome : nome + '.js';
      if (fontes.has(arquivo)) return modulo(arquivo);
    }
    // O cliente do Supabase importado direto (auth, site do cliente) também vira o adaptador sem rede.
    if (id === '@supabase/supabase-js') return modulo('isolamento.js');
    const nome = identificador(id);
    if (hooks.has(nome)) return modulo('dados.js');
    if (transporte.has(nome)) return modulo('isolamento.js');
    if (operacoes.has(nome)) return rede;
  },
  async load(id) {
    if (id.startsWith(virtual + '/')) return readFile(join(pasta, basename(id)), 'utf8');
    if (id === rede) return { code: "export {operacoes as adaptadores} from '" + modulo('isolamento.js') + "'", syntheticNamedExports: 'adaptadores' };
  },
};
// As fotos do app do cliente saem da foto da sala da clínica que o site já publica (public/produtos/ambiente-clinica-book.webp):
// o fundo da tela inicial e quatro recortes para o feed. Entram no documento como data URI.
async function imagensDoCliente() {
  const sharp = createRequire(join(produto, 'package.json'))('sharp');
  const sala = join(site, 'public/produtos/ambiente-clinica-book.webp');
  const uri = buffer => 'data:image/jpeg;base64,' + buffer.toString('base64');
  const recorte = ([left, top, width, height]) => sharp(sala).extract({ left, top, width, height }).resize(720, 900).jpeg({ quality: 82 }).toBuffer().then(uri);
  return {
    fundo: await sharp(sala).extract({ left: 520, top: 0, width: 720, height: 720 }).resize(900, 900).jpeg({ quality: 80 }).toBuffer().then(uri),
    fotos: await Promise.all([[700, 120, 360, 450], [1100, 270, 340, 425], [560, 0, 576, 720], [840, 0, 400, 500]].map(recorte)),
  };
}
const { build } = await import(pathToFileURL(join(produto, 'node_modules/vite/dist/node/index.js')));
const resultado = await build({
  root: produto, configFile: false, envDir: false, publicDir: false, plugins: [plugin],
  // O app do cliente liga o modo de laboratório do próprio PublicSite (import.meta.env.DEV), que simula a conta e o histórico.
  define: { 'import.meta.env.VITE_PRODUCT_ID': JSON.stringify('book'), ...(cliente ? { 'import.meta.env.DEV': 'true', __TELAS_IMAGENS__: JSON.stringify(await imagensDoCliente()) } : {}) }, logLevel: 'warn',
  resolve: { alias: { '@': produto } }, esbuild: { jsx: 'automatic' },
  css: { postcss: { plugins: [] } }, build: { write: false, assetsInlineLimit: 10_000_000, minify: false, cssCodeSplit: false, reportCompressedSize: false,
    rollupOptions: { input: modulo(cliente ? 'cliente.jsx' : 'app.jsx'), output: { inlineDynamicImports: true, format: 'iife', name: 'TelasBook' } } },
});
const itens = (Array.isArray(resultado) ? resultado[0] : resultado).output;
const js = itens.find(a => a.type === 'chunk' && a.isEntry);
const css = itens.find(a => a.fileName.endsWith('.css'));
if (!js || !css) throw Error('O build não gerou as telas.');
const proibidos = Object.keys(js.modules).filter(id => /node_modules\/(?:@supabase\/|@auth\/)|(?:^|\/)lib\/supabase\.[jt]sx?$/.test(id));
if (proibidos.length) throw Error('Dependência operacional incluída no build: ' + proibidos.join(', '));
// Os arquivos que o produto serve na raiz (/pix.svg, /whatsapp.svg...) entram no documento: aberto como arquivo, ele não tem raiz.
const publico = new Map();
async function embutir(codigo) {
  const nomes = new Set([...codigo.matchAll(/(["'(])\/((?:brand\/)?[a-z0-9-]+\.(?:svg|png))(?=["')])/g)].map(m => m[2]));
  for (const nome of nomes) if (!publico.has(nome)) {
    const bytes = await readFile(join(produto, 'public', nome)).catch(() => null);
    publico.set(nome, bytes && 'data:image/' + (nome.endsWith('.svg') ? 'svg+xml' : 'png') + ';base64,' + bytes.toString('base64'));
  }
  return codigo.replace(/(["'(])\/((?:brand\/)?[a-z0-9-]+\.(?:svg|png))(?=["')])/g, (todo, aspa, nome) => publico.get(nome) ? aspa + publico.get(nome) : todo);
}
js.code = await embutir(js.code);
const html = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Telas do Book</title><style>'
  + String(css.source).replace(/<\/style/gi, '<\/style') + '</style></head><body><div id="root"></div><div id="admin-overlay-root"></div><script>'
  + js.code.replace(/<\/script/gi, '<\/script') + '</script></body></html>';
await writeFile(saida, html);
console.log('Telas do Book geradas:', saida, Buffer.byteLength(html), 'bytes.');
