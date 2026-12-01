// A imagem ou o vídeo da tela do cliente, no cadastro do teste (30/11/2026; dono: "qual imagem voce gostaria que aparece na
// tela do cliente ou video"; "Sim, seguir"). Substitui a "Logomarca ou foto de perfil" da etapa Negócio.
//
// O cadastro vai ao produto num POST de formulário pequeno (~410 KB), onde o arquivo não cabe. Então, assim que a pessoa
// escolhe o arquivo, o site pede ao produto um endereço de envio de uso único (`POST /api/cadastro-midia`, na mesma origem
// de `/api/cadastro-oferta`), sobe o arquivo direto para o armazenamento do produto e guarda só o caminho. No cadastro vai
// `configuracao.midiaCliente = {caminho, tipo}`; o produto põe o arquivo como fundo da tela do cliente ao criar a loja.
// Contrato: o mesmo nos dois produtos (Barber e Book).

const MB = 1024 * 1024;
// O vídeo vai até 15.000.000 bytes: é o limite do armazenamento da loja (`store-assets`) no Barber e no Book, para onde o
// arquivo é copiado; acima disso a cópia falharia.
export const LIMITES_DA_MIDIA = Object.freeze({ 'image/jpeg': 5 * MB, 'image/png': 5 * MB, 'image/webp': 5 * MB, 'video/mp4': 15000000 });
const EXTENSAO = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'video/mp4': 'mp4' };
const CAMINHO = /^cadastro\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp|mp4)$/;
const MENSAGENS = {
    MIDIA_INVALIDA: 'Escolha uma logomarca JPG, PNG ou WebP, ou um vídeo MP4.',
    MIDIA_GRANDE: 'O arquivo passa do limite: logomarca até 5 MB e vídeo até 15 MB.',
    MIDIA_LIMITE: 'Muitos envios seguidos. Tente de novo daqui a pouco.',
};
const FALHOU = 'Não foi possível enviar o arquivo. Tente de novo.';

/** O que foi enviado e guardado no rascunho; só o formato certo volta. */
export function midiaValida(valor) {
    if (!valor || typeof valor !== 'object' || typeof valor.caminho !== 'string' || typeof valor.tipo !== 'string') return null;
    if (!CAMINHO.test(valor.caminho) || !EXTENSAO[valor.tipo] || !valor.caminho.endsWith('.' + EXTENSAO[valor.tipo])) return null;
    return { caminho: valor.caminho, tipo: valor.tipo, nome: typeof valor.nome === 'string' ? valor.nome.slice(0, 120) : '' };
}

/** O arquivo escolhido: o motivo da recusa, ou '' quando pode ir. */
export function recusaDoArquivo(arquivo) {
    const limite = LIMITES_DA_MIDIA[arquivo?.type];
    if (!limite) return MENSAGENS.MIDIA_INVALIDA;
    if (!(arquivo.size > 0) || arquivo.size > limite) return MENSAGENS.MIDIA_GRANDE;
    return '';
}

function subir(url, arquivo, aoAvancar) {
    return new Promise((ok, falha) => {
        const pedido = new XMLHttpRequest();
        pedido.open('PUT', url);
        pedido.timeout = 10 * 60 * 1000;
        pedido.upload.onprogress = (evento) => { if (evento.lengthComputable) aoAvancar(evento.loaded / evento.total); };
        pedido.onload = () => (pedido.status >= 200 && pedido.status < 300 ? ok() : falha(new Error(FALHOU)));
        pedido.onerror = pedido.ontimeout = pedido.onabort = () => falha(new Error(FALHOU));
        // Como o uploadToSignedUrl do supabase-js: FormData com o cacheControl e o arquivo no campo vazio.
        const corpo = new FormData();
        corpo.append('cacheControl', '3600');
        corpo.append('', arquivo);
        pedido.send(corpo);
    });
}

export function iniciarMidiaCliente(raiz, { destino, ocupado, avisar, salvar }) {
    const entrada = raiz.querySelector('input[name="arquivoMidia"]');
    const imagem = raiz.querySelector('[data-midia-imagem]');
    const video = raiz.querySelector('[data-midia-video]');
    const nome = raiz.querySelector('[data-midia-nome]');
    const remover = raiz.querySelector('[data-remover-midia]');
    let atual = null;
    let envio = 0;
    let enviando = false;
    let previa = '';

    function mostrar(arquivo) {
        if (previa) { URL.revokeObjectURL(previa); previa = ''; }
        imagem.hidden = video.hidden = true;
        imagem.removeAttribute('src');
        video.removeAttribute('src');
        if (atual && arquivo) {
            previa = URL.createObjectURL(arquivo);
            if (atual.tipo.startsWith('video/')) { video.src = previa; video.hidden = false; video.play?.().catch(() => {}); }
            else { imagem.src = previa; imagem.hidden = false; }
        }
        // Depois de recarregar a página o arquivo já está no produto e não há prévia local: fica o nome.
        nome.hidden = !atual || Boolean(arquivo);
        nome.textContent = atual ? (atual.tipo.startsWith('video/') ? 'Vídeo enviado' : 'Logomarca enviada') + (atual.nome ? ': ' + atual.nome : '') : '';
        remover.hidden = !atual;
    }
    function terminar(id) {
        if (id !== envio) return;
        enviando = false;
        entrada.value = '';
        ocupado(false);
    }

    entrada.addEventListener('change', async () => {
        const arquivo = entrada.files[0];
        if (!arquivo) return;
        const recusa = recusaDoArquivo(arquivo);
        if (recusa) { entrada.value = ''; avisar(recusa); return; }
        const id = ++envio;
        enviando = true;
        ocupado(true);
        const tipo = arquivo.type;
        const rotulo = tipo.startsWith('video/') ? 'o vídeo' : 'a logomarca';
        avisar('Enviando ' + rotulo + '…');
        try {
            const resposta = await fetch(new URL('/api/cadastro-midia', destino), {
                method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tipo, tamanho: arquivo.size }),
                signal: AbortSignal.timeout(20000),
            });
            const corpo = await resposta.json().catch(() => ({}));
            if (!resposta.ok) throw new Error(MENSAGENS[corpo?.code] || FALHOU);
            const recebido = midiaValida({ caminho: corpo?.caminho, tipo });
            if (!recebido || typeof corpo.url !== 'string' || !/^https?:\/\//.test(corpo.url)) throw new Error(FALHOU);
            await subir(corpo.url, arquivo, (parte) => {
                if (id === envio) avisar('Enviando ' + rotulo + '… ' + Math.round(parte * 100) + '%');
            });
            if (id !== envio) return;
            atual = { ...recebido, nome: arquivo.name.slice(0, 120) };
            mostrar(arquivo);
            avisar('');
            salvar();
        } catch (erro) {
            if (id === envio) avisar(erro?.message && Object.values(MENSAGENS).includes(erro.message) ? erro.message : FALHOU);
        } finally {
            terminar(id);
        }
    });
    remover.addEventListener('click', () => {
        const id = ++envio;
        terminar(id);
        atual = null;
        mostrar(null);
        avisar('');
        salvar();
    });

    return {
        /** {caminho, tipo, nome} do que já foi enviado, ou null. */
        valor: () => (atual ? { ...atual } : null),
        enviando: () => enviando,
        restaurar(valor) {
            const id = ++envio;
            terminar(id);
            atual = midiaValida(valor);
            mostrar(null);
        },
        /** Fechar ou voltar no meio de um envio: o envio em andamento deixa de valer. */
        cancelar() { if (enviando) terminar(++envio); },
    };
}
