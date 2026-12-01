import './cliente-inicio.js';
import React from 'react';
import { createRoot } from 'react-dom/client';
import PublicSite from '../../pages/PublicSite';
import { PublicTenantGate } from '../../components/public/PublicTenantGate';
import { initI18n } from '../../lib/i18n';
import '../../index.css';
import './tema-cliente.css';

// O app do cliente da Barbearia Ipê, montado como no index.tsx do Barber (rota #/site?t=<loja>).
initI18n().catch(() => undefined).then(() => {
  createRoot(document.getElementById('root')).render(<PublicTenantGate><PublicSite/></PublicTenantGate>);
});
