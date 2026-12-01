import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes, NavLink } from 'react-router-dom';
import { SincronizarTela } from 'demo:sincronizar-tela';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Services } from '../../pages/Services';
import { Agenda } from '../../pages/Agenda';
import { AdminLightThemeStyle } from '../../components/AdminLightThemeLab';
import { ToastProvider } from '../../components/Toast';
import { ConfirmProvider } from '../../components/ConfirmModal';
import { Modal } from '../../components/ui/Modal';
import { setActiveTerminology } from '../../lib/terminology';
import { admin, services, readOnly } from './dados';
import '../../staging/system-utilities.css';
import '../../staging/system-shell.css';
import './visual.css';

setActiveTerminology('clinic');
const queryClient = new QueryClient({defaultOptions:{queries:{retry:false,refetchOnWindowFocus:false}}});
const paginaInicial = location.hash === '#agenda' ? '/agenda' : '/services';
function AgendaDeConsulta() {
  const [reserva, selecionar] = useState(null);
  const [modo, setModo] = useState('grid');
  useEffect(()=>{
    const consultar = ({detail})=>selecionar(detail);
    const atualizar = ({detail})=>setModo(detail.viewMode);
    window.addEventListener('book-demo-consultar',consultar);
    window.addEventListener('agenda-mobile-controls-state',atualizar);
    return ()=>{
      window.removeEventListener('book-demo-consultar',consultar);
      window.removeEventListener('agenda-mobile-controls-state',atualizar);
    };
  },[]);
  const trocar = ()=>window.dispatchEvent(new CustomEvent('agenda-mobile-controls-command',{detail:{command:'toggle-view'}}));
  return <>
    <button type="button" className="book-demo-modo" onClick={trocar}>{modo==='grid'?'Ver lista do dia':'Ver grade do dia'}</button>
    <Agenda isDarkMode={false} currentUser={admin}/>
    <Modal open={Boolean(reserva)} onClose={()=>selecionar(null)} title="Detalhes do agendamento" size="sm">
      {reserva && <dl className="book-demo-detalhe">
        {[['Cliente',reserva.client],['Procedimento',reserva.serviceName],['Profissional',reserva.barberName],
          ['Data',new Date(reserva.year,reserva.month,reserva.date).toLocaleDateString('pt-BR')],
          ['Horário',reserva.startTime+' – '+reserva.endTime],
          ['Valor',reserva.price.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})]].map(([rotulo,valor])=><div key={rotulo}><dt>{rotulo}</dt><dd>{valor}</dd></div>)}
      </dl>}
    </Modal>
  </>;
}
function Demonstracao() {
  return <MemoryRouter initialEntries={[paginaInicial]}>
    <SincronizarTela/>
    <AdminLightThemeStyle theme="clinical"/>
    <header className="book-demo-menu">
      <strong>Clínica Ipê <span>· Dados fictícios · Somente consulta</span></strong>
      <nav aria-label="Telas do admin do Book">
        <NavLink to="/services">Procedimentos e preços</NavLink>
        <NavLink to="/agenda">Agenda da clínica</NavLink>
      </nav>
    </header>
    <main className="book-demo-area admin-native-app">
      <Routes>
        <Route path="/services" element={<Services services={services} setServices={readOnly} currentUser={admin}/>}/>
        <Route path="/agenda" element={<AgendaDeConsulta/>}/>
      </Routes>
    </main>
  </MemoryRouter>;
}
createRoot(document.getElementById('root')).render(<QueryClientProvider client={queryClient}>
  <ToastProvider><ConfirmProvider><Demonstracao/></ConfirmProvider></ToastProvider>
</QueryClientProvider>);
