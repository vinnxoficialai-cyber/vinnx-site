const minutosSugeridos = [5, 10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 90, 120, 150, 180, 240];
// 27/11 (dono: "vamos trocar os 3 pontinho por icones"): Editar e Excluir direto na linha, no lugar do menu "···".
const icone = desenho => `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${desenho}</svg>`;
const iconeEditar = icone('<path d="M21.17 6.81a2.82 2.82 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/><path d="m15 5 4 4"/>');
// 27/11 (dono: "quero que edita na mesma linha"): o lápis vira campo o nome da própria linha, e o ícone vira o de salvar.
const iconeSalvar = icone('<path d="M20 6 9 17l-5-5"/>');
const iconeExcluir =icone('<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>');

export function camposCatalogo(book) {
    const singular = book ? 'procedimento' : 'serviço';
    const plural = book ? 'Procedimentos' : 'Serviços';
    const preco = '<input type="text" inputmode="numeric" placeholder="0,00" autocomplete="off" data-preco-servico>';
    const duracao = `<select class="catalogo-duracao" data-duracao-servico>
        ${minutosSugeridos.map(min => `<option value="${min}">${min} min</option>`).join('')}
        <option value="outra">Outra duração…</option>
    </select>`;
    const minutosLivres = '<input type="number" class="catalogo-minutos" data-duracao-livre min="5" max="720" step="1" inputmode="numeric" placeholder="Minutos" aria-label="Duração personalizada em minutos" hidden>';
    return `<div class="catalogo-configuracao" data-catalogo-configuracao>
        <p class="catalogo-vazio" data-vazio hidden></p>
        <section class="catalogo-grupo" data-grupo-simples aria-label="${plural}" hidden>
            <ul class="catalogo-lista" data-lista-simples></ul>
        </section>
        <section class="catalogo-grupo" data-grupo-combos aria-labelledby="catalogo-titulo-combos" hidden>
            <h2 id="catalogo-titulo-combos">Combos sugeridos</h2><ul class="catalogo-lista" data-lista-combos></ul>
        </section>
        <template data-linha-modelo>
            <li class="catalogo-linha" data-servico>
                <label class="catalogo-escolha"><input type="checkbox" data-selecionar><span data-nome-linha translate="no"></span><input class="catalogo-nome-linha" data-nome-edicao maxlength="80" autocomplete="off" hidden></label>
                <label class="catalogo-campo-linha"><span class="catalogo-sr" data-rotulo-preco>Preço em reais</span>
                    <span class="catalogo-preco"><span aria-hidden="true">R$</span>${preco}</span>
                </label>
                <div class="catalogo-campo-linha catalogo-tempo">
                    <label><span class="catalogo-sr" data-rotulo-duracao>Duração em minutos</span>${duracao}</label>
                    ${minutosLivres}
                </div>
                <div class="catalogo-linha-acoes" data-acoes-linha hidden>
                    <button type="button" data-editar title="Editar"><span data-icone-editar>${iconeEditar}</span><span data-icone-salvar hidden>${iconeSalvar}</span><span class="catalogo-sr">Editar</span></button>
                    <button type="button" data-excluir-servico title="Excluir">${iconeExcluir}<span class="catalogo-sr">Excluir</span></button>
                </div>
            </li>
        </template>
        <div class="catalogo-novo">
            <button class="catalogo-adicionar" type="button" data-adicionar-servico aria-controls="catalogo-editor" aria-expanded="false"><span aria-hidden="true">+</span> Adicionar ${singular}</button>
        </div>
        <div class="catalogo-editor" id="catalogo-editor" data-editor hidden>
            <h2 data-titulo-editor>Novo ${singular} personalizado</h2>
            <label class="configuracao-campo"><span data-rotulo-nome>Nome do ${singular}</span>
                <input data-nome-servico maxlength="80" autocomplete="off" placeholder="Digite o nome">
            </label>
            <div class="catalogo-pares">
                <label class="configuracao-campo">Preço (R$)${preco}</label>
                <div class="configuracao-campo catalogo-tempo">
                    <label class="configuracao-campo">Duração${duracao}</label>
                    ${minutosLivres}
                </div>
            </div>
            <label class="catalogo-opcao-combo" data-opcao-combo><input type="checkbox" data-tipo-combo> Salvar como combo</label>
            <div class="catalogo-editor-acoes">
                <button type="button" class="catalogo-confirmar" data-confirmar-servico>Adicionar</button>
                <button type="button" class="catalogo-cancelar" data-cancelar-servico>Cancelar</button>
            </div>
        </div>
        <p class="catalogo-aviso" role="status" aria-live="polite" data-aviso-catalogo></p>
        <p class="catalogo-aviso" role="status" aria-live="polite" data-catalogo-status></p>
        <button type="button" class="catalogo-cancelar" data-recarregar-catalogo hidden>Recarregar catálogo</button>
    </div>`;
}
