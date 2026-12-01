// Provas das regras de cada campo do cadastro do teste (30/11/2026; dono: "não pode aceitar qualquer coisa digitada no
// cadastro"), sem navegador. A tela (o erro embaixo do campo e o bloqueio) é provada na prévia.
//   node tools/testar-validacao-cadastro.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as v from '../src/components/validacao-cadastro.js';

const aceita = (fn, valores, ...extra) => { for (const valor of valores) assert.equal(fn(valor, ...extra), '', `${fn.name} deveria aceitar ${JSON.stringify(valor)}`); };
const recusa = (fn, valores, ...extra) => { for (const valor of valores) assert.notEqual(fn(valor, ...extra), '', `${fn.name} deveria recusar ${JSON.stringify(valor)}`); };

// ── seu nome ──
aceita(v.erroNomePessoa, ['Maria Silva', 'João da Silva', "Ana D'Ávila", 'José Antônio Pereira-Lima', '  Lia   Souza  ', 'Zé Lu', 'Thaís Müller', 'Ana Maria dos Santos Júnior']);
recusa(v.erroNomePessoa, ['', '   ', 'Maria', 'a b', 'M Silva', 'Maria S', 'Maria123', 'Maria Silva!', '12345 678', 'aaa bbb', 'Mariaaa Silva', 'teste teste',
    'Maria Teste', 'sdfgh jklm', 'asdf qwer', '@@ ##', 'Fulano de Tal', 'x'.repeat(60) + ' ' + 'y'.repeat(60)]);
assert.equal(v.erroNomePessoa('Maria'), 'Informe seu nome e sobrenome.');
assert.equal(v.erroNomePessoa('Maria 2'), 'Use só letras no nome, sem números ou símbolos.');

// ── nome da barbearia / clínica / unidade / razão social ──
aceita(v.erroNomeEmpresa, ['Barbearia Santorini', 'Studio 21', 'Clínica Bem-Estar', 'Barber & Co.', "Joe's Barber", 'B2 Barbearia', 'Espaço Zé', 'VINNX Ltda.', 'Estética (Centro)']);
recusa(v.erroNomeEmpresa, ['', ' ', 'a', '12345', '!!!!', '$$ Barbearia', 'aaaa', 'xx', 'Barbeariaaaa', 'Barbearia Teste', 'sdfghj', 'qwerty', 'Barbearia <script>', 'x'.repeat(121)]);
assert.equal(v.erroNomeEmpresa('12345'), 'O nome precisa ter letras, não só números ou símbolos.');
assert.equal(v.erroTelefone('(11) 6123-4598', 'BR', '55'), 'Confira o número: o fixo começa com 2, 3, 4 ou 5 depois do DDD.');
assert.equal(v.erroNomeEmpresa('', { vazio: 'Informe o nome da unidade.' }), 'Informe o nome da unidade.');
assert.equal(v.erroNomeEmpresa('x'.repeat(150), { maximo: 200 }), 'Confira o nome digitado.');

// ── e-mail ──
aceita(v.erroEmail, ['maria@gmail.com', 'Maria.Silva+teste4@empresa.com.br', 'a@b.co', 'contato@clinica-bem-estar.com.br', 'joao_1@uol.com.br', ' lia@icloud.com ']);
recusa(v.erroEmail, ['', 'maria', 'maria@', '@gmail.com', 'maria@gmail', 'maria@gmail.c', 'maria @gmail.com', 'maria@@gmail.com', 'maria..silva@gmail.com',
    '.maria@gmail.com', 'maria.@gmail.com', 'maria@-gmail.com', 'maria@gmail.com.', 'maria@gmial.com', 'maria@gmail.con', 'maria@hotmail.co', 'maria@empresa.cmo',
    'maria@mailinator.com', 'maria@yopmail.com', 'maria@example.com', 'maria@teste.com', 'maria@gmail.123', 'ma ria@gmail.com', 'maria@gmail,com']);
assert.equal(v.erroEmail('maria@gmial.com'), 'Confira o e-mail: você quis dizer maria@gmail.com?');
assert.equal(v.erroEmail('maria@gmail.com.br'), 'Confira o e-mail: você quis dizer maria@gmail.com?');

// ── celular do cadastro ──
aceita(v.erroCelular, ['(11) 98123-4567', '11981234567', '+55 11 98123-4567', '5511981234567', '011 98123-4567', '(21) 97123-4567', '+351 912 345 678', '+1 (415) 555-2671']);
recusa(v.erroCelular, ['', 'abc', '11 9876-5432', '(11) 3214-5678', '(00) 98123-4567', '(20) 98123-4567', '(10) 98123-4567', '(11) 99999-9999', '(11) 91111-1111',
    '(11) 91234-5678', '(11) 88765-4321', '119876543', '119812345670', '+55 11 3214-5678', '+1 111 111 1111', '+12', '11 98123-4567 ramal 2', '11 9876x-4321']);
assert.equal(v.erroCelular('(20) 98123-4567'), 'O DDD 20 não existe. Confira o número.');
assert.equal(v.erroCelular('(11) 88765-4321'), 'O celular tem 9 dígitos e começa com 9 depois do DDD.');

// ── telefone da unidade (com o país ao lado) ──
aceita(v.erroTelefone, ['(11) 98123-4567', '(11) 3214-5678', '1132145678', '011 3214-5678'], 'BR', '55');
recusa(v.erroTelefone, ['', '(11) 6123-4598', '(11) 1928-3746', '(23) 3214-5678', '(11) 2222-2222', '(11) 8765-4321', '3214-5678', '+55 11 98123-4567', 'telefone'], 'BR', '55');
aceita(v.erroTelefone, ['912 345 678', '21 345 6789'], 'PT', '351');
recusa(v.erroTelefone, ['12345', '111111111', '123456789', '9'.repeat(14)], 'PT', '351');
aceita(v.erroTelefone, ['(415) 555-2671'], 'US', '1');

// ── endereço ──
aceita(v.erroLogradouro, ['Rua das Flores', 'Av. Paulista', 'Rua XV de Novembro', 'Rodovia BR-101', "Travessa D'Ajuda", 'Rua 7 de Setembro', 'Alameda Santos, bloco B']);
recusa(v.erroLogradouro, ['', 'R', '123', 'Rua', '!!!', 'Ruaaaaa das Flores', 'sdfghj', 'Rua <b>', 'Rua teste']);
aceita(v.erroNumeroEndereco, ['120', '120A', '120 A', '120-B', 'S/N', 's/n', 'SN', 'km 12', 'Km 12,5', '1']);
recusa(v.erroNumeroEndereco, ['', '0', '000', 'abc', '12 34', '1234567', 'casa', '12AB', '-5', 'km']);
aceita(v.erroComplemento, ['', 'Sala 2', 'Bloco B, apto 31', 'Loja 3 (térreo)']);
recusa(v.erroComplemento, ['!!!', '<b>', 'Salaaaaa']);
aceita(v.erroBairro, ['Centro', 'Vila Mariana', 'Jardim São Paulo', 'Setor 2', "Pé d'Água"]);
recusa(v.erroBairro, ['', 'a', '123', '!!!', 'Centroooo', 'sdfghj', 'teste']);
aceita(v.erroCidade, ['São Paulo', "Santa Bárbara d'Oeste", 'Embu-Guaçu', 'Mogi das Cruzes', 'Itaí']);
recusa(v.erroCidade, ['', 'S', 'São Paulo 2', '12345', 'Cidade!', 'Sãooooo Paulo', 'sdfghj', 'teste']);
aceita(v.erroEstadoTexto, ['', 'Lisboa', 'Buenos Aires']);
recusa(v.erroEstadoTexto, ['12', '!!']);

// ── CEP com a UF ──
aceita(v.erroCodigoPostal, ['01310-100', '01310100'], 'BR', 'SP');
aceita(v.erroCodigoPostal, ['20040-020'], 'BR', 'RJ');
aceita(v.erroCodigoPostal, ['70040-010', '73010-000'], 'BR', 'DF');
aceita(v.erroCodigoPostal, ['69020-030', '69400-000'], 'BR', 'AM');
aceita(v.erroCodigoPostal, ['01310-100'], 'BR', '');
recusa(v.erroCodigoPostal, ['', '0131010', '01310-1000', 'abcde-fgh', '00000-000', '11111-111', '00123-456', '12345-678', '01310 100'], 'BR', 'SP');
recusa(v.erroCodigoPostal, ['20040-020', '90010-000'], 'BR', 'SP');
assert.equal(v.erroCodigoPostal('90010-000', 'BR', 'SP'), 'Esse CEP não é de SP. Confira o CEP e a UF.');
aceita(v.erroCodigoPostal, ['94103', '94103-1234'], 'US', '');
recusa(v.erroCodigoPostal, ['9410', '00000', 'ABCDE'], 'US', '');
aceita(v.erroCodigoPostal, ['1000-001', 'SW1A 1AA'], 'PT', '');
recusa(v.erroCodigoPostal, ['', '!!!', 'ABC'], 'PT', '');

// ── funcionamento ──
aceita(v.erroCapacidade, ['1', '6', '9999']);
recusa(v.erroCapacidade, ['', '0', '10000', '1.5', '-1', 'seis']);
const hoje = new Date('2026-11-30T12:00:00');
aceita(v.erroDataAbertura, ['', '2026-12-01', '1998-02-28', '2024-02-29', '2031-12-31'], hoje);
recusa(v.erroDataAbertura, ['2026-02-30', '2025-02-29', '1899-12-31', '2032-01-01', '30/11/2026', '2026-13-01'], hoje);

// ── quem atende e os itens do catálogo ──
aceita(v.erroNomeCurto, ['Zé', 'Ana', 'Carlos Lima', 'Lú']);
recusa(v.erroNomeCurto, ['', 'A', '12', 'Ana2', 'Carlooos', 'teste', 'sdfgh']);
aceita(v.erroNomeDoItem, ['Corte', 'Corte + Barba', 'Pé e Mão', 'Limpeza de pele 60 min', 'Botox 1 área']);
recusa(v.erroNomeDoItem, ['', '1', '123', '!!!', 'Corteeee', 'x'.repeat(81)]);

// ── a tela usa as regras (e não o "qualquer texto" de antes) ──
const cadastro = readFileSync(new URL('../src/components/cadastro-teste.js', import.meta.url), 'utf8');
for (const regra of ['erroNomePessoa', 'erroEmail', 'erroNomeEmpresa', 'erroCelular']) assert.match(cadastro, new RegExp(regra + '\\(v'), regra + ' no cadastro');
assert.match(cadastro, /if \(!contatoValido\(\)\)/, 'o cadastro não segue com campo errado');
assert.match(cadastro, /form\.noValidate = true/);
const unidade = readFileSync(new URL('../src/components/unidade-barber.js', import.meta.url), 'utf8');
for (const regra of ['erroLogradouro', 'erroNumeroEndereco', 'erroComplemento', 'erroBairro', 'erroCidade', 'erroCodigoPostal', 'erroTelefone',
    'erroEmail', 'erroCapacidade', 'erroDataAbertura', 'erroNomeCurto', 'erroNomePessoa', 'erroNomeEmpresa']) {
    assert.match(unidade, new RegExp(regra + '\\('), regra + ' na unidade');
}
const tela = readFileSync(new URL('../src/partials/cadastro-teste.js', import.meta.url), 'utf8');
assert.doesNotMatch(tela, /99999-9999/, 'o exemplo do celular não pode ser um número que a regra recusa');
assert.equal(v.erroCelular('(11) 98123-4567'), '', 'o exemplo do celular é aceito');
console.log('VALIDACAO_CADASTRO_OK');
