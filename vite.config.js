import { defineConfig, loadEnv } from 'vite';
import { basename, resolve } from 'path';
import { readFileSync } from 'fs';
import { catalogoRecursos } from './src/partials/catalogo-recursos.js';
import { beneficiosProduto } from './src/partials/beneficios-produto.js';
import { bannerAcesso } from './src/partials/banner-acesso.js';
import { planosProduto } from './src/partials/planos-produto.js';
import { cadastroTeste } from './src/partials/cadastro-teste.js';
import { escolherIdioma } from './src/i18n/idiomas.js';

const PARTIALS_DIR = resolve(__dirname, 'src/partials');
const contatoVinnx = 'https://wa.me/5537999996681';
const institucional = 'https://www.vinnxai.com';
// A página de vendas do Book fica no site (dono, 10/12: os links "VINNX Book" saem do book.vinnxai.fun, que vai ser
// desligado). Não é book.vinnxai.com/: lá a raiz é o login do sistema ("Sua conta e clínicas").
const paginasPublicas = { barber: 'https://vinnxbarber.com/', book: 'https://www.vinnxai.com/book' };
// "Faça seu login" no menu das páginas de produto: o login de cada produto (Barber: a conta e as barbearias; Book: a conta e as clínicas).
// Barber (27/11, dono: "Login do Barber, depois painel"; depois, "deve aparecer a tela da primeira foto" e "Abrir o
// painel ali mesmo"): `?entrar=1` é o pedido de entrar. Sem sessão, a entrada da loja; com uma loja, o painel ali mesmo,
// em vinnxbarber.com; sem acesso, o aviso de loja sem acesso. O antigo `?personal_auth=1` prendia em "Sua conta".
const ENTRAR_NO_BARBER = '/index.html?entrar=1#/';
// Book (27/11, dono: "faz o mesmo no book"; "agora confere o book igual"): a entrada do SISTEMA da clínica, como no
// Barber. Sem sessão, "Sistema da clínica · Acesse seu VinnxBook"; com uma clínica, o painel ali mesmo; várias, a lista
// da conta; sem clínica, "Acesso indisponível" com "Abrir minha empresa".
// 03/12 (dono: "ao clicar em Fazer login, apareça exatamente o layout da primeira foto", a conta "Acesse seu VinnxBook ·
// Sua conta e suas clínicas"; escolha "Levar à tela da foto"): a raiz do Book. Depois de entrar, a pessoa abre a clínica
// em "Suas clínicas"; o system-book.html continua sendo a entrada do app dos profissionais.
const ENTRAR_NO_BOOK = '/';
const loginProduto = { Barber: 'https://vinnxbarber.com' + ENTRAR_NO_BARBER, Book: 'https://book.vinnxai.com' + ENTRAR_NO_BOOK };
const midiaPublica = '/midia-vinnx/';
const secoesInstitucionais = [
    ['Soluções', '/#solution'], ['Produtos', '/#produtos'], ['Vinnx Automação', '/vinnx-automacao'],
    ['Inteligência', '/#ai'], ['Recursos', '/#features'], ['Segurança', '/#security'], ['Preços', '/#pricing'],
];
const secoesBarberBook = [
    ['Benefícios', '#beneficios'], ['Funcionalidades', '#funcionalidades'], ['Como funciona', '#como-funciona'],
    ['Demonstração', '#demonstracao'], ['Planos', '#planos'], ['Dúvidas', '#perguntas-frequentes'],
];
const produtosPorPagina = new Map([
    ['barber.html', {
        marca: { nome: 'Barber', imagem: 'vinnxbarber-wordmark-email.png' },
        demo: { pasta: 'admin-barber' },
        secoes: secoesBarberBook, siteTeste: institucional + '/teste-barber',
    }],
    ['book.html', {
        marca: { nome: 'Book', imagem: 'marca-book.svg' },
        demo: { pasta: 'admin-book' },
        secoes: secoesBarberBook, siteTeste: institucional + '/teste-book',
    }],
    ['vinnx-automacao.html', {
        secoes: [
            ['Plataforma', '#plataforma'], ['Para quem', '#publico'], ['Como funciona', '#como-funciona'],
            ['Casos de uso', '#casos-de-uso'], ['Autorização', '#autorizacao'], ['Privacidade', '#privacidade'],
        ],
        acaoMenu: '#contato',
    }],
]);
const INCLUDE_PATTERN = /^[ \t]*<!--#include\s+([a-z0-9-]+)\s*-->[ \t]*$/gim;

const iconeLogin = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5"/></svg>';

function montarNavbar(modelo, produto, inicioProduto) {
    const marca = produto?.marca;
    const arquivoMarca = marca ? 'navbar-marca-produto.html' : 'navbar-marca-vinnx.html';
    let marcaMenu = readFileSync(resolve(PARTIALS_DIR, arquivoMarca), 'utf-8').trim();
    if (marca) {
        marcaMenu = marcaMenu.replace('{{nomeProduto}}', marca.nome).replace('{{imagemMarca}}', marca.imagem)
            .replace('{{inicioProduto}}', inicioProduto);
    }
    const links = (produto?.secoes ?? secoesInstitucionais)
        .map(([rotulo, href]) => `<a href="${href}">${rotulo}</a>`)
        .join('\n            ');
    const login = loginProduto[marca?.nome];
    return modelo.replaceAll('{{linksMenu}}', links)
        // 14/12/2026 (dono: "trocar e colocar um login como um emoji, só um bonequinho"): no computador o login é um
        // ícone de pessoa depois do idioma; o nome fica no aria-label e no title. No menu do celular segue o texto.
        .replace('{{loginMenu}}', login ? `<a class="navbar-login" href="${login}" aria-label="Faça seu login" title="Faça seu login">${iconeLogin}</a>` : '')
        .replace('{{loginMenuCelular}}', login ? `<a class="navbar-login-celular" href="${login}">Faça seu login</a>` : '')
        .replace('{{marcaMenu}}', marcaMenu)
        // "Começar Agora" só nas páginas com destino próprio (produto: o cadastro do teste; Vinnx Automação: o contato).
        // Nas páginas da VINNX AI (início, legais, 404) ele só abria o WhatsApp e saiu (30/11/2026; dono: "pode remover
        // esse começar agora da pagina do vinnx ai").
        .replace('{{ctaMenu}}', produto ? `<a class="navbar-cta" href="${produto.siteTeste ?? produto.acaoMenu ?? contatoVinnx}">Começar Agora</a>` : '')
        .replace('{{redesMenu}}', produto ? '' : readFileSync(resolve(PARTIALS_DIR, 'navbar-redes-sociais.html'), 'utf-8').trim());
}

/**
 * Injects src/partials/<name>.html wherever `<!--#include <name>-->` appears.
 * Runs on the dev server and at build time, so the shipped HTML stays fully
 * static and crawlable - navbar and footer links exist in the served markup.
 */
function htmlPartials(publicacao, barberPrevia) {
    return {
        name: 'vinnx-html-partials',
        transformIndexHtml: {
            order: 'pre',
            handler(html, { filename }) {
                const pagina = basename(filename);
                const produtoBase = produtosPorPagina.get(pagina.replace(/^teste-/, ''));
                const comCadastro = Boolean(produtoBase?.siteTeste);
                const produto = comCadastro && !publicacao
                    ? { ...produtoBase, siteTeste: '/teste-' + produtoBase.marca.nome.toLowerCase() + '.html' }
                    : produtoBase;
                const urlComecar = produto?.siteTeste ?? contatoVinnx;
                const urlPlanos = produto?.siteTeste ? '#planos' : '/#pricing';
                return html.replace(INCLUDE_PATTERN, (match, name) => {
                    if (name === 'cadastro-teste') {
                        const chave = produto.marca.nome.toLowerCase();
                        const origemNativa = publicacao ? (chave === 'book' ? 'https://book.vinnxai.com' : paginasPublicas.barber)
                            : chave === 'book' ? 'http://127.0.0.1:4392/' : barberPrevia;
                        // "Já é cliente?": o login de cada produto (Barber: a conta e as barbearias; Book: a conta e as clínicas).
                        const caminhoEntrar = chave === 'book' ? ENTRAR_NO_BOOK : ENTRAR_NO_BARBER;
                        return cadastroTeste(produto.marca, publicacao ? paginasPublicas[chave] : '/' + chave + '.html',
                            new URL('/api/cadastro-oferta', origemNativa).href, new URL(caminhoEntrar, origemNativa).href);
                    }
                    if (name === 'catalogo-recursos') return catalogoRecursos(produto.marca.nome);
                    if (name === 'beneficios-produto') return beneficiosProduto(produto.marca.nome);
                    if (name === 'banner-acesso') return bannerAcesso(produto.marca);
                    if (name === 'planos-produto') {
                        const nome = produto.marca.nome;
                        const botaoTeste = comCadastro
                            ? '<a class="produto-teste" href="{{urlComecar}}"><span>Solicitar teste grátis<span data-oferta-prazo></span></span> <span aria-hidden="true">→</span></a>'
                            : readFileSync(resolve(PARTIALS_DIR, `teste-${nome.toLowerCase()}.html`), 'utf-8').trim();
                        return planosProduto(nome, botaoTeste, contatoVinnx, comCadastro);
                    }
                    const file = resolve(PARTIALS_DIR, `${name}.html`);
                    try {
                        const parcial = readFileSync(file, 'utf-8').trimEnd();
                        // A marca do menu das páginas de produto leva à página inicial da VINNX (30/11/2026; dono: "quando eu
                        // aberta em book ... tem que voltar para pagina inicia do vinnxai"; antes, no mesmo dia, levava à página do
                        // próprio produto, e o "← Produtos da VINNX" saiu): no ar, www.vinnxai.com; na prévia, a página local.
                        const inicioProduto = produto?.marca ? (publicacao ? institucional + '/' : '/') : '';
                        return name === 'navbar' ? montarNavbar(parcial, produto, inicioProduto) : parcial.replaceAll('{{urlPlanos}}', urlPlanos);
                    } catch {
                        throw new Error(
                            `[vinnx-html-partials] Partial nao encontrado: src/partials/${name}.html`
                        );
                    }
                })
                    .replaceAll(/(href="{{urlComecar}}[^"]*") target="_blank" rel="noopener noreferrer"/g, comCadastro ? '$1' : '$&')
                    .replaceAll('{{urlComecar}}', urlComecar)
                    .replaceAll('{{nomeAdmin}}', produto?.marca?.nome ?? '')
                    .replaceAll('{{servicosAdmin}}', pagina === 'book.html' ? 'Procedimentos e preços' : 'Serviços e preços')
                    .replaceAll('{{midiaAdmin}}', (publicacao ? midiaPublica : '/') + 'produtos/')
                    .replaceAll('{{urlDemoAdmin}}', produto?.demo
                        ? (publicacao ? midiaPublica : '/') + 'produtos/' + produto.demo.pasta + (publicacao ? '' : '/index.html')
                        : '')
                    .replaceAll('{{inicioVinnx}}', publicacao && produto?.siteTeste ? institucional : '')
                    .replaceAll('{{paginaBarber}}', publicacao ? paginasPublicas.barber : '/barber')
                    .replaceAll('{{paginaBook}}', publicacao ? paginasPublicas.book : '/book')
                    .replaceAll('href="/produtos/', 'href="' + (publicacao && produto?.siteTeste ? midiaPublica : '/') + 'produtos/')
                    // 01/12/2026 (dono, com vídeo: "tem alguns cards que não está aparecendo a foto"): a prévia da cena do
                    // painel também passa pelo caminho da mídia. Sem ele, em book.vinnxai.fun o "/produtos/..." vai para o
                    // app do Book, que devolve uma página no lugar da imagem, e a tela ao lado fica em branco.
                    .replaceAll('data-previa="/produtos/', 'data-previa="' + (publicacao && produto?.siteTeste ? midiaPublica : '/') + 'produtos/');
            },
        },
    };
}

// O idioma da página (27/11/2026; dono: "Quero que a página reconheça e funcione em outros idiomas"): em toda página,
// logo depois do charset, o script que escolhe o idioma (o MESMO escolherIdioma de src/i18n/idiomas.js, copiado como
// texto) e, fora do português do Brasil, esconde a página até a tradução (no máximo 2,5 s); e o módulo que traduz.
const CHARSET = /<meta charset="utf-8">/i;
function idiomaDoSite() {
    const escolha = '(function(){try{var escolher=' + escolherIdioma.toString() + ';var guardado=null;'
        + 'try{guardado=localStorage.getItem("vinnx-idioma")}catch(e){}'
        + 'var idioma=escolher(guardado,navigator.languages||[navigator.language],new URLSearchParams(location.search).get("idioma"));'
        + 'var h=document.documentElement;h.dataset.idioma=idioma;'
        + 'if(idioma!=="pt-BR"){h.lang=idioma;h.classList.add("i18n-traduzindo");setTimeout(function(){h.classList.remove("i18n-traduzindo")},2500)}'
        + '}catch(e){}})();';
    const cabeca = '\n    <style>html.i18n-traduzindo body{visibility:hidden}</style>'
        + '\n    <link rel="stylesheet" href="/src/styles/idioma.css">'
        + '\n    <script>' + escolha + '</script>'
        + '\n    <script type="module" src="/src/i18n/iniciar.js"></script>';
    return {
        name: 'vinnx-idioma',
        transformIndexHtml: {
            order: 'pre',
            handler(html, { filename }) {
                if (!CHARSET.test(html)) throw new Error('[vinnx-idioma] página sem <meta charset="utf-8">: ' + basename(filename));
                return html.replace(CHARSET, (charset) => charset + cabeca);
            },
        },
    };
}

export default defineConfig(({ mode }) => {
    const publicacao = mode === 'publicacao' || process.env.VERCEL_ENV === 'production';
    const ambiente = loadEnv(mode, process.cwd(), 'VITE_');
    const hub = ambiente.VITE_HUB_OFERTAS_URL || (publicacao ? 'https://hub.vinnxai.com' : 'http://127.0.0.1:4380');
    const barberPrevia = ambiente.VITE_BARBER_CADASTRO_URL || 'http://127.0.0.1:4391/';
    if (!publicacao && !['localhost', '127.0.0.1', '[::1]'].includes(new URL(barberPrevia).hostname)) {
        throw new Error('A prévia do cadastro do Barber precisa usar um endereço local.');
    }
    return {
        // __MIDIA_PRODUTO__: o começo do caminho das imagens que o JavaScript das páginas de produto monta. Publicado, é o
        // caminho da mídia, que vale no vinnxai.com e no endereço do produto (book.vinnxai.fun); na prévia, a raiz.
        define: { __HUB_OFERTAS_URL__: JSON.stringify(hub), __MIDIA_PRODUTO__: JSON.stringify(publicacao ? midiaPublica : '/') },
        root: '.',
        publicDir: 'public',
        // MPA: sem isto o dev server devolve a home para qualquer rota desconhecida.
        appType: 'mpa',
        plugins: [htmlPartials(publicacao, barberPrevia), idiomaDoSite()],
        experimental: {
            renderBuiltUrl(arquivo, { hostType, hostId }) {
                if (!publicacao) return;
                if (hostType === 'css') return { relative: true };
                if (hostType === 'html' && /^(?:teste-)?(barber|book)\.html$/.test(basename(hostId))) {
                    return midiaPublica + arquivo;
                }
            },
        },
        build: {
            outDir: 'dist',
            rollupOptions: {
                input: {
                    main: resolve(__dirname, 'index.html'),
                    barber: resolve(__dirname, 'barber.html'),
                    book: resolve(__dirname, 'book.html'),
                    testeBarber: resolve(__dirname, 'teste-barber.html'),
                    testeBook: resolve(__dirname, 'teste-book.html'),
                    vinnxAutomacao: resolve(__dirname, 'vinnx-automacao.html'),
                    privacidade: resolve(__dirname, 'privacidade.html'),
                    termos: resolve(__dirname, 'termos.html'),
                    exclusaoDeDados: resolve(__dirname, 'exclusao-de-dados.html'),
                    notFound: resolve(__dirname, '404.html'),
                },
            },
        },
        server: { port: 5173, open: true },
    };
});
