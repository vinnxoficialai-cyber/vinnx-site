// node tools/conferir-oferta-publica.mjs [URL da prévia local] [módulo Playwright]
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import { createRequire } from 'node:module';
import {loadEnv, parseAst} from 'vite';
import {servicosIniciais} from './admin-barber/exemplos.js';

const base = new URL(process.argv[2] || 'http://127.0.0.1:4381');
const barberPrevia = new URL(loadEnv('development', process.cwd(), 'VITE_').VITE_BARBER_CADASTRO_URL || 'http://127.0.0.1:4391');
assert(['localhost', '127.0.0.1', '[::1]'].includes(barberPrevia.hostname), 'Use uma prévia local do produto.');
assert(['localhost', '127.0.0.1'].includes(base.hostname), 'Use uma prévia local.');
const { chromium } = createRequire(import.meta.url)(process.argv[3] || 'playwright');
const dados = { nome: 'Pessoa Fictícia', empresa: 'Loja de teste', email: 'pessoa@example.test', telefone: '11900000000' };

// A demonstração do Book importa o relógio e o idioma do admin. Lemos apenas
// a tabela de exemplos do arquivo de origem, sem carregar o runtime do produto.
const fonteBook = await readFile(new URL('./admin-book/dados.js', import.meta.url), 'utf8');
const tabelaBook = parseAst(fonteBook).body.flatMap(no => no.declarations || []).find(d => d.id.name === 'exemplos')?.init;
assert.equal(tabelaBook?.type, 'ArrayExpression', 'A tabela da demonstração do Book mudou.');
const dadosBook = tabelaBook.elements.map(linha => {
    const [name, , category, price, duration] = linha.elements.map(campo => campo.value);
    return {name, category, price, duration};
});
const paresBook = [
    ['Limpeza de pele', 'Hidratação facial'], ['Avaliação corporal', 'Drenagem linfática'],
    ['Spa das mãos', 'Spa dos pés'], ['Massagem relaxante', 'Massagem nos pés'],
];
function conferirOpcoesIniciais(produto, iniciais) {
    const nativos = produto === 'book' ? dadosBook : servicosIniciais;
    const esperados = nativos.map(({name, category, price, duration}) => ({
        nome:name, tipo:category === 'combo' ? 'combo' : 'procedimento', ativo:true,
        precoCentavos:Math.round(price * 100), duracaoMinutos:duration,
    }));
    if (produto === 'book') {
        for (const nomes of paresBook) {
            const partes = nomes.map(nome => esperados.find(item => item.nome === nome));
            assert(partes.every(Boolean), 'Procedimento ausente na demonstração do Book.');
            esperados.push({nome:nomes.join(' + '), tipo:'combo', ativo:true,
                precoCentavos:partes[0].precoCentavos + partes[1].precoCentavos,
                duracaoMinutos:partes[0].duracaoMinutos + partes[1].duracaoMinutos});
        }
    }
    assert.deepEqual(ordenarPorNome(iniciais), ordenarPorNome(esperados));
}

function ofertaFicticia(produto) {
    const planos = ['primeiro', 'segundo', 'terceiro', 'quarto'].map((codigo, i) => ({
        codigo, nome: 'Plano de teste ' + (i + 1), mensalEmCentavos: 10000 + 2000 * i,
        limites: [{ chave: 'teste', rotulo: 'Medida <b>fictícia</b>', valor: i }],
    }));
    return { produto, dias: 9, descontoAnual: 25, revisao: 11, planos };
}

async function preencher(form) {
    for (const [nome, valor] of Object.entries(dados)) await form.locator('[name="' + nome + '"]').fill(valor);
}

async function conferirDados(form) {
    for (const [nome, valor] of Object.entries(dados)) assert.equal(await form.locator('[name="' + nome + '"]').inputValue(), valor);
}

async function conferirTeste(pagina, produto, dias) {
    const marca = produto === 'barber' ? 'Barber' : 'Book';
    const main = pagina.getByRole('main');
    await main.getByRole('heading', { name: 'Comece seu teste grátis do ' + marca, exact: true }).waitFor();
    await pagina.getByRole('link', { name: new RegExp('Voltar ao ' + marca) }).waitFor();
    await main.getByRole('button', {name: 'Começar teste grátis', exact: true}).waitFor();
    assert.equal(await main.getByRole('textbox').count(), 4);
    assert.equal(await main.locator('.cadastro-planos').isVisible(), false);
    assert.equal(await main.locator('input[type="radio"][name="plano"], input[type="radio"][name="periodo"], .cadastro-preco').count(), 0);
    assert.equal(await main.locator('.cadastro-resumo').isVisible(), false);
    assert.equal((await main.locator('.cadastro-resumo').textContent()).trim(), '');
    for (const nome of Object.keys(dados)) {
        const campo = main.locator('[name="' + nome + '"]');
        assert(await campo.isVisible() && await campo.isEnabled());
    }
    // Cobrir também legendas, valores e descrições disponíveis apenas para leitores de tela.
    const cobranca = /R\$\s*\d|\bmensal\b|\banual\b|período de cobrança|escolh[ae]\s+(?:um|seu|outro)\s+plano|plano de teste \d|medida <b>|saiu da oferta/i;
    assert.doesNotMatch(await main.innerText(), cobranca);
    assert.doesNotMatch(await main.ariaSnapshot(), cobranca);
    assert.match(await main.locator('.cadastro-intro').innerText(), new RegExp('\\b' + dias + ' dias\\b'));
}

async function conferirAssinatura(pagina, produto, plano, periodo) {
    const marca = produto === 'barber' ? 'Barber' : 'Book';
    await pagina.getByRole('heading', {name: 'Assine o ' + marca + ' e escolha seu plano', exact: true}).waitFor();
    const form = pagina.locator('.cadastro-form');
    assert(await form.locator('.cadastro-planos').isVisible());
    assert.equal(await form.getByRole('radio', {name: /^Plano de teste \d$/}).count(), 4);
    assert.equal(await form.locator('[name="plano"]:checked').inputValue(), plano);
    assert.equal(await form.locator('[name="periodo"]:checked').inputValue(), periodo);
    assert.match(await form.locator('.cadastro-resumo').innerText(), /confirmação do pagamento/i);
}

async function lerCatalogo(wizard) {
    return wizard.locator('[data-servico]').evaluateAll(linhas => linhas.map(linha => {
        const duracao = linha.querySelector('[data-duracao-servico]');
        if (duracao.tagName !== 'SELECT') throw new Error('A duração de cada item deve ser uma lista de opções.');
        return {
            nome: linha.querySelector('[data-nome-linha]').textContent.trim(),
            tipo: linha.closest('[data-lista-combos]') ? 'combo' : 'procedimento',
            ativo: linha.querySelector('[data-selecionar]').checked,
            precoCentavos: Number(linha.querySelector('[data-preco-servico]').value.replace(/\D/g, '')),
            duracaoMinutos: Number(duracao.value === 'outra' ? linha.querySelector('[data-duracao-livre]').value : duracao.value),
        };
    }));
}

function ordenarPorNome(itens) {
    return [...itens].sort((a,b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

async function acaoDaLinha(linha, seletor) {
    const botao = linha.locator(seletor);
    if (!await botao.isVisible()) await linha.locator('details > summary').click();
    await botao.click();
}

async function conferirCatalogo(pagina, wizard, produto, largura, anterior, pronto, enviar) {
    const itens = wizard.locator('[data-lista-simples] [data-servico]');
    const combos = wizard.locator('[data-lista-combos] [data-servico]');
    const editor = wizard.locator('[data-editor]');
    const adicionar = wizard.locator('[data-adicionar-servico]');
    const nome = editor.locator('[data-nome-servico]');
    const preco = editor.locator('[data-preco-servico]');
    const duracao = editor.locator('select[data-duracao-servico]');
    const confirmar = editor.locator('[data-confirmar-servico]');
    const cancelar = editor.locator('[data-cancelar-servico]');
    const salvo = wizard.locator('[data-catalogo-status]').filter({hasText:'Catálogo salvo.'});
    const linha = titulo => wizard.locator('[data-servico]').filter({has:pagina.getByText(titulo, {exact:true})});
    await itens.first().waitFor();
    assert.equal(await wizard.locator('[data-lista-sugestoes]').count(), 0);
    if (anterior) {
        await linha('Pacote de ensaio').waitFor();
        assert.deepEqual(ordenarPorNome(await lerCatalogo(wizard)), ordenarPorNome(anterior));
        return anterior;
    }
    const iniciais = await lerCatalogo(wizard);
    conferirOpcoesIniciais(produto, iniciais);
    await adicionar.click();
    await wizard.locator('[data-continuar]').click();
    await wizard.getByRole('heading', {name:'Horários de atendimento'}).waitFor();
    await wizard.locator('[data-voltar]').click();
    await itens.first().waitFor();
    assert.equal(await editor.isVisible(), false);
    assert.deepEqual(ordenarPorNome(await lerCatalogo(wizard)), ordenarPorNome(iniciais));
    const esperados = iniciais.map(item => ({...item}));
    const quantidadeCombos = await combos.count();
    const primeiro = esperados[0];
    await linha(primeiro.nome).locator('[data-preco-servico]').fill('8250');
    await linha(primeiro.nome).locator('select[data-duracao-servico]').selectOption('50');
    Object.assign(primeiro, {precoCentavos:8250, duracaoMinutos:50});
    const segundo = esperados[1];
    await linha(segundo.nome).locator('[data-selecionar]').uncheck();
    assert(await linha(segundo.nome).isVisible());
    segundo.ativo = false;
    await acaoDaLinha(linha(primeiro.nome), '[data-editar]');
    await nome.fill('Atendimento de ensaio');
    await confirmar.click();
    primeiro.nome = 'Atendimento de ensaio';
    const incluso = esperados.find(item => item.tipo === 'combo');
    await linha(incluso.nome).locator('[data-preco-servico]').fill('14850');
    await linha(incluso.nome).locator('select[data-duracao-servico]').selectOption('90');
    await linha(incluso.nome).locator('[data-selecionar]').uncheck();
    Object.assign(incluso, {precoCentavos:14850, duracaoMinutos:90, ativo:false});
    await adicionar.click();
    assert.equal(await preco.inputValue(), '0,00');
    await nome.fill('Descartar edição');
    await cancelar.click();
    assert.equal(await linha('Descartar edição').count(), 0);
    await adicionar.click();
    await nome.fill('Consulta de ensaio');
    await preco.fill('');
    if (largura === 390) await preco.pressSequentially('7590');
    else await preco.fill('75.90');
    assert.equal(await preco.inputValue(), '75,90');
    await duracao.selectOption('30');
    await wizard.locator('[data-continuar]').click();
    assert(await editor.isVisible());
    assert.equal(await nome.inputValue(), 'Consulta de ensaio');
    await pagina.goBack();
    await pronto.waitFor();
    await enviar.click();
    await editor.waitFor();
    assert.equal(await nome.inputValue(), 'Consulta de ensaio');
    await pagina.reload();
    await editor.waitFor();
    assert.equal(await preco.inputValue(), '75,90');
    await confirmar.click();
    esperados.push({nome:'Consulta de ensaio', tipo:'procedimento', ativo:true, precoCentavos:7590, duracaoMinutos:30});
    await adicionar.click();
    await nome.fill('Serviço gratuito de ensaio');
    await duracao.selectOption('15');
    await confirmar.click();
    assert.equal(await combos.count(), quantidadeCombos);
    const gratuito = linha('Serviço gratuito de ensaio');
    assert.equal(await gratuito.locator('[data-preco-servico]').inputValue(), '0,00');
    await acaoDaLinha(gratuito, '[data-excluir-servico]');
    assert.equal(await gratuito.count(), 0);
    const [removido] = esperados.splice(3, 1);
    await acaoDaLinha(linha(removido.nome), '[data-excluir-servico]');
    assert.equal(await linha(removido.nome).count(), 0);
    await adicionar.click();
    await nome.fill('Pacote de ensaio');
    await editor.locator('[data-tipo-combo]').check();
    await duracao.selectOption('outra');
    await editor.locator('[data-duracao-livre]').fill('37');
    await confirmar.click();
    const pacote = combos.filter({has:pagina.getByText('Pacote de ensaio', {exact:true})});
    assert(await pacote.isVisible());
    esperados.push({nome:'Pacote de ensaio', tipo:'combo', ativo:true, precoCentavos:0, duracaoMinutos:37});
    await salvo.waitFor();
    await pagina.reload();
    await pacote.waitFor();
    await salvo.waitFor();
    assert.deepEqual(ordenarPorNome(await lerCatalogo(wizard)), ordenarPorNome(esperados));
    assert.equal(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    return esperados;
}

async function conferirHorarios(pagina, wizard) {
    const etapa = wizard.locator('[data-etapa="2"]');
    const dia = n => etapa.locator('[data-dia="' + n + '"]');
    const ativos = () => etapa.locator('[data-aberto]:checked').count();
    await etapa.getByRole('heading', {name:'Horários de atendimento'}).waitFor();
    assert.equal(await ativos(), 6);
    assert(await dia(0).getByText('Fechado').isVisible());
    // 30/11/2026: sem o atalho "Ter a Sáb" e sem o "Copiar para dias ativos".
    assert.equal(await etapa.locator('[data-atalho-horario="ter-sab"], [data-copiar-horario]').count(), 0);
    await etapa.locator('[data-atalho-horario="seg-sex"]').click();
    assert.equal(await ativos(), 5);
    assert.equal(await dia(6).locator('[data-aberto]').isChecked(), false);
    await etapa.locator('[data-atalho-horario="seg-sab"]').click();
    assert.equal(await dia(1).locator('[data-fim]').inputValue(), '19:00');
    await etapa.locator('[data-atalho-horario="seg-sex"]').click();
    const segunda = dia(1);
    await segunda.locator('[data-inicio]').selectOption('outro');
    const exato = segunda.locator('input[type=time]');
    await exato.fill('08:07');
    await etapa.getByRole('heading', {name:'Horários de atendimento'}).click();
    assert.equal(await segunda.locator('[data-inicio]').inputValue(), '08:07');
    await segunda.locator('[data-tem-almoco]').check();
    await segunda.locator('[data-almoco-fim]').selectOption('11:45');
    await wizard.locator('[data-continuar]').click();
    assert(await segunda.locator('[data-almoco-fim]').evaluate(el => !el.validity.valid));
    await segunda.locator('[data-almoco-fim]').selectOption('13:15');
    await pagina.reload();
    await etapa.waitFor();
    assert.equal(await ativos(), 5);
    assert.equal(await dia(1).locator('[data-inicio]').inputValue(), '08:07');
    assert.equal(await dia(1).locator('[data-almoco-fim]').inputValue(), '13:15');
    assert.equal(await dia(2).locator('[data-inicio]').inputValue(), '09:00', 'os outros dias não mudam');
    assert.equal(await dia(3).locator('[data-horas-almoco]').isVisible(), false);
    assert.equal(await dia(6).locator('[data-detalhes-dia]').isVisible(), false);
}

async function conferirRegras(pagina, wizard) {
    const etapa = wizard.locator('[data-regras-configuracao]');
    const opcao = (nome, valor) => etapa.locator('label').filter({has: pagina.locator('input[name="' + nome + '"][value="' + valor + '"]')});
    const selecionado = nome => etapa.locator('[name="' + nome + '"]:checked').inputValue();
    const previa = () => etapa.locator('[data-previa-horas] > *').allTextContents();
    await etapa.waitFor();
    assert.equal(await selecionado('gradeMinutos'), '30');
    assert.equal(await selecionado('intervaloMinutos'), '5');
    assert.equal(await selecionado('antecedenciaMinutos'), '15');
    assert.deepEqual(await previa(), ['18:00','18:30','19:00','19:30']);
    await opcao('gradeMinutos', 60).click();
    assert.deepEqual(await previa(), ['18:00','19:00','20:00','21:00']);
    await opcao('gradeMinutos', 15).click();
    assert.deepEqual(await previa(), ['18:00','18:15','18:30','18:45']);
    await opcao('intervaloMinutos', 0).click();
    assert.match(await etapa.locator('[data-explica-intervalo]').innerText(), /anterior terminar/);
    await opcao('intervaloMinutos', 10).click();
    assert.match(await etapa.locator('[data-explica-intervalo]').innerText(), /10 min/);
    await opcao('antecedenciaMinutos', 1440).click();
    assert.match(await etapa.locator('[data-explica-antecedencia]').innerText(), /14:00 do dia seguinte/);
    await opcao('antecedenciaMinutos', 30).click();
    // Um rascunho da quinta etapa retoma WhatsApp e conserva as regras ao voltar.
    await pagina.evaluate(() => {
        const produto = document.querySelector('.cadastro-teste').dataset.produto.toLowerCase();
        const chave = 'vinnx:configuracao-teste:' + produto;
        window.addEventListener('pagehide', () => {
            const rascunho = JSON.parse(sessionStorage.getItem(chave));
            sessionStorage.setItem(chave, JSON.stringify({...rascunho, etapa: 4}));
        }, {once: true});
    });
    await pagina.reload();
    await wizard.locator('[data-etapa="4"]').waitFor();
    assert.match(await wizard.locator('nav [aria-current="step"]').innerText(), /WhatsApp/);
    await wizard.locator('[data-voltar]').click();
    await etapa.waitFor();
    assert.equal(await selecionado('gradeMinutos'), '15');
    assert.equal(await selecionado('intervaloMinutos'), '10');
    assert.equal(await selecionado('antecedenciaMinutos'), '30');
    assert.match(await etapa.locator('[data-explica-antecedencia]').innerText(), /14:30/);
    assert(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

async function conferir(navegador, produto, largura, modalidade) {
    const pagina = await navegador.newPage({viewport: {width: largura, height: 850}, reducedMotion: 'reduce'});
    let oferta = ofertaFicticia(produto);
    let falhar = true;
    const metodos = [];
    const recebidos = [];
    const etapasNoEnvio = [];
    let catalogoEsperado = null;
    const pago = modalidade === 'assinatura';
    const atrasarModelo = !pago && largura === 390;
    let liberarModelo;
    const modeloLiberado = new Promise(resolve => { liberarModelo = resolve; });
    const periodo = pago ? 'anual' : 'mensal';
    const form = pagina.locator('.cadastro-form');
    const wizard = pagina.locator('.configuracao-teste');
    const enviar = form.locator('[type="submit"]');
    const pronto = form.locator('[type="submit"]:enabled');
    const resumo = form.locator('.cadastro-resumo');
    const aviso = form.locator('[data-oferta-status]');
    const tentar = pagina.getByRole('button', {name: 'Tentar novamente'});
    const escolherModo = modo => form.getByText(modo === 'teste' ? 'Testar grátis' : 'Assinar agora', {exact:true}).click();
    const abrir = async (query = '') => {
        await pagina.goto(new URL('/teste-' + produto + '.html' + query, base).href);
    };
    const enviarAoProduto = async (plano, periodoEsperado, modo) => {
        const totalAnterior = recebidos.length;
        await enviar.click();
        if (modo === 'teste') {
            const continuar = wizard.locator('[data-continuar]');
            await wizard.getByRole('heading', {name:'Dados do negócio'}).waitFor();
            assert.equal(recebidos.length, totalAnterior);
            assert.equal(await wizard.locator('[name=negocio]').inputValue(), dados.empresa);
            assert.deepEqual(await wizard.getByRole('tab').allTextContents(), ['Dados','Operação','Equipe']);
            const proximo = wizard.getByRole('button', {name:'Próximo', exact:true});
            const concluirNegocio = wizard.getByRole('button', {name:'Continuar', exact:true});
            assert(await proximo.isVisible());
            const nomeComercial = wizard.locator('[data-u="tradeName"]');
            const uf = wizard.locator('[data-u="state"]');
            assert.equal(await wizard.getByRole('checkbox', {name:'Atendo sem endereço fixo'}).count(), 0);
            assert.equal(await wizard.getByRole('button', {name:'Sair por enquanto'}).count(), 0);
            await continuar.click();
            assert(await nomeComercial.evaluate(el => el === document.activeElement && !el.validity.valid));
            await nomeComercial.fill('Unidade Centro');
            await continuar.click();
            assert(await wizard.locator('[name=endereco]').evaluate(el => el === document.activeElement && el.validity.valueMissing));
            await wizard.locator('[name=endereco]').fill('Rua do Centro');
            await wizard.locator('[data-u="city"]').fill('São Paulo');
            await continuar.click();
            assert(await uf.evaluate(el => el === document.activeElement && el.validity.valueMissing));
            await wizard.getByRole('tab', {name:'Operação'}).click();
            await wizard.locator('[data-u="maxCapacity"]').fill('12');
            await wizard.locator('[data-u="manager"]').selectOption('owner');
            await wizard.getByRole('tab', {name:'Equipe'}).click();
            assert(await wizard.locator('[data-u="ownerManager"]').isChecked());
            await concluirNegocio.click();
            assert(await wizard.getByRole('tab', {name:'Dados', selected:true}).isVisible());
            assert(await proximo.isVisible());
            await uf.selectOption('SP');
            const emailUnidade = wizard.locator('[data-u="email"]');
            await emailUnidade.fill('');
            await continuar.click();
            assert(await emailUnidade.evaluate(el => el === document.activeElement && el.validity.valueMissing));
            await emailUnidade.fill(dados.email);
            await emailUnidade.press('Enter');
            assert(await wizard.getByRole('tab', {name:'Operação', selected:true}).isVisible());
            await proximo.click();
            assert(await wizard.getByRole('tab', {name:'Equipe', selected:true}).isVisible());
            await pagina.reload();
            await wizard.getByRole('tab', {name:'Equipe', selected:true}).waitFor();
            await concluirNegocio.click();
            if (atrasarModelo && !catalogoEsperado) {
                await wizard.locator('[data-catalogo-status]').filter({hasText:'Carregando catálogo'}).waitFor();
                assert(await wizard.locator('[data-adicionar-servico]').isDisabled());
                assert.equal(await wizard.locator('[data-servico]').count(), 0);
                liberarModelo();
            }
            catalogoEsperado = await conferirCatalogo(pagina, wizard, produto, largura, catalogoEsperado, pronto, enviar);
            await continuar.click();
            await conferirHorarios(pagina, wizard);
            await continuar.click();
            await conferirRegras(pagina, wizard);
            assert.equal(await wizard.locator('[data-wa-acao]').count(), 0);
            assert.equal(await continuar.innerText(), 'Confirmar conta e continuar');
            assert.equal(recebidos.length, totalAnterior);
            if (largura === 390) {
                falhar = true;
                await continuar.click();
                await wizard.locator('[data-aviso]').filter({hasText:'Não foi possível conferir a oferta'}).waitFor();
                assert(await wizard.locator('[data-etapa="4"]').isVisible());
                assert.match(await wizard.locator('nav [aria-current="step"]').innerText(), /WhatsApp/);
                assert.equal(recebidos.length, totalAnterior);
                falhar = false;
            }
            await continuar.click();
        }
        await pagina.waitForURL('**/api/cadastro-oferta');
        assert.equal(recebidos.length, totalAnterior + 1);
        const {configuracao, ...adesao} = recebidos.at(-1);
        if (modo === 'teste') {
            const config = JSON.parse(configuracao);
            assert.equal(etapasNoEnvio.at(-1)?.visivel, true);
            assert.match(etapasNoEnvio.at(-1)?.etapa || '', /WhatsApp/);
            assert.equal(config.unidade.tradeName, 'Unidade Centro');
            assert.equal(config.unidade.maxCapacity, 12);
            assert.equal(config.unidade.ownerManager, true);
            assert.equal(config.semEnderecoFixo, false);
            assert.equal(config.endereco, 'Rua do Centro');
            assert.equal(config.unidade.city, 'São Paulo');
            assert.equal(config.unidade.state, 'SP');
            assert.deepEqual(ordenarPorNome(config.servicos), ordenarPorNome(catalogoEsperado));
            assert.deepEqual(config.horarios, [1,2,3,4,5].map(dia => ({
                dia, inicio:'08:07', fim:'19:00', ...(dia === 3 ? {} : {almocoInicio:'12:00',almocoFim:'13:15'}),
            })));
            assert.deepEqual(config.regras, {gradeMinutos:15, intervaloMinutos:10, antecedenciaMinutos:30});
            assert.equal(config.whatsapp, '');
            assert.deepEqual(config.whatsappSetup, {metodo:'qr'});
        } else assert.equal(configuracao, undefined);
        assert.deepEqual(adesao, {...dados, plano, periodo: periodoEsperado, revisao: String(oferta.revisao),
            ...(modo === 'assinatura' ? {modalidade: 'assinatura'} : {})});
    };
    try {
        await pagina.exposeFunction('registrarEtapaNoEnvio', etapa => etapasNoEnvio.push(etapa));
        await pagina.addInitScript(() => {
            document.addEventListener('formdata', evento => {
                if (!evento.target.matches('.cadastro-form') || evento.formData.get('modalidade') !== 'teste') return;
                const etapa = document.querySelector('.configuracao-teste [data-etapa="4"]');
                window.registrarEtapaNoEnvio({
                    visivel: Boolean(etapa?.getClientRects().length),
                    etapa: document.querySelector('.configuracao-teste nav [aria-current="step"]')?.textContent,
                });
            }, true);
        });
        await pagina.route('**/*', rota => {
            const host = new URL(rota.request().url()).hostname;
            return ['localhost', '127.0.0.1'].includes(host) ? rota.continue() : rota.abort();
        });
        await pagina.route('**/api/publico/oferta?*', async rota => {
            assert.deepEqual([...new URL(rota.request().url()).searchParams], [['produto', produto]]);
            metodos.push(rota.request().method());
            await rota.fulfill({status: falhar ? 503 : 200, json: falhar ? {} : oferta, headers: {'Access-Control-Allow-Origin': '*'}});
        });
        if (atrasarModelo) {
            await pagina.route('**/api/publico/rascunho-catalogo', async rota => {
                if (rota.request().method() === 'POST' && rota.request().postDataJSON().incluirModelo) await modeloLiberado;
                await rota.fallback();
            });
        }
        await pagina.route('**/api/cadastro-oferta', async rota => {
            const r = rota.request();
            const url = new URL(r.url());
            assert.equal(r.method(), 'POST');
            assert.equal(url.search, '');
            assert.equal(url.port, produto === 'book' ? '4392' : barberPrevia.port);
            recebidos.push(Object.fromEntries(new URLSearchParams(r.postData())));
            await rota.fulfill({contentType: 'text/html', body: '<title>Cadastro do produto</title>'});
        });
        await pagina.goto(new URL('/' + produto + '.html#planos', base).href);
        await tentar.waitFor();
        const cards = pagina.locator('#planos article');
        assert.equal(await cards.count(), 0);
        falhar = false;
        await tentar.click();
        await cards.nth(3).waitFor();
        assert.match(await pagina.locator('#aplicativo .banner-acesso-teste').innerText(), /9 dias/);
        assert.match(await pagina.locator('[data-oferta-faq]').textContent(), /Medida <b>fictícia<\/b>: 2/);
        assert.equal(await cards.locator('ul b').count(), 0);
        assert.equal(await cards.count(), 4);
        assert.match(await cards.nth(2).innerText(), /105,00|105/);
        if (!pago) await pagina.locator('#planos label').filter({hasText:'Mensal'}).click();
        assert.equal(await cards.getByRole('link', {name: /Assinar plano/i}).count(), 0);
        const link = cards.nth(2).getByRole('link', {name: /Solicitar teste grátis/i});
        assert.equal(new URL(await link.getAttribute('href')).searchParams.get('modalidade'), null);
        await link.click();
        await pronto.waitFor();
        if (pago) await escolherModo('assinatura');
        const href = new URL(pagina.url());
        if (pago) await conferirAssinatura(pagina, produto, 'terceiro', periodo);
        else await conferirTeste(pagina, produto, 9);
        assert.equal(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);

        await preencher(form);
        if (!pago) await escolherModo('assinatura');
        await conferirAssinatura(pagina, produto, 'terceiro', periodo);
        await form.locator('.cadastro-plano').nth(3).click();
        const outroPeriodo = pago ? 'mensal' : 'anual';
        await form.locator('[name="periodo"][value="' + outroPeriodo + '"] + span').click();
        await escolherModo('teste');
        await conferirTeste(pagina, produto, 9);
        await conferirDados(form);
        await escolherModo('assinatura');
        await conferirAssinatura(pagina, produto, 'quarto', outroPeriodo);
        await conferirDados(form);
        await form.locator('.cadastro-plano').nth(2).click();
        await form.locator('[name="periodo"][value="' + periodo + '"] + span').click();
        if (!pago) await escolherModo('teste');
        assert.equal(new URL(pagina.url()).searchParams.get('modalidade'), pago ? 'assinatura' : null);
        if (pago) assert.match(await resumo.innerText(), /12× de R\$\s*105,00 \(total anual de R\$\s*1\.260,00\)/);
        else await conferirTeste(pagina, produto, 9);
        await enviarAoProduto('terceiro', periodo, modalidade);

        await pagina.goto(href.href);
        await pronto.waitFor();
        await pagina.reload();
        await pronto.waitFor();
        await preencher(form);
        oferta = {...oferta, dias:5, revisao:12, planos: oferta.planos.map(p => ({...p, mensalEmCentavos: p.mensalEmCentavos + 1500}))};
        await enviar.click();
        await aviso.filter({hasText: /mudou|atualizad/i}).waitFor();
        assert.equal(recebidos.length, 1);
        if (pago) assert.match(await resumo.innerText(), /12× de R\$\s*116,25 \(total anual de R\$\s*1\.395,00\)/);
        else await conferirTeste(pagina, produto, 5);
        await conferirDados(form);
        falhar = true;
        await enviar.click();
        await tentar.waitFor();
        assert(await enviar.isDisabled());
        assert.equal(await form.locator('.cadastro-grade input').count(), 0);
        assert.equal((await resumo.textContent()).trim(), '');
        await conferirDados(form);
        oferta = {...oferta, revisao:13, descontoAnual:0, planos: []};
        falhar = false;
        await tentar.click();
        await aviso.filter({hasText: /dispon[ií]ve|indispon[ií]ve/i}).waitFor();
        assert(await enviar.isDisabled());
        assert(await tentar.isVisible());
        assert.equal(recebidos.length, 1);

        oferta = {...oferta, revisao:14, planos: ofertaFicticia(produto).planos.slice(0, 1)};
        await tentar.click();
        if (pago) {
            await aviso.filter({hasText: /plano escolhido saiu/i}).waitFor();
            assert(await enviar.isDisabled());
            assert.equal(new URL(pagina.url()).searchParams.get('plano'), 'terceiro');
            await pagina.reload();
            await aviso.filter({hasText: /plano escolhido saiu/i}).waitFor();
            assert(await enviar.isDisabled());
            assert.equal(await form.locator('[name="plano"]:checked').count(), 0);
            await escolherModo('teste');
            await pronto.waitFor();
            await conferirTeste(pagina, produto, 5);
            await escolherModo('assinatura');
            await aviso.filter({hasText: /plano escolhido saiu/i}).waitFor();
            assert(await enviar.isDisabled());
            assert.equal(await form.locator('.cadastro-periodos small').isVisible(), false);
            await form.locator('.cadastro-plano').click();
            await preencher(form);
        } else {
            await pronto.waitFor();
            await conferirTeste(pagina, produto, 5);
            await conferirDados(form);
        }
        await enviarAoProduto('primeiro', periodo, modalidade);

        if (pago) {
            oferta = {...oferta, descontoAnual:100};
            await abrir('?modalidade=assinatura');
            await pronto.waitFor();
            assert.match(await resumo.innerText(), /12× de R\$\s*0,00.*sem cobrança neste período/);
            await form.locator('[name="periodo"][value="mensal"] + span').click();
            assert.match(await resumo.innerText(), /confirmação do pagamento/);
            oferta = {...oferta, revisao:15, planos: oferta.planos.map(p => ({...p, mensalEmCentavos:0}))};
            await pagina.reload();
            await pronto.waitFor();
            assert.match(await resumo.innerText(), /R\$\s*0,00 por mês.*sem cobrança neste período/);
        } else {
            await abrir();
            await pronto.waitFor();
            await pagina.reload();
            await pronto.waitFor();
            await conferirTeste(pagina, produto, 5);
            await preencher(form);
            await enviarAoProduto('primeiro', 'anual', 'teste');
        }
        assert(metodos.length >= 6 && metodos.every(metodo => metodo === 'GET'));
        console.log(produto, modalidade, largura, 'px — apresentação, acessibilidade, revisão, recuperação e envio conferidos.');
    } finally {
        liberarModelo();
        await pagina.close();
    }
}

const navegador = await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL || 'chrome'});
try {
    for (const produto of ['barber', 'book']) {
        for (const largura of [1280, 390]) {
            for (const modalidade of ['teste', 'assinatura']) await conferir(navegador, produto, largura, modalidade);
        }
    }
} finally {
    await navegador.close();
}
