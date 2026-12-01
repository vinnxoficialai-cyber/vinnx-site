import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import FiscalModule from '../../pages/FiscalModule';
import { Relatorios } from '../../pages/Relatorios';
import { ContasBancarias } from '../../pages/ContasBancarias';
import { Dashboard } from '../../pages/Dashboard';
import { BarberDashboard } from '../../pages/BarberDashboard';
import Comissoes from '../../pages/Comissoes';
import { Agenda } from '../../pages/Agenda';
import { Notificacoes } from '../../pages/Notificacoes';
import { SubscriptionWorkspace } from '../../pages/assinaturas/SubscriptionWorkspace';
import { ToastProvider } from '../../components/Toast';
import { ConfirmProvider } from '../../components/ConfirmModal';
import { admin, dono, profissionalLogado } from './dados';
import { BottomNav } from '../../components/BottomNav';
import '../../index.css';
import './tema.css';

// O painel do Barber no tema escuro, como as outras telas do Barber no site.
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } });
const inicial = decodeURIComponent(location.hash.slice(1) || '/nota-fiscal/notas');
// O app do profissional é a tela de celular: sem o respiro lateral do painel.
const celular = inicial.startsWith('/profissional');
function Telas() {
  return <MemoryRouter initialEntries={[inicial]}>
    <main className="admin-native-app bg-background text-foreground" data-tela-alvo style={{ padding: celular ? '20px 16px' : '28px 32px', minHeight: '100vh' }}>
      <Routes>
        <Route path="/nota-fiscal/*" element={<FiscalModule isDarkMode currentUser={admin}/>}/>
        <Route path="/relatorios" element={<Relatorios currentUser={admin}/>}/>
        <Route path="/contas-bancarias" element={<ContasBancarias isDarkMode currentUser={admin}/>}/>
        <Route path="/painel" element={<Dashboard currentUser={dono}/>}/>
        <Route path="/profissional" element={<><BarberDashboard currentUser={profissionalLogado}/><BottomNav currentUser={profissionalLogado} onOpenMenu={() => {}} appearance="dark"/></>}/>
        <Route path="/comissoes" element={<Comissoes currentUser={admin}/>}/>
        <Route path="/agenda" element={<Agenda isDarkMode currentUser={admin}/>}/>
        <Route path="/notificacoes" element={<Notificacoes isDarkMode currentUser={admin}/>}/>
        <Route path="/assinaturas/*" element={<SubscriptionWorkspace currentUser={admin}/>}/>
      </Routes>
    </main>
  </MemoryRouter>;
}
createRoot(document.getElementById('root')).render(<QueryClientProvider client={queryClient}>
  <ToastProvider><ConfirmProvider><Telas/></ConfirmProvider></ToastProvider>
</QueryClientProvider>);
