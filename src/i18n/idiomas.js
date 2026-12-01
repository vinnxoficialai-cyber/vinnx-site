// Os idiomas do site (27/11/2026; dono: "Quero que a página reconheça e funcione em outros idiomas, identificando o
// idioma escolhido pelo usuário e adaptando os textos da página automaticamente"; "Site inteiro"; "Os 4 do Barber";
// "Navegador e seletor").
//
// Os mesmos quatro do app do Barber (lib/i18n/localeMatch.js de lá), com a mesma regra: primeiro o idioma exato do
// navegador, depois a língua-base (es-MX e es-AR caem em es-419, en-GB em en-US, pt em pt-BR). Nada casou: pt-BR,
// o idioma-fonte. A escolha no seletor fica guardada neste navegador e vale acima do navegador.

export const IDIOMAS = ['pt-BR', 'pt-PT', 'en-US', 'es-419'];
export const IDIOMA_FONTE = 'pt-BR';
export const CHAVE_GUARDADA = 'vinnx-idioma';

/** Como cada idioma aparece no seletor: sempre no próprio idioma. */
export const NOMES_DOS_IDIOMAS = {
    'pt-BR': 'Português (Brasil)',
    'pt-PT': 'Português (Portugal)',
    'en-US': 'English',
    'es-419': 'Español',
};


/**
 * A escolha. PURA e sem dependências: o build copia o corpo desta função para o script do <head> (a página nasce
 * escondida enquanto traduz), então ela não pode usar nada de fora dela.
 * @param {unknown} guardado a escolha do seletor (localStorage), se houver
 * @param {readonly unknown[]} doNavegador navigator.languages
 * @param {unknown} [daUrl] ?idioma= na URL (link direto num idioma)
 */
export function escolherIdioma(guardado, doNavegador, daUrl) {
    const idiomas = ['pt-BR', 'pt-PT', 'en-US', 'es-419'];
    const exato = (valor) => idiomas.find((idioma) => idioma.toLowerCase() === String(valor || '').trim().toLowerCase());
    const pedidoNaUrl = exato(daUrl);
    if (pedidoNaUrl) return pedidoNaUrl;
    const escolhido = exato(guardado);
    if (escolhido) return escolhido;
    for (const tag of Array.isArray(doNavegador) ? doNavegador : []) {
        const igual = exato(tag);
        if (igual) return igual;
        const base = String(tag || '').trim().split('-')[0].toLowerCase();
        const pelaLingua = base && idiomas.find((idioma) => idioma.split('-')[0].toLowerCase() === base);
        if (pelaLingua) return pelaLingua;
    }
    return 'pt-BR';
}
