// O app do cliente da clínica (pages/PublicSite.tsx) com os dados fictícios de cliente-preparo.js.
import './cliente-preparo';
import React from 'react';
import { createRoot } from 'react-dom/client';
import PublicSite from '../../pages/PublicSite';
import { PublicTenantGate } from '../../components/public/PublicTenantGate';
import { initI18n } from '../../lib/i18n';
import '../../staging/system-utilities.css';
import '../../staging/public-shell.css';
import './cliente.css';

initI18n().catch(() => undefined).then(() => {
  createRoot(document.getElementById('root')).render(<PublicTenantGate><PublicSite/></PublicTenantGate>);
});
