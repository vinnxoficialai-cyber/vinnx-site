// Junta as traduções (arquivos trad-<grupo>-<idioma>.json: { "texto em português": "tradução" }) nos catálogos do site,
// src/i18n/catalogos/<idioma>.js (27/11/2026, o site em outros idiomas). O texto com {1}, {2}... vai para `padroes`;
// o resto para `textos`. Junta com o que o catálogo já tem (a tradução nova vale) e recusa a tradução vazia e a que
// perde ou inventa uma marca {n}.
//
//   node tools/montar-catalogos.mjs <pasta com os trad-*.json>
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PASTA = process.argv[2];
if (!PASTA) throw new Error('uso: node tools/montar-catalogos.mjs <pasta>');
const CATALOGOS = fileURLToPath(new URL('../src/i18n/catalogos/', import.meta.url));
const marcas = (texto) => (texto.match(/\{\d+\}/g) || []).sort().join(',');
const normalizar = (texto) => texto.replace(/\s+/g, ' ').trim();

for (const idioma of ['en-US', 'es-419', 'pt-PT']) {
    const atual = (await import(pathToFileURL(join(CATALOGOS, idioma + '.js')).href + '?t=' + Date.now())).default;
    const textos = new Map(Object.entries(atual.textos || {}));
    const padroes = new Map(atual.padroes || []);
    const recusados = [];
    for (const arquivo of readdirSync(PASTA).filter((nome) => nome.startsWith('trad-') && nome.endsWith('-' + idioma + '.json'))) {
        const novos = JSON.parse(readFileSync(join(PASTA, arquivo), 'utf8'));
        for (const [de, para] of Object.entries(novos)) {
            const chave = normalizar(de);
            if (typeof para !== 'string' || !para.trim() || marcas(chave) !== marcas(para)) { recusados.push(arquivo + ': ' + chave); continue; }
            if (/\{\d+\}/.test(chave)) padroes.set(chave, para.trim());
            else textos.set(chave, para.trim());
        }
    }
    const ordem = (a, b) => a[0].localeCompare(b[0], 'pt-BR');
    const linhas = [
        `// Catálogo ${idioma} do site: o texto em português (como está na página) e a tradução. Ver ../traducao.js.`,
        '// Montado por tools/montar-catalogos.mjs; uma correção pontual pode ser feita aqui mesmo.',
        'export default {',
        '    textos: {',
        ...[...textos].sort(ordem).map(([de, para]) => `        ${JSON.stringify(de)}: ${JSON.stringify(para)},`),
        '    },',
        '    padroes: [',
        ...[...padroes].sort(ordem).map(([de, para]) => `        [${JSON.stringify(de)}, ${JSON.stringify(para)}],`),
        '    ],',
        '    blocos: {',
        ...Object.entries(atual.blocos || {}).sort(ordem).map(([de, para]) => `        ${JSON.stringify(de)}: ${JSON.stringify(para)},`),
        '    },',
        '};',
        '',
    ];
    writeFileSync(join(CATALOGOS, idioma + '.js'), linhas.join('\n'));
    console.log(idioma, 'textos', textos.size, 'padroes', padroes.size, 'recusados', recusados.length);
    for (const linha of recusados.slice(0, 20)) console.log('  recusado:', linha);
}
