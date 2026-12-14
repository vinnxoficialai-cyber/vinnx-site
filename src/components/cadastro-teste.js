import './sem-clique-direito.js';
import { buscarOferta, mostrarCondicoes, parcelas, parcelaAnual, preencherLimites, preco } from '../data/planos-produto.js';
import { iniciarConfiguracaoTeste } from './configuracao-teste.js';
import { erroCelular, erroEmail, erroNomeEmpresa, erroNomePessoa } from './validacao-cadastro.js';
import { irAoErro, marcarErro, mostraErro } from './erros-dos-campos.js';

const pagina = document.querySelector('.cadastro-teste');
const produto = pagina.dataset.produto;
const form = pagina.querySelector('form');
const campos = form.elements;
const opcoes = form.querySelector('[data-opcoes-assinatura]');
const painel = opcoes.content.firstElementChild.cloneNode(true);
const grade = painel.querySelector('.cadastro-grade');
const modelo = painel.querySelector('template');
const modalidades = form.querySelector('.cadastro-modalidade');
const dados = form.querySelector('.cadastro-dados');
const mensagem = form.querySelector('[data-oferta-status]');
const tentar = form.querySelector('[data-oferta-repetir]');
const resumo = form.querySelector('.cadastro-resumo');
const botao = form.querySelector('button[type="submit"]');
const voltar = document.querySelector('[data-voltar-produto]');
const inicioProduto = voltar.getAttribute('href');
let oferta = null;
let codigo = '';
let periodo = 'anual';
let ofertaAlterada = false;
let geracao = 0;
let configuracaoEnvio = null;
const assistente = iniciarConfiguracaoTeste(pagina, (empresa, configuracao) => avancar({empresa, configuracao}));
assistente.restaurarContato();

function assinando() {
    return campos.modalidade.value === 'assinatura';
}

function escolha() {
    const plano = oferta?.planos.find(item => item.codigo === codigo);
    // A ativação nativa do teste usa a oferta de origem ou o primeiro plano vigente.
    return assinando() ? plano : plano || oferta?.planos[0];
}

function atualizarUrl() {
    const url = new URL(location.href);
    if (assinando()) url.searchParams.set('modalidade', 'assinatura');
    else url.searchParams.delete('modalidade');
    if (oferta) {
        if (codigo) url.searchParams.set('plano', codigo);
        url.searchParams.set('periodo', periodo);
        url.searchParams.set('revisao', oferta.revisao);
    }
    history.replaceState(history.state, '', url);
}

function atualizarValores() {
    const selecionado = escolha();
    botao.disabled = !selecionado;
    resumo.hidden = !assinando() || !oferta;
    resumo.textContent = '';
    if (resumo.hidden) return;
    const anual = periodo === 'anual';
    for (const [i, item] of oferta.planos.entries()) {
        const el = grade.children[i];
        const parcela = parcelaAnual(item, oferta.descontoAnual);
        el.querySelector('[data-prefixo]').textContent = anual ? parcelas + '× de ' : '';
        el.querySelector('strong').textContent = preco(anual ? parcela : item.mensalEmCentavos);
        el.querySelector('[data-sufixo]').textContent = anual ? '' : ' / mês';
        const total = el.querySelector('.cadastro-total');
        total.textContent = anual ? 'Total anual de ' + preco(parcela * parcelas) : '';
        total.hidden = !anual;
    }
    if (!selecionado) return;
    const valor = anual ? parcelaAnual(selecionado, oferta.descontoAnual) : selecionado.mensalEmCentavos;
    const cobranca = anual ? parcelas + '× de ' + preco(valor) + ' (total anual de ' + preco(parcelas * valor) + ')' : preco(valor) + ' por mês';
    const confirmacao = valor === 0 ? 'Confirme a assinatura sem cobrança neste período.'
        : 'A assinatura é ativada após a confirmação do pagamento.';
    resumo.textContent = 'VINNX ' + produto + ' ' + selecionado.nome + ' · ' + cobranca + '. ' + confirmacao;
}

function montarOpcoes() {
    grade.replaceChildren(...oferta.planos.map((plano, i) => {
        const card = modelo.content.firstElementChild.cloneNode(true);
        const radio = card.querySelector('input');
        radio.value = plano.codigo;
        radio.checked = plano.codigo === codigo;
        const titulo = card.querySelector('h3');
        titulo.textContent = plano.nome;
        titulo.id = 'plano-' + i;
        radio.setAttribute('aria-labelledby', titulo.id);
        const limites = card.querySelector('ul');
        preencherLimites(limites, plano.limites);
        limites.id = 'detalhes-' + i;
        card.querySelector('.cadastro-preco').id = 'preco-' + i;
        card.querySelector('.cadastro-total').id = 'total-' + i;
        radio.setAttribute('aria-describedby', limites.id + ' preco-' + i + ' total-' + i);
        return card;
    }));
    opcoes.after(painel);
    campos.periodo.value = periodo;
}

function avisoOferta() {
    if (!oferta.planos.length) return assinando() ? 'Nenhum plano disponível no momento.' : 'O teste grátis está indisponível no momento.';
    if (assinando() && !escolha()) return 'O plano escolhido saiu da oferta. Escolha outro para continuar.';
    if (!ofertaAlterada) return '';
    return assinando() ? 'A oferta mudou. Confira as condições atualizadas antes de continuar.'
        : 'As condições do teste foram atualizadas. Confira o prazo antes de continuar.';
}

function atualizarModalidade() {
    const assinatura = assinando();
    pagina.dataset.modalidade = assinatura ? 'assinatura' : 'teste';
    const titulo = assinatura ? 'Assine o ' + produto + ' e escolha seu plano' : 'Comece seu teste grátis do ' + produto;
    pagina.querySelector('h1').textContent = titulo;
    document.title = titulo + ' | VINNX';
    voltar.href = inicioProduto + (assinatura ? '#planos' : '');
    // O link de voltar é a própria marca (30/11/2026): só o destino e o rótulo acessível mudam.
    voltar.setAttribute('aria-label', assinatura ? 'VINNX ' + produto + ', voltar aos planos' : 'VINNX ' + produto + ', página inicial');
    pagina.querySelector('[data-intro-teste]').hidden = assinatura;
    pagina.querySelector('[data-intro-assinatura]').hidden = !assinatura;
    form.querySelector('.cadastro-aviso').textContent = assinatura
        ? 'Na próxima etapa, confira os dados da sua conta no ' + produto + '.'
        : 'Na próxima etapa, configure sua ' + (produto === 'Book' ? 'clínica' : 'barbearia') + '.';
    botao.textContent = assinatura ? 'Continuar para assinatura' : 'Começar teste grátis';
    if (assinatura && oferta?.planos.length) montarOpcoes();
    else {
        painel.remove();
        grade.replaceChildren();
    }
    if (oferta) mensagem.textContent = avisoOferta();
    mostrarCondicoes(oferta);
    atualizarValores();
    atualizarUrl();
}

function guardarLimiteDoPlano(plano) {
    pagina.dataset.limiteProfissionais = String(plano.limites.find(l => l.chave === 'profissionais')?.valor ?? 1);
}
function aplicarOferta(nova, alterada) {
    oferta = nova;
    if (!codigo) codigo = nova.planos[0]?.codigo || '';
    ofertaAlterada = alterada;
    tentar.hidden = nova.planos.length > 0;
    atualizarModalidade();
}

function falha() {
    oferta = null;
    atualizarModalidade();
    mensagem.textContent = 'Não foi possível conferir a oferta. Seus dados continuam neste formulário.';
    tentar.hidden = false;
}

async function carregar() {
    const id = ++geracao;
    const url = new URL(location.href);
    codigo = url.searchParams.get('plano') || '';
    periodo = url.searchParams.get('periodo') === 'mensal' ? 'mensal' : 'anual';
    // 08/12/2026 (dono: "deixar só os sete dias gratis"): o cadastro é sempre o teste. Um link antigo com
    // `modalidade=assinatura` abre o teste grátis, com o plano e o período dele.
    campos.modalidade.checked = true;
    oferta = null;
    modalidades.disabled = dados.disabled = painel.disabled = false;
    tentar.hidden = true;
    mensagem.textContent = 'Carregando…';
    atualizarModalidade();
    try {
        const [nova] = await Promise.all([buscarOferta(produto.toLowerCase()), assistente.prepararUnidade()]);
        if (id !== geracao) return;
        aplicarOferta(nova, url.searchParams.has('revisao') && url.searchParams.get('revisao') !== String(nova.revisao));
        // O limite de profissionais do plano também na retomada (01/12/2026): sem ele, o rascunho retomado ficava com 1.
        if (!assinando() && escolha() && !ofertaAlterada) { guardarLimiteDoPlano(escolha()); assistente.retomar(); }
        else if (history.state?.configurando) assistente.voltarAoCadastro();
    } catch {
        if (id === geracao) {
            if (history.state?.configurando) assistente.voltarAoCadastro();
            falha();
        }
    }
}

form.addEventListener('change', e => {
    if (e.target.name === 'modalidade') {
        atualizarModalidade();
    } else if (oferta && assinando() && (e.target.name === 'periodo' || e.target.name === 'plano')) {
        if (e.target.name === 'periodo') periodo = e.target.value;
        else codigo = e.target.value;
        mensagem.textContent = avisoOferta();
        atualizarValores();
        atualizarUrl();
    }
});
form.addEventListener('formdata', e => {
    if (e.formData.get('modalidade') !== 'teste') return;
    e.formData.delete('modalidade');
    const plano = escolha();
    if (plano) {
        e.formData.set('plano', plano.codigo);
        e.formData.set('periodo', periodo);
    }
    if (configuracaoEnvio) {
        e.formData.set('empresa', configuracaoEnvio.empresa);
        e.formData.set('configuracao', JSON.stringify(configuracaoEnvio.configuracao));
    }
});
// Cada campo tem a sua regra (30/11/2026; dono: "não pode aceitar qualquer coisa digitada no cadastro"): o erro aparece
// embaixo do campo quando a pessoa sai dele, some assim que ela corrige e impede seguir (src/components/validacao-cadastro.js).
const regrasDoContato = {
    nome: v => erroNomePessoa(v),
    email: v => erroEmail(v),
    empresa: v => erroNomeEmpresa(v, {vazio: 'Informe o nome da ' + (produto === 'Book' ? 'clínica' : 'barbearia') + '.'}),
    telefone: v => erroCelular(v),
};
function conferirContato(campo, mostrar = true) {
    marcarErro(campo, regrasDoContato[campo.name](campo.value), {mostrar});
    return campo.validity.valid;
}
function contatoValido() {
    const errados = Object.keys(regrasDoContato).map(nome => campos[nome]).filter(campo => !conferirContato(campo));
    if (errados.length) irAoErro(errados[0]);
    return !errados.length;
}
form.noValidate = true;
form.addEventListener('input', ({target}) => { if (regrasDoContato[target.name] && mostraErro(target)) conferirContato(target); });
form.addEventListener('focusout', ({target}) => {
    if (regrasDoContato[target.name] && (target.value.trim() || mostraErro(target))) conferirContato(target);
});
form.addEventListener('submit', e => {
    e.preventDefault();
    avancar();
});

async function avancar(configuracao = null) {
    const selecionado = escolha();
    if (!selecionado || botao.disabled) return;
    if (!contatoValido()) {
        // Um rascunho antigo pode trazer um contato que as regras novas recusam: volta ao cadastro para corrigir.
        if (configuracao) {
            assistente.voltarAoCadastro();
            contatoValido();
            throw new Error('Confira os dados do cadastro para continuar.');
        }
        return;
    }
    const id = ++geracao;
    const revisao = String(oferta.revisao);
    botao.disabled = painel.disabled = dados.disabled = modalidades.disabled = true;
    mensagem.textContent = 'Conferindo a oferta…';
    try {
        const nova = await buscarOferta(produto.toLowerCase());
        if (id !== geracao) return;
        if (configuracao && !assistente.aberto()) {
            mensagem.textContent = '';
            botao.disabled = false;
            return;
        }
        const revisado = nova.planos.find(item => item.codigo === selecionado.codigo);
        const limites = plano => plano.limites.map(limite => [limite.chave, limite.rotulo, limite.valor]);
        if (String(nova.revisao) !== revisao || nova.dias !== oferta.dias || nova.descontoAnual !== oferta.descontoAnual
            || !revisado || revisado.nome !== selecionado.nome || revisado.mensalEmCentavos !== selecionado.mensalEmCentavos
            || JSON.stringify(limites(revisado)) !== JSON.stringify(limites(selecionado))) {
            aplicarOferta(nova, true);
            if (configuracao) assistente.voltarAoCadastro();
            return;
        }
        campos.revisao.value = revisao;
        painel.disabled = dados.disabled = modalidades.disabled = false;
        if (!assinando() && !configuracao) {
            mensagem.textContent = '';
            botao.disabled = false;
            guardarLimiteDoPlano(selecionado);
            assistente.abrir();
            return;
        }
        mensagem.textContent = 'Abrindo o cadastro do ' + produto + '…';
        configuracaoEnvio = configuracao;
        try { form.submit(); }
        finally { configuracaoEnvio = null; }
    } catch {
        if (id === geracao) {
            if (configuracao) {
                botao.disabled = false;
                throw new Error('Não foi possível conferir a oferta. Tente novamente para conectar o WhatsApp.');
            }
            falha();
        }
    } finally {
        if (id === geracao) painel.disabled = dados.disabled = modalidades.disabled = false;
    }
}

tentar.addEventListener('click', carregar);
window.addEventListener('pageshow', e => { if (e.persisted) carregar(); });
carregar();
