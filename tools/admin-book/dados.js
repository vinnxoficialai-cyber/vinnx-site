// Todo o conteúdo desta clínica é inventado para a demonstração pública.
import { operationalClockCarrier } from '../../lib/operationalTime.js';
import { getTimeZone } from '../../lib/i18n/store';
import { defaultTimeZoneForRegion } from '../../lib/regionProfile';

export const unidade = { id: 'unidade-ipe', name: 'Clínica Ipê', active: true, isActive: true, status: 'active', timezone: 'America/Sao_Paulo' };
export const admin = { id: 'equipe-ipe', name: 'Equipe da clínica', role: 'Admin', status: 'Active', active: true };
export const profissionais = ['Lia Monteiro', 'Bia Alves', 'Nina Duarte'].map((name, i) => ({
  id: 'profissional-' + i, name, role: 'Barber', status: 'Active', active: true, actsAsProfessional: true,
}));
const exemplos = [
  ['Limpeza de pele', 'Higienização e cuidados com a pele.', 'procedimento', 140, 45, 35],
  ['Avaliação facial', 'Primeira avaliação para planejar os cuidados com a pele.', 'consulta', 80, 30, 20],
  ['Drenagem linfática', 'Sessão de drenagem corporal.', 'procedimento', 160, 60, 40],
  ['Hidratação facial', 'Sessão de hidratação para o rosto.', 'procedimento', 110, 40, 25],
  ['Massagem relaxante', 'Atendimento de massagem corporal.', 'procedimento', 150, 50, 30],
  ['Retorno de avaliação', 'Consulta de acompanhamento.', 'retorno', 60, 20, 12],
  ['Massagem facial', 'Manobras suaves no rosto, pescoço e colo.', 'procedimento', 100, 35, 25],
  ['Avaliação corporal', 'Conversa inicial e planejamento dos cuidados corporais.', 'consulta', 90, 40, 22],
  ['Esfoliação corporal', 'Esfoliação e aplicação de hidratante corporal.', 'procedimento', 130, 45, 32],
  ['Design de sobrancelhas', 'Ajuste dos fios ao formato natural das sobrancelhas.', 'procedimento', 65, 30, 15],
  ['Máscara facial hidratante', 'Aplicação de máscara e finalização para o rosto.', 'procedimento', 95, 35, 22],
  ['Massagem nos pés', 'Massagem relaxante dos pés e tornozelos.', 'procedimento', 85, 30, 20],
  ['Hidratação corporal', 'Aplicação de hidratante em uma sessão corporal.', 'procedimento', 145, 50, 35],
  ['Acompanhamento facial', 'Revisão dos cuidados e da rotina facial.', 'retorno', 70, 25, 16],
  ['Argiloterapia facial', 'Máscara de argila escolhida na avaliação.', 'procedimento', 105, 40, 24],
  ['Massagem com pedras quentes', 'Massagem corporal realizada com pedras aquecidas.', 'procedimento', 180, 60, 45],
  ['Spa das mãos', 'Esfoliação suave e hidratação das mãos.', 'procedimento', 75, 30, 18],
  ['Spa dos pés', 'Escalda-pés, esfoliação e hidratação.', 'procedimento', 105, 45, 26],
  ['Avaliação de rotina facial', 'Revisão dos hábitos diários de cuidado com a pele.', 'consulta', 85, 35, 20],
  ['Massagem de costas', 'Massagem localizada na região das costas.', 'procedimento', 100, 35, 23],
  ['Design e tonalização de sobrancelhas', 'Desenho e aplicação de tonalizante nos fios.', 'procedimento', 90, 40, 22],
  ['Cuidado de pescoço e colo', 'Higienização, máscara e hidratação da região.', 'procedimento', 120, 40, 30],
  ['Acompanhamento corporal', 'Reavaliação dos cuidados corporais planejados.', 'retorno', 75, 25, 18],
  ['Ritual relaxante', 'Escalda-pés seguido de massagem corporal.', 'procedimento', 200, 75, 50],
];
export const services = exemplos.map(([name, description, category, price, duration, cost], i) => ({
  id:'procedimento-'+i, name, description, category, categories:[category], price, duration, cost,
  active:true, type:'One-Time', unitId:unidade.id, allowedUnitIds:[unidade.id], commission:0, assistantCommission:0,
  allowsOnlineBooking:true, registerAllProfessionals:true, unitDurations:{},unitScope:'all',returnOfferSurface:'none',translations:{},
}));
const reservas = [
  ['09:00','09:45','Alice Luz',0,0],['09:00','10:00','Clara Diniz',2,1],
  ['09:30','10:00','Júlia Dias',1,2],['10:00','11:00','Heitor Reis',2,0],
  ['10:15','10:45','Lara Melo',1,1],['10:30','11:15','Cecília Costa',0,2],
  ['11:15','11:45','Maia Nunes',1,0],['11:00','11:45','Téo Reis',0,1],['11:30','12:30','Flora Moura',2,2],
];
export const clients=reservas.map((r,i)=>({id:'cliente-'+i,name:r[2],unitId:unidade.id,active:true}));
const hoje=operationalClockCarrier(new Date(),getTimeZone() || defaultTimeZoneForRegion());
const minutos=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
const calendarEvents=[];
for(let offset=-7;offset<=7;offset++){
  const dia=new Date(hoje);dia.setDate(dia.getDate()+offset);
  reservas.forEach(([startTime,endTime,client,indiceServico,indiceProfissional],i)=>{
    if(offset!==0 && (i+offset)%3===0)return;
    const service=services[indiceServico], member=profissionais[indiceProfissional];
    calendarEvents.push({id:'mock-agenda-ipe-'+offset+'-'+i,type:'appointment',title:client+' · '+service.name,
      unitId:unidade.id,startTime,endTime,year:dia.getFullYear(),month:dia.getMonth(),date:dia.getDate(),
      client,clientName:client,clientId:clients[i].id,serviceId:service.id,serviceName:service.name,price:service.price,
      duration:minutos(endTime)-minutos(startTime),barberId:member.id,barberName:member.name,status:'confirmed',source:'manual'});
  });
}
const unitMembers=[...profissionais,admin].map((u,i)=>({id:'vinculo-'+i,userId:u.id,unitId:unidade.id,agendaPosition:i+1,receivesBooking:true,active:true}));
const workSchedules=profissionais.flatMap(p=>Array.from({length:7},(_,dayOfWeek)=>({id:p.id+'-'+dayOfWeek,memberId:p.id,unitId:unidade.id,dayOfWeek,startTime:'08:00',endTime:'18:00',isOff:false})));
const empty=[];
export const readOnly=()=>{throw new Error('Esta demonstração permite somente a consulta.');};
const noop=()=>{};
const units=[unidade];
const settings={agendaSettings:{startHour:8,endHour:18},agenda:{startHour:8,endHour:18}};
const app={settings,loading:false,refresh:async()=>({status:'ok'}),services,calendarEvents,clients,members:profissionais,units,unitMembers,workSchedules,
  workSchedulesLoaded:true,workScheduleExceptions:empty,permissions:empty,professionalUnitServices:empty,professionalUnitServicesLoaded:true,
  clientInteractions:empty,subscriptionPlans:empty,comandas:empty,products:empty,subscriptions:empty,transactions:empty,
  setCalendarEvents:readOnly,setComandas:readOnly,setWorkScheduleExceptions:readOnly};
const selection={selectedUnitId:unidade.id,effectiveUnitId:unidade.id,selectedUnit:unidade,setSelectedUnitId:noop,units,activeUnits:units,networkActiveUnitCount:1,onlyOperableUnitId:unidade.id,soleUnitId:unidade.id,isFiltering:true};
const filter={...selection,filteredServices:services,filteredCalendarEvents:calendarEvents,filteredClients:clients,filteredMembers:profissionais,filteredComandas:empty,filteredProducts:empty,filteredSubscriptions:empty,selectionIsArchived:false};
const permitida=path=>path==='/agenda'||path==='/services';
const permissoes={isAdminOrManager:false,canAccess:permitida,canViewAllData:permitida,canEdit:()=>false,canDelete:()=>false,canCreate:()=>false,
  canPerform:(path,action)=>permitida(path)&&['view','viewAll','viewFinancial'].includes(action),effectiveMatrix:{}};
export const useSelectedUnit=()=>selection,useFilteredData=()=>filter,useAppData=()=>app,usePermissions=()=>permissoes;
const padrao=(_chave,fallback='')=>fallback;
export const useBarberAppSettings=()=>padrao;
const configPublica={settings:{},isLoading:false,isFetching:false,isError:false,refetch:noop};
export const useAgendaPublicInfoSettings=()=>configPublica;
export const useAttendanceFormsModuleEnabled=()=>false,usePublishAttendanceFormsModuleEnabled=()=>noop;
