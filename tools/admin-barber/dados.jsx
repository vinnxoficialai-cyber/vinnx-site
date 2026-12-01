import React, { createContext, useContext, useMemo, useState } from 'react';
import { unidade, membros, vinculos, clientes, expedientes, servicosIniciais, criarAgenda } from './exemplos.js';

const Contexto = createContext(null);
const vazia = [];
const unidades = [unidade];
const semTroca = () => {};
const configuracao = { startHour: 8, endHour: 18, slotInterval: 30 };
const selecao = {
    selectedUnitId: unidade.id, effectiveUnitId: unidade.id, setSelectedUnitId: semTroca, units: unidades,
    activeUnits: unidades, onlyOperableUnitId: unidade.id, soleUnitId: unidade.id, isFiltering: true, networkActiveUnitCount: 1
};
export function DadosDaVisita({children}) {
    const [services, setServices] = useState(servicosIniciais);
    const [calendarEvents, setCalendarEvents] = useState(criarAgenda);
    const dados = useMemo(() => ({
        settings: { agendaSettings: configuracao, agenda: configuracao }, services, setServices, calendarEvents, setCalendarEvents,
        filteredServices: services, filteredCalendarEvents: calendarEvents, units: unidades, members: membros, filteredMembers: membros,
        clients: clientes, filteredClients: clientes, unitMembers: vinculos, workSchedules: expedientes, workSchedulesLoaded: true,
        workScheduleExceptions: vazia, professionalUnitServices: vazia, professionalUnitServicesLoaded: true, clientInteractions: vazia,
        subscriptions: vazia, filteredSubscriptions: vazia, subscriptionPlans: vazia, permissions: vazia, comandas: vazia,
        filteredComandas: vazia, products: vazia, filteredProducts: vazia, transactions: vazia, loading: false,
        selectionIsArchived: false, refresh: async () => {}, ...selecao
    }), [services, calendarEvents]);
    return <Contexto.Provider value={dados}>{children}</Contexto.Provider>;
}
export const useAppData = () => useContext(Contexto);
export const useFilteredData = useAppData;
export const useSelectedUnit = () => selecao;
