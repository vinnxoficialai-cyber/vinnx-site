import { erroNomeDoItem } from './validacao-cadastro.js';

const maximoItens = 50;
const normalizarNome = valor => valor.trim().toLocaleLowerCase('pt-BR');
const dinheiro = new Intl.NumberFormat('pt-BR', { useGrouping: false, minimumFractionDigits: 2, maximumFractionDigits: 2 });
const precoParaCampo = centavos => centavos == null ? '' : dinheiro.format(centavos / 100);
function campoDeMinutos(seletor) {
    return seletor.value === 'outra' ? seletor.closest('.catalogo-tempo').querySelector('[data-duracao-livre]') : seletor;
}
function definirMinutos(seletor, valor) {
    const texto = valor == null ? '' : String(valor);
    const livre = seletor.closest('.catalogo-tempo').querySelector('[data-duracao-livre]');
    if (duracaoValida(Number(texto)) && !Array.from(seletor.options).some(opcao => opcao.value === texto)) {
        const antes = Array.from(seletor.options).find(opcao => opcao.value === 'outra' || Number(opcao.value) > Number(texto));
        seletor.add(new Option(texto + ' min', texto), antes || null);
    }
    seletor.value = duracaoValida(Number(texto)) ? texto : 'outra';
    livre.value = texto;
    livre.hidden = seletor.value !== 'outra';
}
const precoValido = valor => Number.isInteger(valor) && valor >= 0 && valor <= 9999999;
const duracaoValida = valor => Number.isInteger(valor) && valor >= 5 && valor <= 720;

function lerPreco(texto) {
    const digitos = String(texto ?? '').replace(/\D/g, '');
    return digitos ? Number(digitos) : null;
}

function precoDoRascunhoAntigo(valor) {
    const texto = String(valor ?? '').trim();
    if (!texto) return null;
    const agrupaMilhares = /^\d{1,3}(?:\.\d{3})+$/.test(texto);
    const reais = Number(texto.includes(',') || agrupaMilhares ? texto.replace(/\./g, '').replace(',', '.') : texto);
    return Math.round(reais * 100);
}

function aplicarMascara(campo) {
    const digitos = campo.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 7);
    campo.value = precoParaCampo(lerPreco(digitos));
    campo.setSelectionRange(campo.value.length, campo.value.length);
}

export function iniciarCatalogoConfiguracao(raiz, { produto, aoAlterar }) {
    const buscar = seletor => raiz.querySelector(seletor);
    const singular = produto.toLowerCase() === 'book' ? 'procedimento' : 'serviço';
    const grupos = ['simples', 'combos'].map(chave => ({
        secao: buscar('[data-grupo-' + chave + ']'), lista: buscar('[data-lista-' + chave + ']'),
    }));
    const modelo = buscar('[data-linha-modelo]');
    const formulario = buscar('[data-editor]');
    const nome = formulario.querySelector('[data-nome-servico]');
    const preco = formulario.querySelector('[data-preco-servico]');
    const duracao = formulario.querySelector('[data-duracao-servico]');
    const abrirServico = buscar('[data-adicionar-servico]');
    const comoCombo = buscar('[data-tipo-combo]');
    const confirmar = buscar('[data-confirmar-servico]');
    const aviso = buscar('[data-aviso-catalogo]');
    let itens = [];
    let editor = null;
    let sequencia = 0;
    let modeloAplicado = false;
    let selecaoInicialAplicada = false;
    let invocador;
    // 27/11 (dono: "quando eu apertar no icone de editar eu não quero que desça para editar, quero que edita na mesma
    // linha"): o nome do item vira campo na própria linha (preço e duração já eram). {id, valor} do item em edição.
    let emLinha = null;

    function novoId() {
        let id;
        do { id = 'item-' + (++sequencia); } while (itens.some(item => item.id === id));
        return id;
    }
    function alterado() {
        aviso.textContent = '';
        aoAlterar();
    }
    function focarLinha(id, acao = '[data-selecionar]') {
        const linha = [...raiz.querySelectorAll('[data-servico]')].find(el => el.dataset.id === id);
        (linha?.querySelector(acao) || abrirServico).focus();
    }
    function desenharLinha(item) {
        const linha = modelo.content.firstElementChild.cloneNode(true);
        const selecionar = linha.querySelector('[data-selecionar]');
        const p = linha.querySelector('[data-preco-servico]');
        const d = linha.querySelector('[data-duracao-servico]');
        linha.dataset.id = item.id;
        selecionar.checked = item.ativo;
        linha.querySelector('[data-nome-linha]').textContent = item.nome;
        linha.querySelector('[data-rotulo-preco]').textContent = 'Preço de ' + item.nome + ' em reais';
        linha.querySelector('[data-rotulo-duracao]').textContent = 'Duração de ' + item.nome + ' em minutos';
        p.value = precoParaCampo(item.precoCentavos);
        definirMinutos(d, item.duracaoMinutos);
        linha.querySelector('[data-acoes-linha]').hidden = false;
        linha.querySelector('[data-excluir-servico]').setAttribute('aria-label', 'Excluir ' + item.nome);
        mostrarNomeNaLinha(linha, item, emLinha?.id === item.id);
        return linha;
    }
    const linhaDe = id => [...raiz.querySelectorAll('[data-servico]')].find(el => el.dataset.id === id);
    // O nome como texto, ou como campo (em edição): o lápis vira o ✓ de salvar.
    function mostrarNomeNaLinha(linha, item, editando) {
        const campo = linha.querySelector('[data-nome-edicao]');
        const botao = linha.querySelector('[data-editar]');
        linha.querySelector('[data-nome-linha]').textContent = item.nome;
        linha.querySelector('[data-nome-linha]').hidden = editando;
        campo.hidden = !editando;
        campo.setAttribute('aria-label', 'Nome de ' + item.nome);
        if (editando) campo.value = emLinha.valor;
        botao.querySelector('[data-icone-editar]').hidden = editando;
        botao.querySelector('[data-icone-salvar]').hidden = !editando;
        botao.title = editando ? 'Salvar' : 'Editar';
        botao.setAttribute('aria-label', (editando ? 'Salvar o nome de ' : 'Editar ') + item.nome);
        linha.toggleAttribute('data-editando', editando);
    }
    function abrirNaLinha(item) {
        if (emLinha && emLinha.id !== item.id && !confirmarNaLinha()) return null;
        emLinha = {id:item.id, valor:item.nome};
        const linha = linhaDe(item.id);
        mostrarNomeNaLinha(linha, item, true);
        const campo = linha.querySelector('[data-nome-edicao]');
        campo.focus();
        campo.select();
        return campo;
    }
    function fecharNaLinha(item, focar) {
        emLinha = null;
        const linha = linhaDe(item.id);
        if (linha) {
            mostrarNomeNaLinha(linha, item, false);
            linha.querySelector('[data-rotulo-preco]').textContent = 'Preço de ' + item.nome + ' em reais';
            linha.querySelector('[data-rotulo-duracao]').textContent = 'Duração de ' + item.nome + ' em minutos';
            linha.querySelector('[data-excluir-servico]').setAttribute('aria-label', 'Excluir ' + item.nome);
        }
        if (focar) focarLinha(item.id, '[data-editar]');
    }
    // Salva o nome em edição. `aoSair`: a pessoa clicou fora -- nome inválido volta ao anterior, sem prender o foco.
    function confirmarNaLinha({focar = false, aoSair = false} = {}) {
        if (!emLinha) return true;
        const item = itens.find(i => i.id === emLinha.id);
        if (!item) { emLinha = null; return true; }
        const campo = linhaDe(item.id)?.querySelector('[data-nome-edicao]');
        const titulo = (campo ? campo.value : emLinha.valor).trim();
        const erro = erroNomeDoItem(titulo) || (itens.some(i => i.id !== item.id && normalizarNome(i.nome) === normalizarNome(titulo)) ? 'Já existe um item com esse nome. Escolha outro.' : '');
        if (erro) {
            if (aoSair || !campo) { fecharNaLinha(item, false); return true; }
            return erroCampo(campo, erro);
        }
        const mudou = item.nome !== titulo;
        item.nome = titulo;
        fecharNaLinha(item, focar);
        if (mudou) alterado();
        return true;
    }
    function desenhar() {
        for (let i = 0; i < 2; i++) {
            const lista = itens.filter(item => i === 0 ? item.tipo !== 'combo' : item.tipo === 'combo');
            grupos[i].lista.replaceChildren(...lista.map(item => desenharLinha(item)));
            grupos[i].secao.hidden = !lista.length;
        }
        const vazio = buscar('[data-vazio]');
        vazio.textContent = modeloAplicado && !itens.length ? 'Adicione um ' + singular + ' para continuar.' : '';
        vazio.hidden = !vazio.textContent;
        abrirServico.disabled = !modeloAplicado || itens.length >= maximoItens;
    }
    function mostrarEditor() {
        formulario.hidden = !editor;
        abrirServico.parentElement.hidden = Boolean(editor);
        abrirServico.setAttribute('aria-expanded', String(Boolean(editor && !editor.id)));
        if (!editor) return;
        const descricao = editor.tipo === 'combo' ? 'combo' : singular;
        buscar('[data-titulo-editor]').textContent = editor.id ? 'Editar ' + descricao : 'Novo ' + descricao + ' personalizado';
        buscar('[data-rotulo-nome]').textContent = 'Nome do ' + descricao;
        confirmar.textContent = editor.id ? 'Salvar alterações' : 'Adicionar';
        nome.value = editor.nome;
        preco.value = editor.preco;
        definirMinutos(duracao, editor.duracao);
        buscar('[data-opcao-combo]').hidden = Boolean(editor.id);
        comoCombo.checked = editor.tipo === 'combo';
        for (const campo of [nome, preco, duracao]) campo.setCustomValidity('');
    }
    function abrirEditor(tipo, item, botao) {
        if (editor) {
            aviso.textContent = 'Salve ou cancele a edição em andamento.';
            nome.focus();
            return;
        }
        if (!item && itens.length >= maximoItens) return;
        invocador = botao;
        editor = {id:item?.id ?? null, tipo, nome:item?.nome ?? '', preco:precoParaCampo(item ? item.precoCentavos : 0), duracao:String(item?.duracaoMinutos ?? 30)};
        mostrarEditor();
        nome.focus();
        alterado();
    }
    function fecharEditor() {
        const id = editor?.id;
        const botao = invocador || abrirServico;
        invocador = undefined;
        editor = null;
        mostrarEditor();
        if (id) focarLinha(id, '[data-editar]');
        else botao.focus();
        alterado();
    }
    function erroCampo(campo, mensagem) {
        campo.setCustomValidity(mensagem);
        campo.focus();
        campo.reportValidity();
        return false;
    }
    function confirmarEditor() {
        if (!editor) return false;
        const titulo = nome.value.trim();
        const cents = lerPreco(preco.value);
        const min = Number(campoDeMinutos(duracao).value);
        // 30/11/2026: o nome do item precisa ter letras (validacao-cadastro.js).
        if (erroNomeDoItem(titulo)) return erroCampo(nome, erroNomeDoItem(titulo));
        if (itens.some(i => i.id !== editor.id && normalizarNome(i.nome) === normalizarNome(titulo))) {
            return erroCampo(nome, 'Já existe um item com esse nome. Escolha outro.');
        }
        if (!precoValido(cents)) return erroCampo(preco, 'Informe o preço, mesmo que seja zero.');
        if (!duracaoValida(min)) return erroCampo(campoDeMinutos(duracao), 'Informe uma duração de 5 a 720 minutos.');
        let item = itens.find(i => i.id === editor.id);
        if (!item) {
            if (itens.length >= maximoItens) return erroCampo(nome, 'O limite é de 50 itens. Remova um item para adicionar outro.');
            item = {id:novoId(), tipo:editor.tipo, ativo:true};
            itens.push(item);
        }
        Object.assign(item, {nome:titulo, precoCentavos:cents, duracaoMinutos:min});
        editor = null;
        invocador = undefined;
        desenhar();
        mostrarEditor();
        focarLinha(item.id);
        alterado();
        return true;
    }
    function restaurar(dados) {
        const salvos = Array.isArray(dados) ? dados : dados?.itens;
        modeloAplicado = dados?.modeloAplicado === true;
        selecaoInicialAplicada = dados?.selecaoInicialAplicada === true;
        let pendente = dados?.editor;
        itens = [];
        for (const s of Array.isArray(salvos) ? salvos.slice(0, maximoItens) : []) {
            if (!s || typeof s !== 'object') continue;
            const titulo = typeof s.nome === 'string' ? s.nome.trim().slice(0, 80) : '';
            if (!titulo) {
                if (!pendente && (s.preco || (s.duracao && String(s.duracao) !== '30'))) {
                    const valor = precoDoRascunhoAntigo(s.preco);
                    pendente = {id:null, tipo:'procedimento', nome:'', preco:precoValido(valor) ? precoParaCampo(valor) : '', duracao:s.duracao || '30'};
                }
                continue;
            }
            const temPreco = Object.hasOwn(s, 'precoCentavos');
            const valor = temPreco ? s.precoCentavos : precoDoRascunhoAntigo(s.preco);
            const tempo = Object.hasOwn(s, 'duracaoMinutos') ? s.duracaoMinutos : Number(s.duracao);
            itens.push({id:typeof s.id === 'string' && s.id && !itens.some(i => i.id === s.id) ? s.id : novoId(),
                nome:titulo, tipo:s.tipo === 'combo' ? 'combo' : 'procedimento', ativo:s.ativo !== false,
                precoCentavos:precoValido(valor) ? valor : null, duracaoMinutos:Number.isFinite(tempo) ? tempo : null,
            });
        }
        // A edição de um item que JÁ existe é na própria linha desde 27/11; um rascunho de antes disso pode trazer o quadro
        // "Editar serviço" aberto. Ele não volta (30/11/2026; dono: "pode remover essa parte"): o item segue na lista como
        // estava, e o lápis edita na linha. Só o quadro de um item NOVO ainda não adicionado é restaurado.
        if (pendente && typeof pendente === 'object' && pendente.id) pendente = null;
        editor = pendente && typeof pendente === 'object' ? {
            id:null, tipo:pendente.tipo === 'combo' ? 'combo' : 'procedimento',
            nome:String(pendente.nome ?? '').slice(0, 80), preco:String(pendente.preco ?? '').slice(0, 12),
            duracao:String(pendente.duracao ?? '').slice(0, 5),
        } : null;
        invocador = undefined;
        desenhar(); mostrarEditor();
        aviso.textContent = '';
    }
    // As propostas entram uma vez por cadastro e os itens excluídos não ressurgem.
    // A seleção fica preservada após a inicialização abaixo.
    function aplicarModelo(modelo) {
        if (modeloAplicado) {
            if (selecaoInicialAplicada) return false;
            // Fichas antigas podiam receber o modelo inteiro desmarcado.
            // O padrão é aplicado uma vez e as próximas escolhas ficam salvas.
            if (itens.length && itens.every(item => !item.ativo)) {
                for (const item of itens) item.ativo = true;
            }
            selecaoInicialAplicada = true;
            desenhar();
            return true;
        }
        if (!Array.isArray(modelo) || !modelo.length || modelo.some(item =>
            typeof item?.id !== 'string' || !item.nome?.trim() || !precoValido(item.precoCentavos)
            || !duracaoValida(item.duracaoMinutos) || !['procedimento','combo'].includes(item.tipo))) {
            throw new Error('Catálogo inicial indisponível.');
        }
        const nomes = new Set(itens.map(item => normalizarNome(item.nome)));
        for (const item of modelo) {
            if (itens.length >= maximoItens) break;
            const nome = normalizarNome(item.nome);
            if (nomes.has(nome) || itens.some(salvo => salvo.id === item.id)) continue;
            itens.push({...item, ativo:true});
            nomes.add(nome);
        }
        modeloAplicado = true;
        selecaoInicialAplicada = true;
        desenhar();
        return true;
    }
    function payload() {
        return itens.map(({nome, precoCentavos, duracaoMinutos, tipo, ativo}) => ({nome, precoCentavos, duracaoMinutos, tipo, ativo}));
    }
    function rascunho() {
        return {modeloAplicado, selecaoInicialAplicada, itens:itens.map(item => ({...item})), editor:editor ? {...editor} : null};
    }
    function validar() {
        if (!confirmarNaLinha()) return false;
        const semPrecoNovo = !preco.value.trim() || lerPreco(preco.value) === 0;
        if (editor && !editor.id && !nome.value.trim() && semPrecoNovo
            && Number(campoDeMinutos(duracao).value) === 30 && !comoCombo.checked) fecharEditor();
        if (editor) {
            aviso.textContent = 'Adicione ou salve o item em edição, ou cancele para continuar.';
            nome.focus();
            return false;
        }
        if (!itens.some(i => i.ativo)) {
            aviso.textContent = 'Selecione pelo menos um item para continuar.';
            if (itens.length) focarLinha(itens[0].id);
            else abrirServico.focus();
            return false;
        }
        const linhas = [...raiz.querySelectorAll('[data-servico]')];
        const nomes = new Set();
        for (const item of itens) {
            const linha = linhas.find(el => el.dataset.id === item.id);
            const chave = normalizarNome(item.nome);
            if (nomes.has(chave)) {
                const campo = abrirNaLinha(item);
                return campo ? erroCampo(campo, 'Já existe um item com esse nome. Escolha outro.') : false;
            }
            nomes.add(chave);
            if (!precoValido(item.precoCentavos)) return erroCampo(linha.querySelector('[data-preco-servico]'), 'Informe o preço, mesmo que seja zero.');
            if (!duracaoValida(item.duracaoMinutos)) return erroCampo(campoDeMinutos(linha.querySelector('[data-duracao-servico]')), 'Informe uma duração de 5 a 720 minutos.');
        }
        return true;
    }
    abrirServico.addEventListener('click', () => { if (confirmarNaLinha()) abrirEditor('procedimento', null, abrirServico); });
    comoCombo.addEventListener('change', () => {
        if (!editor || editor.id) return;
        editor.tipo = comoCombo.checked ? 'combo' : 'procedimento';
        mostrarEditor();
        alterado();
    });
    confirmar.addEventListener('click', confirmarEditor);
    buscar('[data-cancelar-servico]').addEventListener('click', fecharEditor);
    formulario.addEventListener('keydown', evento => {
        if (evento.key === 'Enter' && evento.target.matches('input')) { evento.preventDefault(); confirmarEditor(); }
        if (evento.key === 'Escape') { evento.preventDefault(); fecharEditor(); }
    });
    function atualizarCampo(target) {
        target.setCustomValidity('');
        if (target.matches('[data-preco-servico]')) aplicarMascara(target);
        if (formulario.contains(target) && editor) {
            Object.assign(editor, {nome:nome.value, preco:preco.value, duracao:campoDeMinutos(duracao).value});
        } else {
            const item = itens.find(i => i.id === target.closest('[data-servico]')?.dataset.id);
            if (!item) return;
            if (target.matches('[data-preco-servico]')) item.precoCentavos = lerPreco(target.value);
            else item.duracaoMinutos = target.value === '' ? null : Number(target.value);
        }
        alterado();
    }
    raiz.addEventListener('input', ({target}) => {
        if (target.matches('[data-nome-edicao]')) { target.setCustomValidity(''); if (emLinha) emLinha.valor = target.value; return; }
        if (target.matches('[data-nome-servico],[data-preco-servico],[data-duracao-livre]')) atualizarCampo(target);
    });
    raiz.addEventListener('change', ({target}) => {
        if (target.matches('[data-duracao-servico]')) {
            const livre = target.closest('.catalogo-tempo').querySelector('[data-duracao-livre]');
            livre.hidden = target.value !== 'outra';
            if (!livre.hidden) {
                livre.focus();
                livre.select();
            } else livre.value = target.value;
            atualizarCampo(campoDeMinutos(target));
        }
        if (target.matches('[data-selecionar]')) {
            const item = itens.find(i => i.id === target.closest('[data-servico]').dataset.id);
            if (item) { item.ativo = target.checked; selecaoInicialAplicada = true; alterado(); }
        }
    });
    raiz.addEventListener('click', ({target}) => {
        const botao = target.closest('[data-editar],[data-excluir-servico]');
        if (!botao) return;
        const item = itens.find(i => i.id === botao.closest('[data-servico]').dataset.id);
        if (!item) return;
        if (botao.matches('[data-editar]')) {
            if (emLinha?.id === item.id) confirmarNaLinha({focar:true});
            else abrirNaLinha(item);
            return;
        }
        const posicao = itens.indexOf(item);
        if (emLinha?.id === item.id) emLinha = null;
        itens.splice(posicao, 1);
        if (editor?.id === item.id) { editor = null; invocador = undefined; mostrarEditor(); }
        desenhar();
        if (itens.length) focarLinha(itens[Math.min(posicao,itens.length-1)].id);
        else abrirServico.focus();
        alterado();
    });
    // O nome na linha: Enter salva, Esc desfaz, clicar fora salva (o ✓ da própria linha salva pelo clique dele).
    raiz.addEventListener('keydown', evento => {
        if (!evento.target.matches('[data-nome-edicao]')) return;
        if (evento.key === 'Enter') { evento.preventDefault(); confirmarNaLinha({focar:true}); }
        if (evento.key === 'Escape') {
            evento.preventDefault();
            const item = itens.find(i => i.id === emLinha?.id);
            if (item) fecharNaLinha(item, true);
        }
    });
    raiz.addEventListener('focusout', ({target, relatedTarget}) => {
        if (!target.matches('[data-nome-edicao]') || !emLinha) return;
        if (relatedTarget && relatedTarget === target.closest('[data-servico]')?.querySelector('[data-editar]')) return;
        confirmarNaLinha({aoSair:true});
    });
    restaurar([]);
    return {restaurar, rascunho, payload, validar, aplicarModelo};
}
