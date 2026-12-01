// O iframe tem origem opaca. As preferências das telas só existem durante esta visita.
function armazenamentoVolatil() {
    const valores = new Map();
    return {
        get length() { return valores.size; },
        getItem(chave) { return valores.get(String(chave)) ?? null; },
        setItem(chave, valor) { valores.set(String(chave), String(valor)); },
        removeItem(chave) { valores.delete(String(chave)); },
        clear() { valores.clear(); },
        key(indice) { return [...valores.keys()][indice] ?? null; }
    };
}
globalThis.memoriaLocalDaDemo = armazenamentoVolatil();
globalThis.memoriaSessaoDaDemo = armazenamentoVolatil();

// O produto salva pelo evento de submit do React. Dentro do iframe sem allow-forms,
// disparamos somente esse evento local; não há submissão HTML nem destino de rede.
document.addEventListener('click', event => {
    const botao = event.target.closest?.('button[type="submit"][form="service-form"]');
    if (!botao?.form || botao.disabled) return;
    event.preventDefault();
    if (botao.form.reportValidity()) {
        botao.form.dispatchEvent(new SubmitEvent('submit', {bubbles: true, cancelable: true, submitter: botao}));
    }
}, true);
