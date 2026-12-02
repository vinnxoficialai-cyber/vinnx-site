import { iniciarCatalogoConfiguracao } from './catalogo-configuracao.js';
import { iniciarRegras } from './regras-configuracao.js';
import { iniciarHorarios } from './horarios-configuracao.js';
import { conectarRascunhoCatalogo } from './rascunho-catalogo.js';
import { iniciarProfissionais } from './profissionais-configuracao.js';
import { iniciarMidiaCliente } from './midia-cliente.js';

const somenteNumeros = texto => texto.replace(/\D/g, '');

export function iniciarConfiguracaoTeste(pagina, concluir) {
    const raiz = document.querySelector('.configuracao-teste');
    const cadastro = pagina.querySelector('.cadastro-form');
    const topo = document.querySelector('.cadastro-topo');
    const form = raiz.querySelector('.configuracao-form');
    const campos = form.elements;
    const etapas = [...form.querySelectorAll('fieldset[data-etapa]')];
    const passos = raiz.querySelectorAll('nav li, [data-progresso] li');
    const tituloTopo = raiz.querySelector('[data-empresa-topo]');
    const areaCatalogo = form.querySelector('[data-catalogo-configuracao]');
    const statusCatalogo = areaCatalogo.querySelector('[data-catalogo-status]');
    const recarregar = areaCatalogo.querySelector('[data-recarregar-catalogo]');
    let conexao;
    let conferindoCatalogo = false;
    const catalogo = iniciarCatalogoConfiguracao(areaCatalogo, {
        produto: pagina.dataset.produto,
        aoAlterar() { salvar(); conexao?.alterar(); },
    });
    recarregar.addEventListener('click', () => conexao?.tentar());
    const regras = iniciarRegras(form.querySelector('[data-regras-configuracao]'));
    const horarios = iniciarHorarios(etapas[2], salvar);
    // "Outros profissionais que atendem" (26/11; ligado em 27/11). Só publicar o site DEPOIS de Barber e Book aceitarem a
    // chave `profissionais` no envio do teste: antes disso eles recusam campo novo e o cadastro com equipe quebraria.
    const PROFISSIONAIS_NO_CADASTRO = true;
    const areaProfissionais = form.querySelector('[data-profissionais]');
    const profissionais = PROFISSIONAIS_NO_CADASTRO ? iniciarProfissionais(areaProfissionais, {salvar, produto: pagina.dataset.produto}) : null;
    if (!profissionais) areaProfissionais.remove();
    const aviso = raiz.querySelector('[data-aviso]');
    const voltar = raiz.querySelector('[data-voltar]');
    const continuar = raiz.querySelector('[data-continuar]');
    // "Preencher depois" (dono, 26/11): em Negócio, Serviços, Horários e Regras. A etapa pulada usa o padrão e o cliente
    // ajusta depois no painel. Em Negócio, o endereço fica PENDENTE (`enderecoPendente`): só vai ao ar quando Barber e
    // Book aceitarem a empresa do teste sem endereço (prompts do Hub de 26/11); até lá eles recusam esse campo.
    const depois = raiz.querySelector('[data-preencher-depois]');
    const chave = 'vinnx:configuracao-teste:' + pagina.dataset.produto.toLowerCase();
    let etapa = 0;
    let whatsappPublico = '';
    // A imagem ou o vídeo da tela do cliente (30/11/2026): sobe direto ao armazenamento do produto, que recebe o cadastro.
    const midia = iniciarMidiaCliente(raiz, {
        destino: cadastro.action,
        ocupado: () => sincronizar(),
        avisar(texto) { aviso.textContent = texto; },
        salvar: () => salvar(),
    });
    let enviando = false;
    let enderecoPendente = false;
    let id;
    let titular;
    let tituloAnterior;
    let inicioEdicao;
    let unidade;

    async function prepararUnidade() {
        if (unidade) return;
        const {iniciarUnidadeBarber} = await import('./unidade-barber.js');
        if (!unidade) unidade = iniciarUnidadeBarber(form, {
            salvar,
            aoTrocarAba: atualizarRotuloContinuar,
            avisar(texto) { aviso.textContent = texto; },
            // A equipe mora na aba Equipe do Negócio (02/12/2026): as regras de cada pessoa entram na validação do passo.
            validarExtra: () => profissionais?.validar(cadastro.elements.email.value),
        });
    }

    function contato() {
        return Object.fromEntries(['nome', 'empresa', 'email', 'telefone'].map(k => [k, cadastro.elements[k].value.trim()]));
    }
    function identidade(pessoa) {
        return pessoa.email.toLowerCase() + '|' + somenteNumeros(pessoa.telefone);
    }
    function salvar() {
        if (!id || raiz.hidden) return;
        const rascunho = {
            id, etapa, contato: contato(), negocio: campos.negocio.value,
            endereco: campos.endereco.value, midiaCliente: midia.valor(), catalogo: catalogo.rascunho(), horarios: horarios.rascunho(),
            regras: regras.valores(), whatsapp: whatsappPublico, enderecoPendente, ...(profissionais && {profissionais: profissionais.rascunho()}),
            ...(unidade && {unidade: unidade.rascunho()}),
        };
        try { sessionStorage.setItem(chave, JSON.stringify(rascunho)); } catch { /* Edição nesta página continua disponível. */ }
    }
    function lerRascunho() {
        try {
            const r = JSON.parse(sessionStorage.getItem(chave));
            return r?.id && r.id === history.state?.rascunhoTeste && typeof r.contato?.email === 'string' ? r : null;
        } catch { return null; }
    }
    function sincronizar() {
        tituloTopo.textContent = campos.negocio.value.trim() || cadastro.elements.empresa.value.trim();
        continuar.disabled = conferindoCatalogo || enviando || midia.enviando();
        voltar.disabled = conferindoCatalogo || enviando;
        depois.disabled = continuar.disabled;
    }
    function atualizarRotuloContinuar() {
        if (etapa === 0) continuar.textContent = unidade.temProximaAba ? 'Próximo' : 'Continuar';
        else if (etapa === 3) continuar.textContent = 'Confirmar conta e continuar';
        else continuar.textContent = etapa === 4 ? 'Confirmar conta e conectar' : 'Continuar';
    }
    function mostrarEtapa(indice, focar = true) {
        etapa = Math.min(etapas.length - 1, Math.max(0, indice));
        if (etapa === 0 && unidade) {
            inicioEdicao = {
                nome: campos.negocio.value, endereco: campos.endereco.value,
                midiaCliente: midia.valor(), unidade: unidade.rascunho(true),
            };
        }
        etapas.forEach((grupo, i) => { grupo.hidden = grupo.disabled = i !== etapa; });
        passos.forEach((passo, i) => {
            if (i === etapa) passo.setAttribute('aria-current', 'step');
            else passo.removeAttribute('aria-current');
            passo.classList.toggle('concluida', i < etapa);
        });
        if (etapa === 2) horarios.preparar();
        const titulo = etapas[etapa].querySelector('[tabindex="-1"]');
        document.title = titulo.textContent + ' | VINNX ' + pagina.dataset.produto;
        aviso.textContent = '';
        voltar.hidden = etapa === 0 && !unidade;
        voltar.textContent = etapa === 0 && unidade ? 'Cancelar' : 'Voltar';
        // 27/11 (dono: "remove o preencher depois"): a etapa Negócio é obrigatória, sem o atalho.
        depois.hidden = etapa > 3 || etapa === 0;
        atualizarRotuloContinuar();
        sincronizar();
        salvar();
        if (focar) { titulo.focus({preventScroll: true}); window.scrollTo(0, 0); }
    }

    function abrir(retomar = false) {
        const pessoa = contato();
        let r = lerRascunho();
        if (r && identidade(r.contato) !== identidade(pessoa)) r = null;
        const mesmaPessoa = id && titular === identidade(pessoa);
        if (!mesmaPessoa) {
            id = r?.id || Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
            titular = identidade(pessoa);
            midia.cancelar();
            form.reset();
            campos.negocio.value = r?.negocio ?? pessoa.empresa;
            campos.endereco.value = r?.semEnderecoFixo ? '' : (r?.endereco ?? '');
            whatsappPublico = typeof r?.whatsapp === 'string' ? r.whatsapp : '';
            regras.restaurar(r?.regras, r?.antecedencia);
            midia.restaurar(r?.midiaCliente);
            unidade?.restaurar(r?.unidade, pessoa);
            conexao?.desligar();
            catalogo.restaurar(r?.catalogo ?? r?.servicos ?? []);
            conexao = conectarRascunhoCatalogo({
                produto: pagina.dataset.produto.toLowerCase(), titular, catalogo, aoRestaurar: salvar,
                indicar(texto, acao) {
                    statusCatalogo.textContent = texto;
                    recarregar.hidden = !acao;
                    if (acao) recarregar.textContent = acao;
                },
            });
            horarios.restaurar(r?.horarios);
            profissionais?.restaurar(r?.profissionais);
            // O Negócio deixou de ter "Preencher depois" (27/11): um rascunho com o endereço pendente volta ao Negócio.
            enderecoPendente = false;
            etapa = 0;
            if (Number.isInteger(r?.etapa) && r.etapa > 0 && r.unidade) {
                etapas[0].disabled = false;
                sincronizar();
                if (unidade.validar(false) && !r.unidade.revisarAoRetomar) etapa = r.etapa;
            }
        }
        if (r && pessoa.empresa !== r.contato.empresa) campos.negocio.value = pessoa.empresa;
        // O limite de profissionais é o do plano escolhido no cadastro (oferta do Hub).
        profissionais?.limitar(Number(pagina.dataset.limiteProfissionais) || 1);
        tituloAnterior = document.title;
        topo.hidden = pagina.hidden = true;
        raiz.hidden = false;
        if (!retomar) {
            history.replaceState({...history.state, rascunhoTeste: id, configurando: false}, '', location.href);
            history.pushState({...history.state, configurando: true}, '', location.href);
        }
        mostrarEtapa(etapa);
    }

    function fechar() {
        if (raiz.hidden) return;
        salvar();
        midia.cancelar();
        raiz.hidden = true;
        topo.hidden = pagina.hidden = false;
        document.title = tituloAnterior;
        cadastro.querySelector('button[type=submit]').focus({preventScroll: true});
        window.scrollTo(0, 0);
    }
    function voltarAoCadastro() {
        fechar();
        history.replaceState({...history.state, configurando: false}, '', location.href);
    }
    function restaurarContato() {
        const r = lerRascunho();
        if (r) for (const [k, v] of Object.entries(r.contato)) {
            if (['nome', 'empresa', 'email', 'telefone'].includes(k)) cadastro.elements[k].value = v;
        }
    }

    function validar() {
        const atual = etapas[etapa];
        if (etapa === 0) return unidade.validar();
        for (const el of atual.querySelectorAll('input,select')) el.setCustomValidity('');
        if (etapa === 2) horarios.validar();
        return form.reportValidity();
    }

    form.noValidate = true;
    form.addEventListener('input', () => { sincronizar(); salvar(); });
    form.addEventListener('change', () => { sincronizar(); salvar(); });
    voltar.addEventListener('click', () => {
        if (enviando) return;
        if (etapa > 0) { mostrarEtapa(etapa - 1); return; }
        if (!unidade || !inicioEdicao) return;
        midia.cancelar();
        campos.negocio.value = inicioEdicao.nome;
        campos.endereco.value = inicioEdicao.endereco;
        midia.restaurar(inicioEdicao.midiaCliente);
        unidade.restaurar(inicioEdicao.unidade, contato(), true);
        salvar();
        history.back();
    });
    window.addEventListener('pagehide', salvar);
    window.addEventListener('popstate', () => {
        if (history.state?.configurando && raiz.hidden && cadastro.elements.modalidade.value === 'teste' && lerRascunho()) abrir(true);
        else if (!history.state?.configurando) fechar();
    });
    form.addEventListener('submit', evento => {
        evento.preventDefault();
        avancar();
    });
    // Serviços: segue com o catálogo como está (o modelo do produto já vem marcado). Horários e Regras voltam ao padrão
    // (segunda a sábado, 09:00 às 19:00; grade de 30 min) e seguem. Na etapa Regras isso já confirma a conta e abre o WhatsApp.
    depois.addEventListener('click', () => {
        if (depois.disabled || etapa > 3 || etapa === 0) return;
        if (etapa === 2) { horarios.restaurar(); horarios.preparar(); }
        if (etapa === 3) regras.restaurar();
        salvar();
        avancar();
    });
    async function avancar() {
        if (conferindoCatalogo || enviando || midia.enviando()) return;
        if (etapa === 0 && unidade.temProximaAba) {
            unidade.avancarAba();
            return;
        }
        if (etapa !== 1 && !validar()) return;
        // Quem voltou ao Negócio e preencheu tudo deixa de ter o endereço pendente.
        if (etapa === 0) enderecoPendente = false;
        if (etapa === 1 || etapa >= 3) {
            conferindoCatalogo = true;
            const conexaoAtual = conexao;
            sincronizar();
            let salvo;
            try { salvo = await conexaoAtual.confirmar(); }
            finally { conferindoCatalogo = false; sincronizar(); }
            if (raiz.hidden || conexaoAtual !== conexao) return;
            if (!salvo || !catalogo.validar()) {
                if (etapa !== 1) mostrarEtapa(1);
                return;
            }
        }
        if (etapa < 3) { mostrarEtapa(etapa + 1); return; }
        // Um rascunho retomado volta sem a senha e sem a confirmação da equipe (nenhuma das duas fica guardada): antes de
        // enviar, o Negócio abre na aba Equipe e pede de novo.
        if (profissionais?.rascunho().length && !unidade.validar(false)) {
            mostrarEtapa(0);
            unidade.validar();
            return;
        }
        if (etapa === 3) mostrarEtapa(4);
        const configuracao = {
            versao: 1,
            semEnderecoFixo: false,
            endereco: enderecoPendente ? '' : campos.endereco.value.trim(),
            // Endereço a preencher depois no painel: sem a unidade (que exige o endereço) e com a marca para o produto.
            ...(enderecoPendente ? {enderecoPendente: true} : {}),
            // 30/11/2026: no lugar da logomarca, a imagem ou o vídeo da tela do cliente, já no armazenamento do produto.
            ...(midia.valor() ? {midiaCliente: {caminho: midia.valor().caminho, tipo: midia.valor().tipo}} : {}),
            servicos: catalogo.payload(),
            horarios: horarios.payload(),
            regras: regras.valores(),
            whatsapp: somenteNumeros(whatsappPublico),
            whatsappSetup: {metodo: 'qr'},
            ...(unidade && !enderecoPendente && {unidade: unidade.payload()}),
            // Quem pulou o Negócio não revisou a equipe: os profissionais ficam para o painel.
            // Só o titular (ninguém na lista): vai sem a chave, como antes. Com a equipe (01/12 e 02/12), cada pessoa leva o
            // cargo, o e-mail e a senha de acesso (a porta do produto a lacra), e o dono confirma os e-mails.
            ...(profissionais && !enderecoPendente && profissionais.rascunho().length && {
                profissionais: profissionais.payload(horarios.payload()), acessoDaEquipeConfirmado: profissionais.confirmado(),
            }),
        };
        enviando = true;
        etapas[etapa].disabled = true;
        sincronizar(); salvar();
        aviso.textContent = 'Abrindo a etapa WhatsApp…';
        try {
            await concluir(campos.negocio.value.trim(), configuracao);
        } catch (erro) {
            aviso.textContent = erro.message || 'Não foi possível abrir a conexão. Tente novamente.';
        } finally {
            enviando = false;
            etapas[etapa].disabled = false;
            sincronizar();
        }
    }
    return {
        abrir, voltarAoCadastro, restaurarContato, prepararUnidade, aberto: () => !raiz.hidden,
        retomar() { if (history.state?.configurando && raiz.hidden && lerRascunho()) abrir(true); },
    };
}
