// Provas do idioma do site (27/11/2026): a escolha do idioma e o tradutor, sem navegador.
//   node tools/testar-idiomas.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { escolherIdioma, IDIOMAS } from '../src/i18n/idiomas.js';
import { criarTradutor, manterEspacos, normalizar } from '../src/i18n/traducao.js';

// ── a escolha: URL > guardado > navegador (exato, depois a língua) > pt-BR ──
assert.equal(escolherIdioma(null, ['en-GB', 'pt-BR']), 'en-US', 'en-GB cai em en-US');
assert.equal(escolherIdioma(null, ['es-MX']), 'es-419', 'es-MX cai em es-419');
assert.equal(escolherIdioma(null, ['es-AR', 'en-US']), 'es-419', 'a ordem do navegador vale');
assert.equal(escolherIdioma(null, ['pt-PT']), 'pt-PT');
assert.equal(escolherIdioma(null, ['pt']), 'pt-BR', 'pt sozinho é o do Brasil');
assert.equal(escolherIdioma(null, ['de-DE', 'fr']), 'pt-BR', 'nada casou: o idioma-fonte');
assert.equal(escolherIdioma(null, []), 'pt-BR');
assert.equal(escolherIdioma(null, undefined), 'pt-BR');
assert.equal(escolherIdioma('es-419', ['en-US']), 'es-419', 'a escolha do seletor vale acima do navegador');
assert.equal(escolherIdioma('xx', ['en-US']), 'en-US', 'guardado inválido é ignorado');
assert.equal(escolherIdioma('es-419', ['en-US'], 'EN-us'), 'en-US', 'o link com ?idioma= vale acima de tudo');
assert.equal(escolherIdioma('es-419', ['en-US'], 'de'), 'es-419', '?idioma= inválido é ignorado');
// O build copia a função como TEXTO para o <head>: ela não pode depender de nada de fora.
const copia = new Function('return ' + escolherIdioma.toString())();
assert.equal(copia(null, ['es-CO']), 'es-419');
assert.deepEqual(IDIOMAS, ['pt-BR', 'pt-PT', 'en-US', 'es-419']);

// ── o tradutor ──
const traduzir = criarTradutor({
    textos: { 'Começar Agora': 'Get Started', 'Agenda e comandas': 'Schedule and tabs', barbearia: 'barbershop' },
    padroes: [['Comece seu teste grátis do {1}', 'Start your free {1} trial'], ['Preço de {1} em reais', '{1} price in BRL'],
        ['Copiar {1} para {2}', 'Copy to {2} from {1}'], ['Nome da {1}', '{1} name']],
});
assert.equal(traduzir('Começar Agora'), 'Get Started');
assert.equal(traduzir('\n   Começar\n   Agora  '), 'Get Started', 'quebra de linha e espaços do HTML não contam');
assert.equal(traduzir('Começar agora'), null, 'maiúscula conta');
assert.equal(traduzir('Comece seu teste grátis do Barber'), 'Start your free Barber trial');
assert.equal(traduzir('Preço de Corte & Barba em reais'), 'Corte & Barba price in BRL', 'o valor do padrão vai como está (dado do cliente)');
assert.equal(traduzir('Copiar seg para ter'), 'Copy to ter from seg', 'as marcas podem trocar de lugar');
assert.equal(traduzir('Nome da barbearia'), 'barbershop name', 'o valor do padrão é traduzido quando está no catálogo');
assert.equal(traduzir('Texto que não existe'), null);
const especifico = criarTradutor({ padroes: [['Livre a partir das {1}.', 'Open from {1}.'], ['Livre a partir das {1} do dia seguinte.', 'Open from {1} the next day.']] });
assert.equal(especifico('Livre a partir das 14:15 do dia seguinte.'), 'Open from 14:15 the next day.', 'o padrão mais específico vale');
assert.equal(especifico('Livre a partir das 14:15.'), 'Open from 14:15.');
assert.equal(traduzir('   '), null);
assert.equal(criarTradutor({ textos: { 'A b': '' } })('A b'), null, 'tradução vazia não vale');
assert.equal(criarTradutor(null)('Qualquer'), null);
assert.equal(criarTradutor({ padroes: [['Total (R$ {1}) [x]', 'Sum ({1})']] })('Total (R$ 10,00) [x]'), 'Sum (10,00)', 'caractere especial do padrão é literal');
assert.equal(manterEspacos('\n    Começar Agora\n  ', 'Get Started'), '\n    Get Started\n  ');
assert.equal(manterEspacos('Já é cliente? ', 'Already a customer?'), 'Already a customer? ');
assert.equal(normalizar(' a \n\t b '), 'a b');
const comBloco = criarTradutor({ textos: { 'Política de Privacidade': 'Privacy Policy' }, blocos: { 'Política de Privacidade': 'Privacy | Policy' } });
assert.deepEqual(comBloco.bloco('Política de\n Privacidade'), ['Privacy', 'Policy'], 'o bloco reparte a tradução pelos pedaços');
assert.equal(comBloco('Política de Privacidade'), 'Privacy Policy', 'o mesmo texto fora do bloco usa `textos`');
assert.equal(comBloco.bloco('Outro título'), null);

// ── os catálogos: carregam, sem tradução vazia e com as mesmas marcas ──
for (const idioma of ['en-US', 'es-419', 'pt-PT']) {
    const { default: catalogo } = await import('../src/i18n/catalogos/' + idioma + '.js');
    for (const [de, para] of Object.entries(catalogo.textos)) {
        assert.ok(typeof para === 'string' && para.trim(), idioma + ' vazio: ' + de);
        assert.equal(de, normalizar(de), idioma + ' chave com espaço sobrando: ' + de);
    }
    for (const [de, para] of catalogo.padroes) {
        const marcas = (t) => (t.match(/\{\d+\}/g) || []).sort().join();
        assert.equal(marcas(de), marcas(para), idioma + ' marcas: ' + de);
    }
}

// ── o build põe a escolha e o motor em toda página ──
const config = readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8');
assert.match(config, /plugins: \[htmlPartials\(publicacao, barberPrevia\), idiomaDoSite\(\)\]/);
console.log('IDIOMAS_OK');
