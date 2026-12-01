// Uso: node tools/admin-barber/compilar.mjs <checkout-do-Barber-com-dependencias>
// A compilação lê os componentes do produto. A saída é um único HTML utilizável em iframe de origem opaca.
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

if (!process.argv[2]) throw Error('Informe o caminho do checkout do VINNX Barber.');
const produto = resolve(process.argv[2]);
const pasta = dirname(fileURLToPath(import.meta.url));
const destino = resolve(pasta, '../../public/produtos/admin-barber');
const dependencias = createRequire(join(produto, 'package.json'));
for (const chave of Object.keys(process.env)) {
    if (/^(VITE_|SUPABASE|VERCEL)/i.test(chave)) delete process.env[chave];
}
const { build } = await import(pathToFileURL(join(produto, 'node_modules/vite/dist/node/index.js')));
const normalizar = caminho => caminho.replaceAll('\\', '/');
const raiz = normalizar(produto);
const nomeVirtual = nome => raiz + '/__demo_barber_' + nome;
const modulos = new Set(['app.jsx', 'ambiente.js', 'dados.jsx', 'exemplos.js', 'local.js']);
const contextos = new Set(['AppDataContext', 'UnitContext', 'useFilteredData']);
const operacoes = new Set([
    'dataService','supabase','supabaseClient','auth','storage','tenantClaim','usePermissions',
    'useStoreCustomization','useAgendaPublicInfoSettings','useActiveRegion',
    'commissionAdminApiClient','servicePricingClient','authenticatedApiClient','agendaOperationalClient'
]);
const tema = dependencias('./tailwind.config.cjs');
const ehModuloDaDemo = id => id?.startsWith(nomeVirtual(''));
const plugin = {
    name: 'duas-telas-locais-do-barber',
    enforce: 'pre',
    resolveId(id, importador) {
        if (id === 'demo:sincronizar-tela') return nomeVirtual('sincronizar-tela.js');
        if (ehModuloDaDemo(id)) return id.endsWith('local.js') ? {id, syntheticNamedExports:true} : id;
        if (ehModuloDaDemo(importador) && modulos.has(id.slice(2))) return nomeVirtual(id.slice(2));
        if (id.startsWith('barber/')) return this.resolve(join(produto, id.slice(7)), importador, {skipSelf:true});
        const modulo = basename(id).replace(/\.[cm]?[jt]sx?$/, '');
        if (contextos.has(modulo)) return nomeVirtual('dados.jsx');
        if (operacoes.has(modulo)) return {id:nomeVirtual('local.js'), syntheticNamedExports:true};
        if (id.startsWith('@supabase/')) throw Error('SDK de produção no grafo da demonstração: ' + id);
    },
    async load(id) {
        if (id === nomeVirtual('sincronizar-tela.js')) return readFile(join(pasta, '../admin-compartilhado/sincronizar-tela.js'), 'utf8');
        if (ehModuloDaDemo(id)) return readFile(join(pasta, id.slice(nomeVirtual('').length)), 'utf8');
    },
    transform(codigo, id) {
        if (!id.startsWith(raiz) || id.includes('/node_modules/') || !/\.[jt]sx?$/.test(id)) return;
        // A ilustração oficial de categoria precisa funcionar também no domínio espelho.
        return codigo.replace(/(["'])\/(icons\/[\w-]+\.svg)\1/g, (original, aspas, arquivo) => {
            const caminho = join(produto, 'public', arquivo);
            if (!existsSync(caminho)) return original;
            return aspas + 'data:image/svg+xml;base64,' + readFileSync(caminho).toString('base64') + aspas;
        });
    }
};
const resultado = await build({
    root:produto, configFile:false, envDir:false, publicDir:false, logLevel:'error',
    plugins:[plugin], resolve:{alias:{'@':produto}}, esbuild:{jsx:'automatic'},
    // Componentes usam as duas formas de referenciar Web Storage. O iframe aceita somente estado volátil.
    define: {
        'window.localStorage':'globalThis.memoriaLocalDaDemo', localStorage:'globalThis.memoriaLocalDaDemo',
        'window.sessionStorage':'globalThis.memoriaSessaoDaDemo', sessionStorage:'globalThis.memoriaSessaoDaDemo'
    },
    css:{postcss:{plugins:[
        dependencias('tailwindcss')({...tema, content:[
            raiz+'/pages/Services.tsx',raiz+'/pages/Agenda.tsx',raiz+'/components/**/*.{ts,tsx}'
        ]}), dependencias('autoprefixer')()
    ]}},
    build:{write:false, reportCompressedSize:false, cssCodeSplit:false, assetsInlineLimit:Infinity,
        rollupOptions:{input:nomeVirtual('app.jsx'),output:{format:'iife',inlineDynamicImports:true}}}
});
const js = resultado.output.find(item => item.type === 'chunk' && item.isEntry);
const css = resultado.output.find(item => item.type === 'asset' && item.fileName.endsWith('.css'));
if (!js || !css) throw Error('A compilação não gerou a interface completa.');
if (Object.keys(js.modules).some(id => /node_modules\/@supabase\/|\/lib\/(supabase|authenticatedApiClient|auth|dataService)\.[jt]sx?$/.test(normalizar(id)))) {
    throw Error('Dependência de autenticação ou transporte no pacote local.');
}
const script = js.code.replace(/<\/script/gi, '<\\/script');
const hash = createHash('sha256').update(script).digest('base64');
const estilos = String(css.source) + '\n' + await readFile(join(pasta,'painel.css'),'utf8');
const documento = `<!doctype html>
<html lang="pt-BR" class="dark"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Demonstração do painel VINNX Barber</title><style>${estilos}</style></head>
<body><div id="root"></div><div id="admin-overlay-root"></div><script>${script}</script></body></html>`;
await mkdir(destino,{recursive:true});
await writeFile(join(destino,'index.html'), documento);
console.log('Demonstração isolada do Barber compilada (' + Math.round(Buffer.byteLength(documento)/1024) + ' KiB).');
