// A tradução da página pelo TEXTO em português (27/11/2026). O HTML e os componentes continuam escritos em português
// (o idioma-fonte); cada catálogo diz, para cada texto da página, como ele fica naquele idioma. Assim nenhuma página
// precisa ser reescrita com chaves, e o texto que o JavaScript desenha depois também é traduzido (pelo observador).
//
// O catálogo tem duas partes:
//   textos:  { 'texto em português': 'tradução' }  -- o texto é comparado sem os espaços das pontas e com os espaços
//            internos juntados (a quebra de linha do HTML não conta);
//   padroes: [['Comece seu teste grátis do {1}', 'Start your free {1} trial']] -- para o texto montado com valores
//            ({1}, {2}...: o valor vai como está, ou traduzido se o próprio valor estiver em `textos`);
//   blocos:  { 'Política de Privacidade': 'Privacy | Policy' } -- o elemento marcado com data-i18n-bloco (um título
//            com uma palavra destacada) é traduzido INTEIRO, e a tradução é repartida pelos pedaços dele na ordem,
//            separados por |. Assim a ordem das palavras segue o idioma e o destaque continua no seu pedaço.
//
// O que NÃO se traduz: script, style, código, campos de texto e o que estiver marcado com translate="no" (os dados
// do cliente: o nome dos serviços, da unidade, da equipe). A tela mostra exatamente o que vai para o produto.

export const normalizar = (texto) => String(texto ?? '').replace(/\s+/g, ' ').trim();

const MARCA = /^\{\d+\}$/;
const escapar = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** O tradutor de um catálogo: texto em português → tradução, ou null quando o catálogo não tem o texto. */
export function criarTradutor(catalogo) {
    const textos = new Map();
    for (const [de, para] of Object.entries(catalogo?.textos || {})) {
        if (typeof para === 'string' && para.trim()) textos.set(normalizar(de), para);
    }
    const padroes = (catalogo?.padroes || []).map(([de, para]) => {
        const partes = normalizar(de).split(/(\{\d+\})/).filter(Boolean);
        const marcas = partes.filter((parte) => MARCA.test(parte));
        const fonte = partes.map((parte) => (MARCA.test(parte) ? '(.+?)' : escapar(parte))).join('');
        const fixo = partes.filter((parte) => !MARCA.test(parte)).join('').length;
        return { expressao: new RegExp('^' + fonte + '$', 's'), marcas, para, fixo };
    })
        // Quando dois padrões servem, vale o mais específico (o de mais texto fixo): "a partir das {2} do dia seguinte."
        // antes de "a partir das {2}.", que também casaria com o {2} engolindo o resto.
        .sort((a, b) => b.fixo - a.fixo);
    const blocos = new Map(Object.entries(catalogo?.blocos || {}).map(([de, para]) => [normalizar(de), String(para).split('|').map((parte) => parte.trim())]));
    function traduzir(texto) {
        const chave = normalizar(texto);
        if (!chave) return null;
        const direto = textos.get(chave);
        if (direto !== undefined) return direto;
        for (const { expressao, marcas, para } of padroes) {
            const achado = expressao.exec(chave);
            if (!achado) continue;
            let saida = para;
            marcas.forEach((marca, indice) => {
                const valor = achado[indice + 1];
                saida = saida.split(marca).join(textos.get(normalizar(valor)) ?? valor);
            });
            return saida;
        }
        return null;
    }
    /** Os pedaços traduzidos de um bloco (na ordem dos pedaços), ou null. */
    traduzir.bloco = (texto) => blocos.get(normalizar(texto)) ?? null;
    return traduzir;
}

/** Troca o miolo do texto e mantém os espaços das pontas (o HTML depende deles entre palavras e elementos). */
export function manterEspacos(original, traducao) {
    const [, antes, , depois] = /^(\s*)([\s\S]*?)(\s*)$/.exec(original);
    return antes + traducao + depois;
}

/** Tem letra? Número, sinal e ícone ficam como estão. */
export const temTexto = (texto) => /\p{L}/u.test(texto);
