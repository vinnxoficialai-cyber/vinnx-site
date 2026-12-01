const video = document.querySelector('#video-abertura');
const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)');
const trilhaClinicas = video.querySelector('#clinicas-em-cena');

if (trilhaClinicas) {
    const marcas = document.querySelectorAll('.marca-clinica-em-cena [data-clinica]');
    const trilha = trilhaClinicas.track;
    function mostrarMarcaEmCena() {
        const clinica = trilha.activeCues?.[0]?.id || 'shanti';
        for (const marca of marcas) {
            marca.hidden = marca.dataset.clinica !== clinica;
        }
    }
    trilha.addEventListener('cuechange', mostrarMarcaEmCena);
    trilha.mode = 'hidden';
    mostrarMarcaEmCena();
}

function respeitarPreferencia() {
    if (movimentoReduzido.matches) {
        video.pause();
    } else {
        video.play().catch(() => {
            // O navegador pode bloquear a reprodução automática. A capa continua disponível.
        });
    }
}

movimentoReduzido.addEventListener('change', respeitarPreferencia);
respeitarPreferencia();
