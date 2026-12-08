import { paises, estados, fusos, maskCpf, maskCnpj, maskEin, isValidCpf, isValidCnpj, isValidEin, normalizeCnpj, documentDigits } from '../data/unidade-barber-regioes.js';
import { erroBairro, erroCapacidade, erroCidade, erroCodigoPostal, erroComplemento, erroDataAbertura, erroEmail, erroEstadoTexto,
    erroLogradouro, erroNomeCurto, erroNomeEmpresa, erroNomePessoa, erroNumeroEndereco, erroTelefone } from './validacao-cadastro.js';
import { irAoErro, marcarErro, mostraErro } from './erros-dos-campos.js';
import { buscarCep, cepCompleto } from './endereco-pelo-cep.js';

const formatos = {
    cpf: { mascara: maskCpf, valido: isValidCpf },
    cnpj: { mascara: maskCnpj, valido: isValidCnpj },
    ein: { mascara: maskEin, valido: isValidEin },
};
const porPais = new Map(paises.map(pais => [pais.iso, pais]));
const camposDaUnidade = ['tradeName','status','identityMode','country','number','complement','district','city','zip','email','operatingHours','timezone','openingDate'];
// 30/11/2026: sem a aba Inteligência. Um rascunho que parou nela volta à aba Dados (trocarAba).
const abas = ['dados','operacao','equipe'];

function rotulo(campo, texto) {
    campo.closest('label').querySelector('span').textContent = texto;
}
function visibilidade(campo, visivel) {
    campo.closest('label').hidden = !visivel;
    campo.disabled = !visivel;
}
function listar(select, entradas, escolhido) {
    select.replaceChildren(...entradas.map(([valor, texto]) => new Option(texto, valor)));
    if (entradas.some(([valor]) => valor === escolhido)) select.value = escolhido;
}
function tipoDoDocumento(pais, pessoa, escolhaUS) {
    if (pais === 'BR') return pessoa === 'individual' ? 'cpf' : 'cnpj';
    if (pais === 'US') return pessoa === 'individual' ? escolhaUS : 'ein';
    return 'none';
}

export function iniciarUnidadeBarber(form, { salvar, prepararImagem, ocupado, avisar, aoTrocarAba, validarExtra }) {
    const raiz = form.querySelector('[data-unidade-barber]');
    const grupo = seletor => raiz.querySelector(seletor);
    const campos = Object.fromEntries([...raiz.querySelectorAll('[data-u]')].map(el => [el.dataset.u, el]));
    const { negocio, endereco } = form.elements;
    const botoes = [...raiz.querySelectorAll('[role="tab"]')];
    const paineis = [...raiz.querySelectorAll('[role="tabpanel"]')];
    const blocoMapa = grupo('[data-mapa]');
    const mapa = grupo('[data-mapa-conteudo]');
    const documentoAnterior = grupo('[data-refazer-documento]');
    const notasAnteriores = grupo('[data-refazer-notas]');
    let aba = 'dados';
    let enderecoDoMapa = '';

    function trocarAba(nova, foco = false) {
        const anterior = aba;
        aba = abas.includes(nova) ? nova : 'dados';
        botoes.forEach((botao, i) => {
            const marcado = botao.dataset.abaUnidade === aba;
            botao.setAttribute('aria-selected', String(marcado));
            botao.tabIndex = marcado ? 0 : -1;
            paineis[i].hidden = !marcado;
            if (marcado && aba !== anterior) paineis[i].scrollTop = 0;
            if (marcado && foco) botao.focus();
        });
        if (aba !== anterior) raiz.closest('[data-etapa]').scrollTop = 0;
        aoTrocarAba();
    }
    function revelar(campo) {
        const painel = campo?.closest('[role="tabpanel"]');
        if (painel && raiz.contains(painel)) trocarAba(painel.id.slice('unidade-'.length));
    }
    botoes.forEach((botao, i) => {
        botao.addEventListener('click', () => { trocarAba(botao.dataset.abaUnidade); salvar(); });
        botao.addEventListener('keydown', evento => {
            const indice = {ArrowRight:(i+1)%abas.length,ArrowLeft:(i+abas.length-1)%abas.length, Home:0,End:abas.length-1}[evento.key];
            if (indice === undefined) return;
            evento.preventDefault();
            trocarAba(abas[indice], true); salvar();
        });
    });

    function identidade() {
        const propria = campos.identityMode.value === 'own';
        const secao = grupo('[data-titular-proprio]');
        secao.hidden = secao.disabled = !propria;
        const pessoa = campos.personType.value;
        const pais = campos.documentCountry.value;
        const tipo = tipoDoDocumento(pais, pessoa, campos.usType.value);
        rotulo(campos.legalName, pessoa === 'individual' ? 'Nome completo do titular' : 'Razão social');
        visibilidade(campos.usType, pais === 'US' && pessoa === 'individual');
        visibilidade(campos.document, Boolean(formatos[tipo]));
        grupo('[data-ajuda-cofre]').hidden = !['ssn','itin'].includes(tipo);
        if (formatos[tipo]) {
            rotulo(campos.document, tipo.toUpperCase()+' (opcional)');
            campos.document.inputMode = tipo === 'cnpj' ? 'text' : 'numeric';
            campos.document.maxLength = {cnpj:18,cpf:14,ein:10}[tipo];
        }
        return tipo;
    }
    function opcoesRegionais(estado = '', fuso = '') {
        const pais = campos.country.value;
        campos.state.required = pais === 'BR';
        const opcoesEstado = estados[pais];
        if (opcoesEstado) listar(campos.state, [['','Selecione'], ...opcoesEstado.map(v=>[v.code,v.code+' · '+v.name])], estado);
        campos.state.hidden = campos.state.disabled = !opcoesEstado;
        campos.stateText.hidden = campos.stateText.disabled = Boolean(opcoesEstado);
        campos.stateText.value = opcoesEstado ? '' : estado;
        grupo('[data-rotulo-estado]').textContent = pais === 'BR' ? 'UF' : 'Estado / província';
        rotulo(campos.zip, {BR:'CEP',US:'ZIP code'}[pais] || 'Código postal');
        campos.zip.inputMode = pais === 'BR' || pais === 'US' ? 'numeric' : 'text';
        campos.zip.placeholder = {BR:'00000-000',US:'00000'}[pais] || '';
        visibilidade(campos.district, pais === 'BR');
        listar(campos.timezone, (fusos[pais] || [{value:'UTC',label:'UTC'}]).map(v=>[v.value,v.label]), fuso);
    }
    function enderecoCompleto() {
        if (!endereco.value.trim() || !campos.city.value.trim()) return '';
        return [endereco.value, campos.number.value, campos.district.disabled ? '' : campos.district.value, campos.city.value,
            campos.state.disabled ? campos.stateText.value : campos.state.value, campos.zip.value, porPais.get(campos.country.value)?.nome]
            .map(v=>v?.trim()).filter(Boolean).join(', ');
    }
    // O mapa aparece SOZINHO assim que há logradouro e cidade (30/11/2026; dono: "Assim que eu colocar o endereça ja tem
    // que aparecer o mapa e nao esse ver endereço no mapa"; antes era o botão "Ver endereço no mapa"). Espera a pessoa
    // parar de digitar e só recarrega quando o endereço mudou.
    let esperaDoMapa = 0;
    function fecharMapa() {
        mapa.replaceChildren();
        mapa.hidden = true;
    }
    function mostrarMapa() {
        if (!enderecoDoMapa) { fecharMapa(); return; }
        if (mapa.querySelector('iframe')?.dataset.endereco === enderecoDoMapa) return;
        const frame = document.createElement('iframe');
        const url = new URL('https://maps.google.com/maps');
        url.search = new URLSearchParams({q:enderecoDoMapa,output:'embed'}).toString();
        frame.src = url.href;
        frame.dataset.endereco = enderecoDoMapa;
        frame.title = 'Mapa do endereço da unidade';
        frame.referrerPolicy = 'no-referrer';
        frame.loading = 'lazy';
        mapa.replaceChildren(frame);
        mapa.hidden = false;
    }
    function atualizarEndereco() {
        enderecoDoMapa = enderecoCompleto();
        blocoMapa.hidden = !enderecoDoMapa;
        clearTimeout(esperaDoMapa);
        if (!enderecoDoMapa) { fecharMapa(); return; }
        esperaDoMapa = setTimeout(mostrarMapa, 800);
    }

    // O CEP preenche o endereço (08/12/2026; dono: "quando colocar o cep da tem que prencher o a rua o estado"). Só no
    // Brasil, uma consulta por CEP; a resposta que chega depois de a pessoa mudar o CEP ou o país é descartada.
    const avisoDoCep = grupo('[data-cep-status]');
    let ultimoCep = '';
    let consultaDoCep = 0;
    function avisarCep(texto) {
        avisoDoCep.textContent = texto;
        avisoDoCep.hidden = !texto;
    }
    async function preencherPeloCep() {
        const cep = cepCompleto(campos.zip.value); // só é chamado com o país Brasil (o evento input, mais abaixo)
        if (!cep) { ultimoCep = ''; avisarCep(''); return; }
        if (cep === ultimoCep) return;
        ultimoCep = cep;
        const minha = ++consultaDoCep;
        avisarCep('Buscando o endereço do CEP…');
        const achado = await buscarCep(cep);
        if (minha !== consultaDoCep || cepCompleto(campos.zip.value) !== cep) return; // trocar o país limpa o CEP
        if (achado === 'nao-encontrado') { avisarCep('CEP não encontrado. Confira o número ou preencha o endereço.'); return; }
        if (!achado) { ultimoCep = ''; avisarCep(''); return; }
        if (achado.logradouro) endereco.value = achado.logradouro;
        if (achado.bairro) campos.district.value = achado.bairro;
        if (achado.cidade) campos.city.value = achado.cidade;
        if (achado.uf && [...campos.state.options].some(opcao => opcao.value === achado.uf)) campos.state.value = achado.uf;
        avisarCep(achado.logradouro ? 'Endereço preenchido pelo CEP. Confira e informe o número.'
            : 'Cidade e UF preenchidas pelo CEP. Informe a rua e o bairro.');
        for (const campo of [endereco, campos.district, campos.city, campos.state, campos.zip]) {
            if (campo.value.trim() || mostraErro(campo)) conferir(campo, true);
        }
        atualizarEndereco();
        salvar();
    }

    function mostrarEquipe() {
        const vinculado = campos.ownerLinked.checked;
        if (!vinculado) campos.ownerManager.checked = false;
        campos.manager.value = campos.ownerManager.checked ? 'owner' : '';
        grupo('[data-papel-equipe]').hidden = !vinculado;
        grupo('[data-equipe-contagem]').textContent = vinculado ? 'Na equipe' : 'Fora da equipe';
    }
    // 30/11/2026 (dono: "na primeira foto vamos remover oq que esta no quadrado"): saiu a "Imagem de capa" da unidade. A
    // imagem da tela do cliente agora é a "Logomarca ou vídeo da tela do cliente" (src/components/midia-cliente.js).
    raiz.addEventListener('change', ({target}) => {
        if (target === campos.country) {
            opcoesRegionais();
            campos.zip.value = '';
            campos.district.value = '';
            ultimoCep = '';
            avisarCep('');
        }
        if ([campos.identityMode,campos.documentCountry,campos.usType,campos.personType].includes(target)) {
            campos.document.value = '';
            documentoAnterior.hidden = true;
            identidade();
        }
        if (target === campos.manager) {
            campos.ownerManager.checked = campos.manager.value === 'owner';
            if (campos.ownerManager.checked) campos.ownerLinked.checked = true;
        }
        if ([campos.manager,campos.ownerManager,campos.ownerLinked].includes(target)) mostrarEquipe();
        atualizarEndereco();
        reconferirErros();
    });
    raiz.addEventListener('input', ({target}) => {
        if (target === campos.document) {
            const tipo = tipoDoDocumento(campos.documentCountry.value,campos.personType.value,campos.usType.value);
            if (formatos[tipo]) target.value = formatos[tipo].mascara(target.value);
            documentoAnterior.hidden = true;
        }
        if (target === campos.notes) notasAnteriores.hidden = true;
        if (target === campos.zip && campos.country.value === 'BR') {
            target.value = documentDigits(target.value).slice(0,8).replace(/^(\d{5})(\d+)/,'$1-$2');
            preencherPeloCep();
        }
        if (mostraErro(target)) conferir(target, true);
        else if (target.willValidate) target.setCustomValidity('');
        atualizarEndereco();
    });

    function telefone() {
        const valor = campos.phoneLocal.value.trim();
        if (!valor) return '';
        return '+' + porPais.get(campos.phoneCountry.value).ddi + documentDigits(valor);
    }
    function payload() {
        const dados = Object.fromEntries(camposDaUnidade.map(chave => [chave,campos[chave].value.trim()]));
        Object.assign(dados, {name:negocio.value.trim(), phone:telefone(), state:campos.state.hidden ? campos.stateText.value.trim() : campos.state.value,
            notes:campos.notes.value.trim(), ownerLinked:campos.ownerLinked.checked,
            ownerRole:campos.ownerLinked.checked ? 'manager' : 'member', ownerManager:campos.ownerLinked.checked && campos.ownerManager.checked});
        // 27/11: o status saiu da tela; a unidade do cadastro nasce Ativa, também vindo de um rascunho antigo.
        dados.status = 'active';
        if (campos.maxCapacity.value) dados.maxCapacity = Number(campos.maxCapacity.value);
        if (campos.district.disabled) dados.district = '';
        if (campos.identityMode.value === 'own') {
            const personType = campos.personType.value, documentCountry = campos.documentCountry.value;
            const documentType = tipoDoDocumento(documentCountry,personType,campos.usType.value);
            const raw = campos.document.value;
            dados.legalIdentity = {personType,documentCountry,documentType,name:campos.legalName.value.trim(),tradeName:campos.legalTradeName.value.trim(),
                document: documentType === 'cnpj' ? normalizeCnpj(raw) : formatos[documentType] ? documentDigits(raw) : ''};
        }
        return dados;
    }
    function rascunho(incluirPrivados = false) {
        const {notes, ...dados} = payload();
        const reverDocumento = Boolean((!incluirPrivados && dados.legalIdentity?.document) || !documentoAnterior.hidden);
        const reverNotas = Boolean((!incluirPrivados && notes) || !notasAnteriores.hidden);
        if (incluirPrivados) dados.notes = notes;
        else if (dados.legalIdentity) delete dados.legalIdentity.document;
        return {...dados, aba, phoneCountry:campos.phoneCountry.value, phoneLocal:campos.phoneLocal.value,
            reverDocumento,reverNotas,revisarAoRetomar:reverDocumento || reverNotas};
    }
    function restaurar(draft, contato, incluirPrivados = false) {
        const salvo = draft || {};
        const defaults = {country:'BR',identityMode:'inherit',status:'active',email:contato.email || '',operatingHours:'09:00 - 20:00'};
        for (const chave of camposDaUnidade) campos[chave].value = salvo[chave] ?? defaults[chave] ?? '';
        if (!porPais.has(campos.country.value)) campos.country.value = 'BR';
        opcoesRegionais(salvo.state,salvo.timezone);
        ultimoCep = campos.country.value === 'BR' ? cepCompleto(campos.zip.value) : '';
        avisarCep('');
        const anterior = salvo.legalIdentity || {};
        campos.legalName.value = anterior.name || '';
        campos.legalTradeName.value = anterior.tradeName || '';
        campos.personType.value = anterior.personType || 'company';
        campos.documentCountry.value = anterior.documentCountry || 'BR';
        campos.usType.value = anterior.documentType === 'itin' ? 'itin' : 'ssn';
        const formatoAnterior = formatos[anterior.documentType];
        campos.document.value = incluirPrivados && formatoAnterior ? formatoAnterior.mascara(anterior.document || '') : '';
        campos.notes.value = incluirPrivados ? salvo.notes || '' : '';
        const entrada = (contato.telefone || '').trim();
        const digitos = documentDigits(entrada);
        const origem = entrada.startsWith('+') && paises.slice().sort((a,b)=>b.ddi.length-a.ddi.length).find(p=>digitos.startsWith(p.ddi));
        campos.phoneCountry.value = salvo.phoneCountry || origem?.iso || 'BR';
        campos.phoneLocal.value = salvo.phoneLocal ?? (origem ? digitos.slice(origem.ddi.length) : entrada);
        campos.maxCapacity.value = salvo.maxCapacity ?? 6;
        campos.ownerLinked.checked = salvo.ownerLinked ?? true;
        // 30/11/2026: a função do titular é fixa (Gerente local), também vindo de um rascunho antigo.
        campos.ownerRole.value = 'manager';
        campos.ownerManager.checked = Boolean(salvo.ownerManager);
        grupo('[data-titular-equipe]').textContent = contato.nome || 'Titular da conta';
        campos.manager.options[1].textContent = contato.nome || 'Titular da conta';
        documentoAnterior.hidden = !salvo.reverDocumento;
        notasAnteriores.hidden = !salvo.reverNotas;
        identidade(); mostrarEquipe(); atualizarEndereco(); reconferirErros();
        trocarAba(salvo.revisarAoRetomar ? (salvo.reverDocumento ? 'dados' : 'operacao') : salvo.aba);
    }
    // A regra de cada campo (30/11/2026; dono: "não pode aceitar qualquer coisa digitada no cadastro"): o erro aparece
    // embaixo do campo (erros-dos-campos.js) e impede seguir. Antes, cidade, bairro e nomes aceitavam qualquer texto.
    // 27/11 (dono: "essa parte tem que ser obrigatorio respondes todas as pergunta"; o complemento fica opcional).
    const proprio = () => campos.identityMode.value === 'own';
    const horarioDeFuncionamento = () => {
        const horario = campos.operatingHours.value.trim();
        if (!horario) return 'Informe o horário de funcionamento.';
        if (!/^(?:[01]\d|2[0-3]):[0-5]\d\s*[-–]\s*(?:[01]\d|2[0-3]):[0-5]\d$/.test(horario)) return 'Use o formato 09:00 - 20:00.';
        return horario.slice(0,5) >= horario.slice(-5) ? 'O fechamento deve ser depois da abertura.' : '';
    };
    const regras = new Map([
        [negocio, () => erroNomeEmpresa(negocio.value, {vazio:'Informe o nome da unidade.'})],
        [campos.tradeName, () => erroNomeEmpresa(campos.tradeName.value, {vazio:'Informe o nome comercial da unidade.', maximo:200})],
        [campos.legalName, () => !proprio() ? '' : campos.personType.value === 'individual'
            ? erroNomePessoa(campos.legalName.value, {vazio:'Informe o nome completo do titular.'})
            : erroNomeEmpresa(campos.legalName.value, {vazio:'Informe a razão social do titular.', maximo:200})],
        [campos.legalTradeName, () => proprio() && campos.legalTradeName.value.trim() ? erroNomeEmpresa(campos.legalTradeName.value, {maximo:200}) : ''],
        [campos.document, () => {
            const tipo = tipoDoDocumento(campos.documentCountry.value,campos.personType.value,campos.usType.value);
            const raw = campos.document.value;
            return proprio() && formatos[tipo] && raw.trim() && !formatos[tipo].valido(raw) ? 'Confira o '+tipo.toUpperCase()+' do titular: ele não é válido.' : '';
        }],
        [endereco, () => erroLogradouro(endereco.value)],
        [campos.number, () => erroNumeroEndereco(campos.number.value)],
        [campos.complement, () => erroComplemento(campos.complement.value)],
        [campos.district, () => campos.district.disabled ? '' : erroBairro(campos.district.value)],
        [campos.city, () => erroCidade(campos.city.value)],
        [campos.state, () => campos.state.required && !campos.state.value ? 'Selecione a UF da unidade.' : ''],
        [campos.stateText, () => campos.stateText.disabled ? '' : erroEstadoTexto(campos.stateText.value)],
        [campos.zip, () => erroCodigoPostal(campos.zip.value, campos.country.value, campos.state.disabled ? '' : campos.state.value)],
        [campos.phoneLocal, () => erroTelefone(campos.phoneLocal.value, campos.phoneCountry.value, porPais.get(campos.phoneCountry.value)?.ddi)],
        [campos.email, () => erroEmail(campos.email.value, {vazio:'Informe o e-mail da unidade.'})],
        [campos.maxCapacity, () => erroCapacidade(campos.maxCapacity.value)],
        [campos.operatingHours, horarioDeFuncionamento],
        [campos.openingDate, () => campos.openingDate.validity.badInput ? 'Informe uma data válida.' : erroDataAbertura(campos.openingDate.value)],
    ]);
    function regraDe(campo) {
        if (regras.has(campo)) return regras.get(campo);
        if (campo.matches('[data-p="nome"]')) return () => erroNomeCurto(campo.value);
        return null;
    }
    function conferir(campo, mostrar) {
        const regra = regraDe(campo);
        if (regra) marcarErro(campo, campo.disabled ? '' : regra(), {mostrar});
    }
    // Ao mudar o país, a UF ou o tipo de titular, a regra de quem já mostra erro muda junto.
    function reconferirErros() {
        for (const campo of raiz.querySelectorAll('input,select,textarea')) if (mostraErro(campo)) conferir(campo, true);
    }
    raiz.addEventListener('focusout', ({target}) => {
        if (regraDe(target) && (target.value.trim() || mostraErro(target))) conferir(target, true);
    });
    function validar(indicarErro = true, painel = raiz) {
        identidade();
        for (const el of raiz.querySelectorAll('input,select,textarea')) {
            if (regraDe(el)) conferir(el, indicarErro && painel.contains(el));
            else el.setCustomValidity('');
        }
        // As regras que moram fora desta peça (a equipe, na aba Equipe): depois da limpeza acima, para não serem apagadas.
        validarExtra?.();
        const erro = [...painel.querySelectorAll('input,select,textarea')].find(el => el.willValidate && !el.validity.valid);
        if (!erro) return true;
        revelar(erro);
        if (indicarErro) {
            // Campo sem regra própria (como a capacidade vazia num navegador antigo) mostra o erro do navegador.
            if (!mostraErro(erro)) marcarErro(erro, erro.validationMessage);
            irAoErro(erro);
        }
        return false;
    }
    function avancarAba() {
        const indice = abas.indexOf(aba);
        if (validar(true, paineis[indice])) {
            trocarAba(abas[indice + 1], true);
            salvar();
        }
    }
    return {
        restaurar, rascunho, payload, validar, revelar, avancarAba,
        get temProximaAba() { return aba !== abas[abas.length - 1]; },
    };
}

