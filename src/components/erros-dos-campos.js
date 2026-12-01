// O erro aparece embaixo do próprio campo, em vermelho (30/11/2026; dono: "se a informação estiver inválida ou fora do
// formato esperado, deve aparecer erro e impedir o cadastro"). O campo fica inválido para o formulário
// (setCustomValidity) e marcado para o leitor de tela (aria-invalid e aria-describedby). O texto do erro entra na página,
// então o tradutor do site (src/i18n) também o traduz.

const avisos = new WeakMap();
let sequencia = 0;

function ligarDescricao(campo, id, ligar) {
    const ids = (campo.getAttribute('aria-describedby') || '').split(/\s+/).filter(item => item && item !== id);
    if (ligar) ids.push(id);
    if (ids.length) campo.setAttribute('aria-describedby', ids.join(' '));
    else campo.removeAttribute('aria-describedby');
}

/** Mostra (ou tira, com mensagem vazia) o erro do campo. Com `mostrar: false`, só marca o campo como inválido. */
export function marcarErro(campo, mensagem, { mostrar = true } = {}) {
    campo.setCustomValidity(mensagem || '');
    const aviso = avisos.get(campo);
    if (!mensagem || (!mostrar && !aviso)) {
        if (aviso && !mensagem) {
            aviso.remove();
            avisos.delete(campo);
            ligarDescricao(campo, aviso.id, false);
            campo.removeAttribute('aria-invalid');
        }
        return;
    }
    let atual = aviso;
    if (!atual) {
        atual = document.createElement('small');
        atual.className = 'campo-erro';
        atual.id = 'erro-do-campo-' + ++sequencia;
        (campo.closest('label') || campo.parentElement).append(atual);
        avisos.set(campo, atual);
        ligarDescricao(campo, atual.id, true);
    }
    atual.textContent = mensagem;
    campo.setAttribute('aria-invalid', 'true');
}

/** O campo já está mostrando um erro (então a regra volta a ser conferida a cada letra). */
export const mostraErro = campo => avisos.has(campo);

/** Leva a pessoa ao primeiro campo com erro. */
export function irAoErro(campo) {
    campo.focus({ preventScroll: true });
    campo.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
