// Sem o menu do clique direito no site (dono, 14/12/2026: "tirar a função de clicar no botao direito na pagina").
// Nos campos de digitação o menu continua, para colar e corrigir no cadastro.
const CAMPO = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

document.addEventListener('contextmenu', (evento) => {
    if (evento.target instanceof Element && evento.target.closest(CAMPO)) return;
    evento.preventDefault();
});
