// Levantamento dos textos das páginas (27/11/2026, o site em outros idiomas): busca cada página no servidor do Vite
// (com os partials já montados) e devolve o texto visível e os atributos traduzidos (placeholder, title, aria-label,
// alt, as metas de descrição) -- o mesmo que src/i18n/pagina.js troca na tela, incluindo o de dentro dos <template>.
//
//   node tools/textos-das-paginas.mjs http://localhost:4393 > saida.json   → [{ texto, pagina }]
const BASE = process.argv[2] || 'http://localhost:4393';
const PAGINAS = ['/', '/barber.html', '/book.html', '/teste-barber.html', '/teste-book.html', '/vinnx-automacao.html',
    '/privacidade.html', '/termos.html', '/exclusao-de-dados.html', '/404.html'];
const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', mdash: '—', ndash: '–',
    hellip: '…', copy: '©', reg: '®', trade: '™', rarr: '→', larr: '←', laquo: '«', raquo: '»', bull: '•', times: '×' };
const decodificar = (texto) => texto.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (inteiro, nome) => {
    if (nome[0] === '#') return String.fromCodePoint(nome[1].toLowerCase() === 'x' ? parseInt(nome.slice(2), 16) : Number(nome.slice(1)));
    return ENTIDADES[nome.toLowerCase()] ?? inteiro;
});
const normalizar = (texto) => texto.replace(/\s+/g, ' ').trim();
const temTexto = (texto) => /\p{L}/u.test(texto);
const ATRIBUTO = /\b(placeholder|title|aria-label|alt|content)="([^"]*)"/gi;

function textos(html) {
    const achados = [];
    const limpo = html
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<(script|style|noscript|textarea|code|pre)\b[\s\S]*?<\/\1>/gi, '');
    // Trechos dentro de translate="no" ficam de fora (só o caso simples: o elemento e o seu fechamento).
    const semNao = limpo.replace(/<([a-z0-9-]+)\b[^>]*\btranslate="no"[^>]*>[\s\S]*?<\/\1>/gi, '');
    for (const tag of semNao.match(/<[a-z][^>]*>/gi) || []) {
        const ehMeta = /^<meta\b/i.test(tag);
        if (ehMeta && !/(name|property)="(description|og:title|og:description|twitter:title|twitter:description)"/i.test(tag)) continue;
        for (const [, nome, valor] of tag.matchAll(ATRIBUTO)) {
            if (nome.toLowerCase() === 'content' && !ehMeta) continue;
            achados.push(decodificar(valor));
        }
    }
    for (const parte of semNao.split(/<[^>]*>/)) achados.push(decodificar(parte));
    return achados.map(normalizar).filter((texto) => texto && temTexto(texto));
}

const vistos = new Map();
for (const pagina of PAGINAS) {
    const resposta = await fetch(BASE + pagina);
    if (!resposta.ok) throw new Error(pagina + ': ' + resposta.status);
    for (const texto of textos(await resposta.text())) if (!vistos.has(texto)) vistos.set(texto, pagina);
}
process.stdout.write(JSON.stringify([...vistos].map(([texto, pagina]) => ({ texto, pagina })), null, 1));
