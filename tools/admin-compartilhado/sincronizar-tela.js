import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const rotas = ['/services', '/agenda'];

function elementoRolavel(rota) {
    if (rota === '/agenda') {
        const grade = document.querySelector('.agenda-day-scroll');
        if (grade && grade.clientHeight > 0 && grade.scrollHeight > grade.clientHeight + 1
            && /^(auto|scroll)$/.test(getComputedStyle(grade).overflowY)) return grade;
    }
    return document.scrollingElement;
}

export function SincronizarTela() {
    const { pathname } = useLocation();
    const navegar = useNavigate();
    const passeio = useRef(null);
    const interrompido = useRef(false);
    const quadro = useRef(0);

    function aplicar(rotaAtual) {
        if (quadro.current) cancelAnimationFrame(quadro.current);
        quadro.current = requestAnimationFrame(() => {
            quadro.current = 0;
            const pedido = passeio.current;
            if (interrompido.current || !pedido || pedido.rota !== rotaAtual) return;
            const elemento = elementoRolavel(rotaAtual);
            if (!elemento) return;
            if (elemento !== document.scrollingElement) document.scrollingElement.scrollTop = 0;
            const celular = window.matchMedia('(max-width: 767px)').matches;
            const alturasDeLeitura = celular ? (pedido.somenteCelular ? 4.9 : 2.8) : 4;
            const maximoRolavel = Math.max(0, elemento.scrollHeight - elemento.clientHeight);
            const limite = Math.min(maximoRolavel, window.innerHeight * alturasDeLeitura);
            elemento.scrollTo({top: Math.round(pedido.progresso * limite), behavior: 'instant'});
        });
    }

    useLayoutEffect(() => {
        aplicar(pathname);
        return () => cancelAnimationFrame(quadro.current);
    }, [pathname]);

    useEffect(() => {
        function receber(evento) {
            if (evento.source !== window.parent) return;
            const dados = evento.data;
            if (!rotas.includes(dados?.rota)) return;
            if (dados.tipo === 'vinnx:passeio') {
                if (!Number.isFinite(dados.progresso)) return;
                if (dados.retomar === true) interrompido.current = false;
                if (interrompido.current) return;
                passeio.current = {
                    rota: dados.rota,
                    progresso: Math.min(1, Math.max(0, dados.progresso)),
                    somenteCelular: dados.somenteCelular === true
                };
                if (dados.rota !== pathname) navegar(dados.rota, {replace: true});
                else aplicar(pathname);
            } else if (dados.tipo === 'vinnx:abrir-tela') {
                passeio.current = null;
                if (dados.rota !== pathname) navegar(dados.rota, {replace: true});
            }
        }
        window.addEventListener('message', receber);
        return () => window.removeEventListener('message', receber);
    }, [navegar, pathname]);

    useEffect(() => {
        if (window.parent === window) return;
        function interromper(evento) {
            if (!evento.isTrusted) return;
            interrompido.current = true;
            passeio.current = null;
            cancelAnimationFrame(quadro.current);
            window.parent.postMessage({tipo: 'vinnx:interagir'}, '*');
        }
        function avisar(evento) {
            if (!evento.isTrusted || evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
            const rota = evento.target.closest?.('nav a')?.getAttribute('href');
            if (rotas.includes(rota)) window.parent.postMessage({tipo: 'vinnx:tela-selecionada', rota}, '*');
        }
        for (const evento of ['pointerdown', 'wheel', 'keydown']) {
            document.addEventListener(evento, interromper, {capture: true, passive: true});
        }
        document.addEventListener('click', avisar);
        window.parent.postMessage({tipo: 'vinnx:visor-pronto'}, '*');
        return () => {
            for (const evento of ['pointerdown', 'wheel', 'keydown']) document.removeEventListener(evento, interromper, true);
            document.removeEventListener('click', avisar);
        };
    }, []);

    return null;
}
