// As regras de cada campo do cadastro do teste (30/11/2026; dono: "não pode aceitar qualquer coisa digitada no cadastro.
// Cada campo precisa ter validação correta e, se a informação estiver inválida ou fora do formato esperado, deve aparecer
// erro e impedir o cadastro"). Funções puras: recebem o que foi digitado e devolvem '' (certo) ou a mensagem do erro,
// que aparece embaixo do campo (erros-dos-campos.js). As provas ficam em tools/testar-validacao-cadastro.mjs.

const limpar = valor => String(valor ?? '').replace(/\s+/g, ' ').trim();
const letras = texto => (texto.match(/\p{L}/gu) || []).length;
const VOGAL = /[aeiouyàáâãäåèéêëìíîïòóôõöùúûüýÿ]/i;
// Palavras de quem só está testando o formulário.
const FALSAS = new Set(['teste', 'testes', 'test', 'testando', 'asdf', 'asdfg', 'qwer', 'qwerty', 'fulano', 'ciclano', 'sicrano', 'beltrano', 'xxx', 'xxxx']);

// Texto digitado ao acaso: a mesma letra três vezes seguidas (nome) ou quatro (empresa e endereço), uma palavra longa
// sem vogal ("sdfgh") ou uma palavra de teste.
function pareceInventado(texto, repeticao = 3) {
    if (new RegExp(`(\\p{L})\\1{${repeticao - 1}}`, 'iu').test(texto)) return true;
    return texto.toLowerCase().split(/[^\p{L}]+/u).some(palavra =>
        FALSAS.has(palavra) || ([...palavra].length >= 5 && !VOGAL.test(palavra)));
}

// ── pessoas ──
const NOME_DE_PESSOA = /^[\p{L}][\p{L}\p{M}'’ .-]*$/u;

/** Nome e sobrenome, só com letras (aceita acento, apóstrofo e hífen). */
export function erroNomePessoa(valor, mensagens = {}) {
    const vazio = mensagens.vazio || 'Informe seu nome e sobrenome.';
    const v = limpar(valor);
    if (!v) return vazio;
    if (v.length > 100) return 'O nome pode ter até 100 caracteres.';
    if (!NOME_DE_PESSOA.test(v)) return 'Use só letras no nome, sem números ou símbolos.';
    const partes = v.split(' ').filter(parte => letras(parte));
    if (partes.length < 2 || letras(partes[0]) < 2 || letras(partes[partes.length - 1]) < 2) return mensagens.incompleto || vazio;
    if (pareceInventado(v)) return 'Confira o nome digitado.';
    return '';
}

/** O nome de quem atende: pode ser só o primeiro nome ou o apelido, mas com letras. */
export function erroNomeCurto(valor) {
    const v = limpar(valor);
    if (!v) return 'Informe o nome de quem atende.';
    if (v.length > 80) return 'O nome pode ter até 80 caracteres.';
    if (!NOME_DE_PESSOA.test(v) || letras(v) < 2) return 'Use só letras no nome de quem atende.';
    if (pareceInventado(v)) return 'Confira o nome de quem atende.';
    return '';
}

// ── empresa ──
const NOME_DE_EMPRESA = /^[\p{L}\p{N}][\p{L}\p{N}\p{M} &.,'’"!?+@#ºª°/()|-]*$/u;

/** Nome da barbearia, da clínica ou da unidade, e a razão social: letras e números, ao menos duas letras. */
export function erroNomeEmpresa(valor, mensagens = {}) {
    const v = limpar(valor);
    if (!v) return mensagens.vazio || 'Informe o nome da empresa.';
    if (v.length > (mensagens.maximo || 120)) return `O nome pode ter até ${mensagens.maximo || 120} caracteres.`;
    if (!NOME_DE_EMPRESA.test(v)) return 'O nome tem caracteres que não são aceitos.';
    if (letras(v) < 2) return 'O nome precisa ter letras, não só números ou símbolos.';
    if (new Set(v.toLowerCase().match(/\p{L}/gu)).size < 2 || pareceInventado(v, 4)) return 'Confira o nome digitado.';
    return '';
}

// ── e-mail ──
const EMAIL = /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9_%+-])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/i;
// Erros de digitação comuns nos provedores mais usados.
const DOMINIOS_TROCADOS = {
    'gmail.com': ['gmal.com', 'gmial.com', 'gmai.com', 'gamil.com', 'gmaill.com', 'gnail.com', 'gmail.co', 'gmail.con', 'gmail.cm', 'gmail.om', 'gmail.cmo', 'gmail.comm', 'gmail.com.br', 'gemail.com', 'gimail.com'],
    'hotmail.com': ['hotmal.com', 'hotmial.com', 'hotmai.com', 'hotmil.com', 'hotamil.com', 'hotmail.co', 'hotmail.con', 'hotmail.cm', 'hotmeil.com', 'rotmail.com'],
    'outlook.com': ['outlok.com', 'outllok.com', 'otlook.com', 'outloo.com', 'outlook.con', 'outlook.co'],
    'yahoo.com.br': ['yaho.com.br', 'yahho.com.br', 'yahoo.com.bt'],
    'yahoo.com': ['yaho.com', 'yahho.com', 'yahoo.con', 'yahoo.co'],
    'icloud.com': ['iclod.com', 'icoud.com', 'icloud.con', 'icloud.co'],
};
const SUGESTAO = new Map(Object.entries(DOMINIOS_TROCADOS).flatMap(([certo, errados]) => errados.map(errado => [errado, certo])));
const FINAIS_TROCADOS = new Set(['con', 'cmo', 'comm', 'cpm', 'vom', 'xom', 'ocm', 'coom']);
const TEMPORARIOS = new Set(['mailinator.com', 'yopmail.com', 'guerrillamail.com', '10minutemail.com', 'temp-mail.org', 'tempmail.com',
    'sharklasers.com', 'trashmail.com', 'dispostable.com', 'maildrop.cc', 'getnada.com', 'emailondeck.com', 'mohmal.com']);
const DE_EXEMPLO = new Set(['example.com', 'example.org', 'example.net', 'exemplo.com', 'exemplo.com.br', 'teste.com', 'teste.com.br', 'test.com', 'dominio.com']);

/** E-mail completo (nome@provedor.com), sem espaço, com o final certo e sem erro de digitação conhecido. */
export function erroEmail(valor, mensagens = {}) {
    const v = String(valor ?? '').trim();
    if (!v) return mensagens.vazio || 'Informe seu e-mail.';
    if (v.length > 254) return 'O e-mail pode ter até 254 caracteres.';
    if (/\s/.test(v)) return 'O e-mail não pode ter espaços.';
    const arroba = v.split('@');
    if (arroba.length !== 2 || !arroba[0] || !arroba[1]) return 'Informe o e-mail completo, como nome@provedor.com.';
    if (!EMAIL.test(v) || /\.\./.test(v)) return 'Confira o e-mail: ele está fora do formato nome@provedor.com.';
    const dominio = arroba[1].toLowerCase();
    if (SUGESTAO.has(dominio)) return `Confira o e-mail: você quis dizer ${arroba[0]}@${SUGESTAO.get(dominio)}?`;
    if (FINAIS_TROCADOS.has(dominio.split('.').pop())) return 'Confira o final do e-mail: o certo costuma ser .com.';
    if (TEMPORARIOS.has(dominio)) return 'Use um e-mail que você acessa sempre. E-mail temporário não é aceito.';
    if (DE_EXEMPLO.has(dominio)) return 'Informe um e-mail de verdade: ele recebe o acesso à sua conta.';
    return '';
}

// ── telefone ──
// Os DDDs que existem no Brasil (Anatel).
export const DDDS = new Set(('11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 '
    + '51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99').split(' '));
const digitos = texto => String(texto ?? '').replace(/\D/g, '');
const tudoIgual = numero => /^(\d)\1+$/.test(numero);
const SEQUENCIAS = ['0123456789', '1234567890', '9876543210', '0987654321'];
const emSequencia = numero => numero.length >= 6 && SEQUENCIAS.some(seq => seq.includes(numero));

// O número brasileiro sem o +55 e sem o 0 da operadora: DDD + número.
function numeroBrasileiro(d) {
    if ((d.length === 12 || d.length === 13) && d.startsWith('55')) return d.slice(2);
    if ((d.length === 11 || d.length === 12) && d.startsWith('0')) return d.slice(1);
    return d;
}
function erroDoNumeroBrasileiro(n) {
    const ddd = n.slice(0, 2);
    if (!DDDS.has(ddd)) return `O DDD ${ddd} não existe. Confira o número.`;
    const assinante = n.slice(2);
    if (assinante.length === 9 && assinante[0] !== '9') return 'O celular tem 9 dígitos e começa com 9 depois do DDD.';
    if (assinante.length === 8 && !/^[2-5]/.test(assinante)) return 'Confira o número: o fixo começa com 2, 3, 4 ou 5 depois do DDD.';
    if (tudoIgual(assinante) || tudoIgual(assinante.slice(1)) || emSequencia(assinante) || emSequencia(assinante.slice(1))) {
        return 'Confira o número: ele parece incompleto ou inventado.';
    }
    return '';
}
const CARACTERES_DE_TELEFONE = /^\+?[\d\s().-]+$/;

/** Celular do cadastro: do Brasil, com DDD que existe e 9 dígitos; com + e outro código de país, o número internacional. */
export function erroCelular(valor) {
    const v = String(valor ?? '').trim();
    if (!v) return 'Informe o celular com DDD.';
    if (!CARACTERES_DE_TELEFONE.test(v)) return 'Use só números no celular, com o DDD.';
    const d = digitos(v);
    if (v.startsWith('+') && !d.startsWith('55')) {
        if (d.length < 8 || d.length > 15 || tudoIgual(d.slice(-7))) return 'Confira o número com o código do país.';
        return '';
    }
    const n = numeroBrasileiro(d);
    if (n.length !== 11) return 'Informe o celular com DDD e 9 dígitos: (11) 98123-4567.';
    return erroDoNumeroBrasileiro(n);
}

/** Telefone da unidade: o número local do país escolhido ao lado (no Brasil, DDD + fixo ou celular). */
export function erroTelefone(valor, pais, ddi) {
    const v = String(valor ?? '').trim();
    if (!v) return 'Informe o telefone da unidade com o código de área.';
    if (!/^[\d\s().-]+$/.test(v)) return 'Use só números no telefone. Escolha o país no campo ao lado.';
    const d = digitos(v);
    if (pais === 'BR') {
        const n = numeroBrasileiro(d);
        if (n.length !== 10 && n.length !== 11) return 'Informe o telefone com DDD: (11) 98123-4567 ou (11) 3214-5678.';
        return erroDoNumeroBrasileiro(n);
    }
    const local = d.replace(/^0+/, '');
    if (local.length < 6 || String(ddi || '').length + local.length > 15) return 'Confira o número com o código de área. Escolha o país no campo ao lado.';
    if (tudoIgual(local) || emSequencia(local)) return 'Confira o número: ele parece incompleto ou inventado.';
    return '';
}

// ── endereço ──
const TEXTO_DE_ENDERECO = /^[\p{L}\p{N}][\p{L}\p{N}\p{M} .,'’ºª°/()-]*$/u;

function erroDeEndereco(valor, { vazio, minimo = 2, nome }) {
    const v = limpar(valor);
    if (!v) return vazio;
    if (!TEXTO_DE_ENDERECO.test(v)) return `O ${nome} tem caracteres que não são aceitos.`;
    if (letras(v) < minimo) return `Informe o ${nome} com letras, não só números.`;
    if (pareceInventado(v, 4)) return `Confira o ${nome} digitado.`;
    return '';
}

// Só o tipo ("Rua", "Av.") sem o nome do logradouro.
const SO_O_TIPO = /^(?:r|rua|av|avenida|al|alameda|tv|trav|travessa|estr|estrada|rod|rodovia|pc|pç|praça|praca|largo|lgo|viela|beco)\.?$/i;
export const erroLogradouro = valor => SO_O_TIPO.test(limpar(valor)) ? 'Informe o nome do logradouro, não só o tipo (rua, avenida...).'
    : erroDeEndereco(valor, { vazio: 'Informe o logradouro da unidade.', minimo: 3, nome: 'logradouro' });
export const erroBairro = valor => erroDeEndereco(valor, { vazio: 'Informe o bairro da unidade.', nome: 'bairro' });

/** Cidade: só letras (aceita acento, apóstrofo, hífen e ponto, como "Santa Bárbara d'Oeste"). */
export function erroCidade(valor) {
    const v = limpar(valor);
    if (!v) return 'Informe a cidade da unidade.';
    if (!NOME_DE_PESSOA.test(v) || letras(v) < 2) return 'Informe a cidade só com letras.';
    if (pareceInventado(v, 4)) return 'Confira a cidade digitada.';
    return '';
}

/** Estado ou província digitado (fora do Brasil e dos Estados Unidos): opcional, mas com letras. */
export function erroEstadoTexto(valor) {
    const v = limpar(valor);
    if (!v) return '';
    if (!NOME_DE_PESSOA.test(v) || letras(v) < 2) return 'Informe o estado só com letras.';
    return '';
}

/** Número do endereço: só números (com uma letra, como 120A), S/N ou o quilômetro (km 12). */
export function erroNumeroEndereco(valor) {
    const v = limpar(valor);
    if (!v) return 'Informe o número do endereço ou S/N.';
    if (/^s\.?\s?\/?\s?n\.?$/i.test(v) || /^km\s?\d{1,4}(?:[.,]\d{1,3})?$/i.test(v)) return '';
    const m = v.match(/^(\d{1,6})(?:\s?-?\s?[a-z])?$/i);
    if (!m) return 'Informe só o número (como 120 ou 120A) ou S/N.';
    if (Number(m[1]) === 0) return 'Confira o número do endereço.';
    return '';
}

/** Complemento: opcional; se tiver, com letras ou números. */
export function erroComplemento(valor) {
    const v = limpar(valor);
    if (!v) return '';
    if (!TEXTO_DE_ENDERECO.test(v)) return 'O complemento tem caracteres que não são aceitos.';
    if (pareceInventado(v, 4)) return 'Confira o complemento digitado.';
    return '';
}

// As faixas de CEP de cada UF (Correios).
const FAIXAS_DE_CEP = {
    SP: [[1000, 19999]], RJ: [[20000, 28999]], ES: [[29000, 29999]], MG: [[30000, 39999]], BA: [[40000, 48999]],
    SE: [[49000, 49999]], PE: [[50000, 56999]], AL: [[57000, 57999]], PB: [[58000, 58999]], RN: [[59000, 59999]],
    CE: [[60000, 63999]], PI: [[64000, 64999]], MA: [[65000, 65999]], PA: [[66000, 68899]], AP: [[68900, 68999]],
    AM: [[69000, 69299], [69400, 69899]], RR: [[69300, 69399]], AC: [[69900, 69999]], DF: [[70000, 72799], [73000, 73699]],
    GO: [[72800, 72999], [73700, 76799]], TO: [[77000, 77999]], MT: [[78000, 78899]], RO: [[78900, 78999]],
    MS: [[79000, 79999]], PR: [[80000, 87999]], SC: [[88000, 89999]], RS: [[90000, 99999]],
};

/** CEP (Brasil, conferido com a UF escolhida), ZIP code (Estados Unidos) ou código postal dos outros países. */
export function erroCodigoPostal(valor, pais, uf) {
    const v = String(valor ?? '').trim();
    const nome = { BR: 'o CEP', US: 'o ZIP code' }[pais] || 'o código postal';
    if (!v) return `Informe ${nome} da unidade.`;
    if (pais === 'BR') {
        if (!/^\d{5}-?\d{3}$/.test(v)) return 'Informe o CEP com 8 números: 00000-000.';
        const d = digitos(v);
        if (tudoIgual(d) || d.startsWith('00') || emSequencia(d)) return 'Confira o CEP: ele não existe.';
        const faixas = FAIXAS_DE_CEP[uf];
        const inicio = Number(d.slice(0, 5));
        if (faixas && !faixas.some(([de, ate]) => inicio >= de && inicio <= ate)) return `Esse CEP não é de ${uf}. Confira o CEP e a UF.`;
        return '';
    }
    if (pais === 'US') {
        if (!/^\d{5}(?:-\d{4})?$/.test(v)) return 'Informe o ZIP code com 5 números (ou 5 + 4).';
        if (tudoIgual(digitos(v).slice(0, 5))) return 'Confira o ZIP code.';
        return '';
    }
    if (!/^[a-z0-9][a-z0-9 -]{1,9}$/i.test(v) || !/\d/.test(v)) return 'Confira o código postal da unidade.';
    return '';
}

// ── funcionamento ──
/** Capacidade diária: número inteiro de 1 a 9999. */
export function erroCapacidade(valor) {
    const v = String(valor ?? '').trim();
    if (!v) return 'Informe quantos atendimentos a unidade faz por dia.';
    if (!/^\d+$/.test(v) || Number(v) < 1 || Number(v) > 9999) return 'Informe um número inteiro de 1 a 9999.';
    return '';
}

/** Abertura prevista: opcional; se tiver, uma data de verdade entre 1900 e daqui a 5 anos. */
export function erroDataAbertura(valor, hoje = new Date()) {
    const v = String(valor ?? '').trim();
    if (!v) return '';
    const m = v.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const data = m && new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
    if (!m || data.getUTCMonth() !== Number(m[2]) - 1) return 'Informe uma data válida.';
    if (Number(m[1]) < 1900 || Number(m[1]) > hoje.getFullYear() + 5) return `Informe uma data entre 1900 e ${hoje.getFullYear() + 5}.`;
    return '';
}

/** Nome de um serviço ou procedimento: com letras. */
export function erroNomeDoItem(valor) {
    const v = limpar(valor);
    if (!v || v.length > 80) return 'Informe um nome de até 80 caracteres.';
    if (letras(v) < 2) return 'O nome precisa ter letras, não só números ou símbolos.';
    if (pareceInventado(v, 4)) return 'Confira o nome digitado.';
    return '';
}
