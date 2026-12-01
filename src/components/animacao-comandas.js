import { GifReader } from 'omggif';

const card = document.querySelector('[data-demonstracao-gif]');
const imagem = card.querySelector('img');
const canvas = card.querySelector('canvas');
const pausa = card.querySelector('button[aria-controls]');
const etapa = card.querySelector('[data-segunda-etapa]');
const primeiraEtapa = etapa.textContent;
const trocaEmMs = Number(etapa.dataset.trocaMs);
const movimento = matchMedia('(prefers-reduced-motion: reduce)');
let pausaManual = movimento.matches;
let visivel = false;
let carregando = false;
let tocarQuadros;

function sincronizar() {
    tocarQuadros?.(visivel && !document.hidden && !pausaManual);
    pausa.textContent = pausaManual ? 'Reproduzir' : 'Pausar';
}

// O navegador exibe o próprio GIF. Desenhar seus quadros permite pausar e retomar no mesmo instante.
async function prepararPausa() {
    const resposta = await fetch(imagem.src);
    if (!resposta.ok) throw new Error('Falha ao carregar a demonstração.');
    const gif = new GifReader(new Uint8Array(await resposta.arrayBuffer()));
    const contexto = canvas.getContext('2d');
    if (!contexto) return;
    canvas.width = gif.width;
    canvas.height = gif.height;
    const pixels = contexto.createImageData(gif.width, gif.height);
    const duracoes = Array.from({ length: gif.numFrames() }, (_, i) => gif.frameInfo(i).delay * 10);
    let quadro = 0;
    let inicioDoQuadro = 0;
    let restante = duracoes[0];
    let venceEm = 0;
    let timer;

    function desenhar() {
        gif.decodeAndBlitFrameRGBA(quadro, pixels.data);
        contexto.putImageData(pixels, 0, 0);
        etapa.textContent = inicioDoQuadro < trocaEmMs ? primeiraEtapa : etapa.dataset.segundaEtapa;
    }

    function avancar() {
        timer = undefined;
        inicioDoQuadro += duracoes[quadro];
        quadro = (quadro + 1) % duracoes.length;
        if (quadro === 0) inicioDoQuadro = 0;
        restante = duracoes[quadro];
        desenhar();
        sincronizar();
    }

    tocarQuadros = (tocar) => {
        if (tocar && timer === undefined) {
            venceEm = performance.now() + restante;
            timer = setTimeout(avancar, restante);
        } else if (!tocar && timer !== undefined) {
            clearTimeout(timer);
            timer = undefined;
            restante = Math.max(0, venceEm - performance.now());
        }
    };
    desenhar();
    canvas.hidden = false;
    imagem.closest('picture').hidden = true;
    pausa.hidden = false;
    sincronizar();
}

new IntersectionObserver(([entrada]) => {
    visivel = entrada.isIntersecting;
    if (visivel && !carregando) {
        carregando = true;
        prepararPausa().catch(() => { carregando = false; });
    }
    sincronizar();
}).observe(card);
pausa.addEventListener('click', () => {
    pausaManual = !pausaManual;
    sincronizar();
});
movimento.addEventListener('change', () => {
    pausaManual = movimento.matches;
    sincronizar();
});
document.addEventListener('visibilitychange', sincronizar);


