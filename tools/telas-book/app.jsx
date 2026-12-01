import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import FiscalModule from '../../pages/FiscalModule';
import { Relatorios } from '../../pages/Relatorios';
import { ContasBancarias } from '../../pages/ContasBancarias';
import { BarberDashboard } from '../../pages/BarberDashboard';
import { Dashboard } from '../../pages/Dashboard';
import { Comissoes } from '../../pages/Comissoes';
import { Agenda } from '../../pages/Agenda';
import { Notificacoes } from '../../pages/Notificacoes';
import { SubscriptionWorkspace } from '../../pages/assinaturas/SubscriptionWorkspace';
import { AdminLightThemeStyle } from '../../components/AdminLightThemeLab';
import { ToastProvider } from '../../components/Toast';
import { ConfirmProvider } from '../../components/ConfirmModal';
import { RolePreviewProvider } from '../../context/RolePreviewContext';
import { setActiveTerminology } from '../../lib/terminology';
import { admin, profissionais } from './dados';
import '../../staging/system-utilities.css';
import '../../staging/system-shell.css';
import './visual.css';

setActiveTerminology('clinic');
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } });
const inicial = decodeURIComponent(location.hash.slice(1) || '/nota-fiscal/notas');
function Telas() {
  return <MemoryRouter initialEntries={[inicial]}>
    <AdminLightThemeStyle theme="clinical"/>
    <main className="book-demo-area admin-native-app" data-tela-alvo style={{ padding: 'clamp(14px, 3vw, 28px) clamp(14px, 3vw, 32px)', minHeight: '100vh' }}>
      <Routes>
        <Route path="/nota-fiscal/*" element={<FiscalModule isDarkMode={false} currentUser={admin}/>}/>
        <Route path="/relatorios" element={<Relatorios currentUser={admin}/>}/>
        <Route path="/contas-bancarias" element={<ContasBancarias isDarkMode={false} currentUser={admin}/>}/>
        <Route path="/profissional" element={<BarberDashboard currentUser={profissionais[0]}/>}/>
        <Route path="/painel" element={<Dashboard currentUser={admin}/>}/>
        <Route path="/comissoes" element={<Comissoes currentUser={admin}/>}/>
        <Route path="/agenda" element={<Agenda isDarkMode={false} currentUser={admin}/>}/>
        <Route path="/notificacoes" element={<Notificacoes isDarkMode={false} currentUser={admin}/>}/>
        <Route path="/assinaturas/*" element={<SubscriptionWorkspace currentUser={admin}/>}/>
      </Routes>
    </main>
  </MemoryRouter>;
}
createRoot(document.getElementById('root')).render(<QueryClientProvider client={queryClient}>
  <ToastProvider><ConfirmProvider><RolePreviewProvider><Telas/></RolePreviewProvider></ConfirmProvider></ToastProvider>
</QueryClientProvider>);
