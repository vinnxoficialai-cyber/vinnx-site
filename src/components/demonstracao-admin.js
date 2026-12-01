import './apresentacao-admin.js';

const video = document.querySelector('.demo-admin-palco video');
const preferencia = matchMedia('(prefers-reduced-motion: reduce)');
let visivel = false;

function reproduzirQuandoVisivel() {
    if (visivel && !document.hidden && !preferencia.matches) {
        video.play().catch(() => { /* O pôster continua visível se o navegador bloquear a reprodução. */ });
    } else {
        video.pause();
    }
}
new IntersectionObserver(([entrada]) => {
    visivel = entrada.intersectionRatio >= .35;
    reproduzirQuandoVisivel();
}, { threshold: [0, .35] }).observe(video);
document.addEventListener('visibilitychange', reproduzirQuandoVisivel);
preferencia.addEventListener('change', reproduzirQuandoVisivel);
