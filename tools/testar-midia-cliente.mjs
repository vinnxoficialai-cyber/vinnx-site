// Provas da imagem ou vídeo da tela do cliente no cadastro do teste (30/11/2026), sem navegador:
// o que o site aceita antes de pedir o envio e o que volta do rascunho. O envio em si é provado na prévia.
//   node tools/testar-midia-cliente.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LIMITES_DA_MIDIA, midiaValida, recusaDoArquivo } from '../src/components/midia-cliente.js';

const MB = 1024 * 1024;
const arquivo = (type, size) => ({ type, size });

// ── o arquivo escolhido ──
assert.equal(recusaDoArquivo(arquivo('image/jpeg', 5 * MB)), '', 'imagem de 5 MB passa');
assert.equal(recusaDoArquivo(arquivo('image/png', 1)), '');
assert.equal(recusaDoArquivo(arquivo('image/webp', 2 * MB)), '');
assert.equal(recusaDoArquivo(arquivo('video/mp4', 15000000)), '', 'vídeo de 15 MB passa');
assert.match(recusaDoArquivo(arquivo('image/png', 5 * MB + 1)), /limite/, 'imagem acima de 5 MB');
assert.match(recusaDoArquivo(arquivo('video/mp4', 15000001)), /limite/, 'vídeo acima de 15 MB (o limite da loja)');
assert.match(recusaDoArquivo(arquivo('image/jpeg', 6 * MB)), /limite/, 'o limite da imagem não é o do vídeo');
assert.match(recusaDoArquivo(arquivo('video/mp4', 0)), /limite/, 'arquivo vazio');
for (const tipo of ['image/gif', 'video/quicktime', 'video/webm', 'application/pdf', '', undefined]) {
    assert.match(recusaDoArquivo(arquivo(tipo, 100)), /JPG, PNG ou WebP/, 'tipo recusado: ' + tipo);
}
assert.match(recusaDoArquivo(null), /JPG, PNG ou WebP/);
assert.deepEqual(Object.keys(LIMITES_DA_MIDIA).sort(), ['image/jpeg', 'image/png', 'image/webp', 'video/mp4']);

// ── o que volta do rascunho (só o formato do contrato) ──
const uuid = '709f634e-4749-4d79-b0ff-c4f7651b97c3';
assert.deepEqual(midiaValida({ caminho: `cadastro/${uuid}.png`, tipo: 'image/png', nome: 'fundo.png' }),
    { caminho: `cadastro/${uuid}.png`, tipo: 'image/png', nome: 'fundo.png' });
assert.deepEqual(midiaValida({ caminho: `cadastro/${uuid}.mp4`, tipo: 'video/mp4' }), { caminho: `cadastro/${uuid}.mp4`, tipo: 'video/mp4', nome: '' });
assert.equal(midiaValida({ caminho: `cadastro/${uuid}.png`, tipo: 'video/mp4' }), null, 'a extensão casa com o tipo');
assert.equal(midiaValida({ caminho: `cadastro/${uuid}.jpg`, tipo: 'image/png' }), null);
assert.equal(midiaValida({ caminho: `outra/${uuid}.png`, tipo: 'image/png' }), null, 'só a pasta do cadastro');
assert.equal(midiaValida({ caminho: `cadastro/../${uuid}.png`, tipo: 'image/png' }), null);
assert.equal(midiaValida({ caminho: `cadastro/${uuid}.png.exe`, tipo: 'image/png' }), null);
assert.equal(midiaValida({ caminho: `cadastro/${uuid}.png/../outro.png`, tipo: 'image/png' }), null, 'nada depois do nome');
assert.equal(midiaValida({ caminho: 'cadastro/1234.png', tipo: 'image/png' }), null, 'o nome é um uuid v4');
assert.equal(midiaValida({ caminho: `cadastro/${uuid}.gif`, tipo: 'image/gif' }), null);
assert.equal(midiaValida(null), null);
assert.equal(midiaValida('cadastro/x.png'), null);
assert.equal(midiaValida({ caminho: `cadastro/${uuid}.png`, tipo: 'image/png', nome: 'n'.repeat(500) }).nome.length, 120);

// ── o site não manda mais logomarca nem capa; manda midiaCliente ──
const config = readFileSync(new URL('../src/components/configuracao-teste.js', import.meta.url), 'utf8');
assert.match(config, /midiaCliente: \{caminho: midia\.valor\(\)\.caminho, tipo: midia\.valor\(\)\.tipo\}/);
assert.doesNotMatch(config, /\{logo\}/);
const unidade = readFileSync(new URL('../src/components/unidade-barber.js', import.meta.url), 'utf8');
assert.doesNotMatch(unidade, /coverImage/);
const tela = readFileSync(new URL('../src/partials/unidade-barber.js', import.meta.url), 'utf8');
assert.doesNotMatch(tela, /Imagem de capa/);
console.log('MIDIA_CLIENTE_OK');
