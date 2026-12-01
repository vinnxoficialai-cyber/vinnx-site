import './ambiente.js';
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { SincronizarTela } from 'demo:sincronizar-tela';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Services } from 'barber/pages/Services';
import { Agenda } from 'barber/pages/Agenda';
import { ToastProvider } from 'barber/components/Toast';
import { ConfirmProvider } from 'barber/components/ConfirmModal';
import { DadosDaVisita, useAppData } from './dados.jsx';
import { visitante } from './exemplos.js';
import 'barber/index.css';

function Painel() {
    const {services, setServices} = useAppData();
    const {pathname} = useLocation();
    const [modo, setModo] = useState('grid');
    useEffect(() => {
        const atualizar = event => setModo(event.detail.viewMode);
        window.addEventListener('agenda-mobile-controls-state', atualizar);
        return () => window.removeEventListener('agenda-mobile-controls-state', atualizar);
    }, []);
    return <>
        <nav className="demo-navegacao" aria-label="Telas da demonstração">
            <NavLink to="/services">Serviços e preços</NavLink>
            <NavLink to="/agenda">Agenda da equipe</NavLink>
            {pathname === '/agenda' && <button className="demo-lista" onClick={() =>
                window.dispatchEvent(new CustomEvent('agenda-mobile-controls-command', {detail: {command: 'toggle-view'}}))
            }>{modo === 'grid' ? 'Ver lista' : 'Ver grade'}</button>}
        </nav>
        <main className="demo-conteudo">
            <Routes>
                <Route path="/services" element={<Services services={services} setServices={setServices} currentUser={visitante} />} />
                <Route path="/agenda" element={<Agenda isDarkMode currentUser={visitante} />} />
            </Routes>
        </main>
    </>;
}
const consultas = new QueryClient({defaultOptions:{queries:{retry:false,refetchOnWindowFocus:false}}});
createRoot(document.getElementById('root')).render(
    <MemoryRouter initialEntries={['/services']}>
        <SincronizarTela />
        <QueryClientProvider client={consultas}>
            <DadosDaVisita><ToastProvider><ConfirmProvider><Painel /></ConfirmProvider></ToastProvider></DadosDaVisita>
        </QueryClientProvider>
    </MemoryRouter>
);
