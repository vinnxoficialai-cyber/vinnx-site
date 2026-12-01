// Levantamento dos textos que o JavaScript do site escreve na tela (27/11/2026, o site em outros idiomas).
// Lê os literais de texto de src/ (componentes, dados, animações e os partials em JS) e devolve os que parecem texto
// para pessoas: com letra e espaço, acento ou maiúscula no começo. Literal montado com ${...} vira padrão ({1}, {2}).
// HTML dentro do literal é quebrado nos trechos de texto entre as tags (e nos atributos visíveis).
//
//   node tools/textos-do-js.mjs > saida.json     → [{ texto, arquivo }]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const PASTAS = ['src/components', 'src/data', 'src/animations', 'src/partials', 'src'];

function arquivos(pasta) {
    const caminho = join(RAIZ, pasta);
    return readdirSync(caminho).filter((nome) => /\.(m?js)$/.test(nome) && statSync(join(caminho, nome)).isFile())
        .map((nome) => join(caminho, nome));
}

// Literais: '...', "..." e `...` (com ${...} de um nível de chaves aninhadas).
const LITERAL = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\$]|\\.|\$(?!\{)|\$\{(?:[^{}]|\{[^{}]*\})*\})*)`/g;
const ATRIBUTOS = /\b(?:aria-label|title|placeholder|alt)="([^"]*)"/g;

function pareceTexto(texto) {
    const t = texto.replace(/\s+/g, ' ').trim();
    if (!t || !/\p{L}{2}/u.test(t)) return false;
    if (/^(?:https?:|mailto:|tel:|\/|\.\/|#|\[|\.[a-z])/.test(t)) return false;
    if (/^[a-z0-9-]+(?:\s[a-z0-9-]+)*$/.test(t) && !/\s/.test(t)) return false; // classe, chave, id
    if (/[{};]\s*$|^\s*[a-z-]+\s*:/.test(t) && !/[À-ú]/.test(t)) return false; // CSS
    if (/^[a-z][a-z0-9]*(?:[A-Z][a-z0-9]*)+$/.test(t)) return false; // camelCase
    if (/^(?:[a-z-]+\s)*[a-z-]+$/.test(t) && !/[À-ú]/.test(t) && !/\s/.test(t)) return false;
    return /\s/.test(t) || /[À-ú]/.test(t) || /^\p{Lu}/u.test(t);
}

function trechos(literal) {
    let marca = 0;
    const comMarcas = literal.replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, () => '{' + (++marca) + '}');
    const saida = [];
    for (const [, valor] of comMarcas.matchAll(ATRIBUTOS)) saida.push(valor);
    for (const parte of comMarcas.split(/<[^>]*>/)) saida.push(parte);
    return saida.map((t) => t.replace(/\\n/g, ' ').replace(/\\(.)/g, '$1').replace(/\s+/g, ' ').trim())
        .filter((t) => pareceTexto(t) && !/^\{\d+\}$/.test(t))
        // marcas renumeradas por trecho: {3} sozinho num trecho vira {1}
        .map((t) => { let n = 0; const mapa = new Map(); return t.replace(/\{(\d+)\}/g, (_, k) => '{' + (mapa.get(k) ?? (mapa.set(k, ++n), n)) + '}'); });
}

const vistos = new Map();
for (const pasta of PASTAS) {
    for (const arquivo of arquivos(pasta)) {
        if (/[\\/]i18n[\\/]/.test(arquivo)) continue;
        const fonte = readFileSync(arquivo, 'utf8')
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/^\s*\/\/.*$/gm, '')
            .replace(/([^:'"`\\])\/\/[^\n'"`]*$/gm, '$1');
        for (const achado of fonte.matchAll(LITERAL)) {
            const literal = achado[1] ?? achado[2] ?? achado[3] ?? '';
            for (const texto of trechos(literal)) {
                if (!vistos.has(texto)) vistos.set(texto, relative(RAIZ, arquivo).replace(/\\/g, '/'));
            }
        }
    }
}
process.stdout.write(JSON.stringify([...vistos].map(([texto, arquivo]) => ({ texto, arquivo })), null, 1));
