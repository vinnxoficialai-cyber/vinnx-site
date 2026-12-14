// Todo o conteúdo desta barbearia é inventado para a demonstração pública (os mesmos nomes de tools/admin-barber).
import { operationalClockCarrier } from '../../lib/operationalTime.js';
import { getTimeZone } from '../../lib/i18n/store';
import { defaultTimeZoneForRegion } from '../../lib/regionProfile';

export const unidade = { id: 'unidade-ipe', name: 'Barbearia Ipê', active: true, isActive: true, status: 'active', timezone: 'America/Sao_Paulo' };
export const admin = { id: 'equipe-ipe', name: 'Equipe da barbearia', role: 'Admin', status: 'Active', active: true };
export const profissionais = ['Caio Monteiro', 'Rafael Alves', 'Léo Duarte'].map((name, i) => ({
  id: 'profissional-' + i, name, role: 'Barber', status: 'Active', active: true, actsAsProfessional: true,
}));
import { servicosIniciais } from './exemplos.js';
const exemplos = servicosIniciais.map(s => [s.name, s.description, s.category, s.price, s.duration, s.cost]);
export const services = exemplos.map(([name, description, category, price, duration, cost], i) => ({
  id:'servico-'+i, name, description, category, categories:[category], price, duration, cost,
  active:true, type:'One-Time', unitId:unidade.id, allowedUnitIds:[unidade.id], commission:0, assistantCommission:0,
  allowsOnlineBooking:true, registerAllProfessionals:true, unitDurations:{},unitScope:'all',returnOfferSurface:'none',translations:{},
}));
const reservas = [
  ['09:00','09:45','Daniel Rocha',0,0],['09:00','10:00','Pedro Lima',2,1],
  ['09:30','10:00','Tomás Reis',1,2],['10:00','11:00','André Prado',2,0],
  ['10:15','10:45','Bruno Pires',1,1],['10:30','11:15','Otávio Nunes',0,2],
  ['11:15','11:45','Samuel Dias',1,0],['11:00','11:45','Lucas Reis',0,1],['11:30','12:30','Hugo Moura',2,2],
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

// 30/11/2026: dados das telas financeiras e fiscais (inventados). Os valores do mês somam o que as telas mostram.
const mesAtual=hoje.getFullYear()+'-'+String(hoje.getMonth()+1).padStart(2,'0');
const dia=d=>mesAtual+'-'+String(d).padStart(2,'0');
const brl={currency:'BRL'};
export const products=[
  ['Pomada modeladora','Finalização',45,18,14,5,'33059000'],['Balm para barba','Barba',42,16,9,4,'33071000'],
  ['Óleo para barba','Barba',39,14,6,4,'33071000'],['Shampoo anticaspa','Cabelo',36,13,11,5,'33051000'],
  ['Cera matte','Finalização',48,19,3,4,'33059000'],
].map(([name,category,sellPrice,costPrice,stock,minStock,ncm],i)=>({id:'produto-'+i,name,category,sellPrice,costPrice,stock,minStock,active:true,
  unit:'un',unitId:unidade.id,ncm,cfop:'5102',fiscalOrigin:'0',icmsCsosn:'102',pisCst:'49',cofinsCst:'49',...brl}));
const lancamentos=[
  ['Corte degradê · Daniel Rocha','income',55,3,'Serviços','Pix','conta-ipe'],['Corte e barba · Pedro Lima','income',90,4,'Serviços','Crédito','conta-ipe'],
  ['Barba · Tomás Reis','income',40,6,'Serviços','Pix','conta-ipe'],['Corte na tesoura · André Prado','income',60,8,'Serviços','Débito','conta-ipe'],
  ['Corte e barba · Bruno Pires','income',90,10,'Serviços','Dinheiro','caixa-ipe'],['Pomada modeladora · Otávio Nunes','income',45,11,'Produtos','Pix','conta-ipe'],
  ['Corte degradê · Samuel Dias','income',55,13,'Serviços','Crédito','conta-ipe'],['Barba com toalha quente · Lucas Reis','income',55,15,'Serviços','Pix','conta-ipe'],
  ['Balm para barba · Hugo Moura','income',42,17,'Produtos','Débito','conta-ipe'],['Corte e hidratação · Daniel Rocha','income',90,18,'Serviços','Pix','conta-ipe'],
  ['Corte clássico · Bruno Pires','income',55,19,'Serviços','Pix','conta-ipe'],['Corte e barba · André Prado','income',90,20,'Serviços','Crédito','conta-ipe'],
  ['Corte longo · Tomás Reis','income',75,21,'Serviços','Pix','conta-ipe'],['Corte e sobrancelhas · Pedro Lima','income',70,22,'Serviços','Débito','conta-ipe'],
  ['Óleo para barba · Hugo Moura','income',39,23,'Produtos','Pix','conta-ipe'],['Corte infantil · Samuel Dias','income',45,24,'Serviços','Dinheiro','caixa-ipe'],
  ['Aluguel do salão','expense',450,5,'Aluguel',null,'conta-ipe'],['Energia elétrica','expense',120,9,'Contas de consumo',null,'conta-ipe'],
  ['Compra de produtos · Distribuidora Íris','expense',210,12,'Produtos',null,'conta-ipe'],['Lavanderia das toalhas','expense',60,16,'Serviços',null,'caixa-ipe'],
  ['Internet e telefone','expense',90,20,'Contas de consumo',null,'conta-ipe'],
];
export const transactions=lancamentos.map(([description,type,amount,d,category,paymentOrigin,accountId],i)=>({id:i+1,description,type,amount,date:dia(d),createdAt:dia(d),
  category,status:'Completed',paymentOrigin,accountId,unitId:unidade.id,...brl}));
export const bankAccounts=[
  {id:'conta-ipe',name:'Conta da barbearia',institution:'Banco Ipê',type:'Checking',balance:4380,color:'#465940',archived:false,isDefault:true,...brl},
  {id:'caixa-ipe',name:'Caixa do balcão',institution:'Dinheiro em espécie',type:'Cash',balance:260,color:'#78896F',archived:false,...brl},
  {id:'reserva-ipe',name:'Reserva',institution:'Banco Ipê',type:'Savings',balance:2600,color:'#60745A',archived:false,...brl},
];
export const comandas=[
  ['Daniel Rocha',0,[['service',0,55]],'pix',3],['Pedro Lima',1,[['service',2,90]],'credit',4],['Tomás Reis',2,[['service',1,40]],'pix',6],
  ['Otávio Nunes',0,[['product',0,45]],'pix',11],['Samuel Dias',1,[['service',0,55]],'credit',13],
].map(([clientName,p,itens,paymentMethod,d],i)=>{const total=itens.reduce((t,x)=>t+x[2],0);return {id:'comanda-'+i,clientName,clientId:'cliente-'+i,
  barberId:profissionais[p].id,barberName:profissionais[p].name,status:'closed',totalAmount:total,discountAmount:0,finalAmount:total,paymentMethod,
  openedAt:dia(d)+'T09:00:00-03:00',closedAt:dia(d)+'T10:00:00-03:00',unitId:unidade.id,origin:'agenda',...brl,
  items:itens.map(([type,idx,valor],j)=>({id:'item-'+i+'-'+j,comandaId:'comanda-'+i,type,itemId:(type==='service'?services[idx]:products[idx]).id,
    name:(type==='service'?services[idx]:products[idx]).name,quantity:1,unitPrice:valor,totalPrice:valor,...brl}))};});
const empty=[];
export const readOnly=()=>{throw new Error('Esta demonstração permite somente a consulta.');};
const noop=()=>{};
const units=[unidade];
const settings={agendaSettings:{startHour:8,endHour:18},agenda:{startHour:8,endHour:18}};
const app={settings,loading:false,refresh:async()=>({status:'ok'}),services,calendarEvents,clients,members:profissionais,units,unitMembers,workSchedules,
  workSchedulesLoaded:true,workScheduleExceptions:empty,permissions:empty,professionalUnitServices:empty,professionalUnitServicesLoaded:true,
  clientInteractions:empty,subscriptionPlans:empty,comandas,products,subscriptions:empty,transactions,bankAccounts,commissions:empty,paymentRecords:empty,recurringExpenses:empty,clientReviews:empty,reviews:empty,productSuppliers:empty,purchaseOrders:empty,
  setCalendarEvents:readOnly,setComandas:readOnly,setWorkScheduleExceptions:readOnly};
const selection={selectedUnitId:unidade.id,effectiveUnitId:unidade.id,selectedUnit:unidade,setSelectedUnitId:noop,units,activeUnits:units,networkActiveUnitCount:1,onlyOperableUnitId:unidade.id,soleUnitId:unidade.id,isFiltering:true};
const filter={...selection,filteredServices:services,filteredCalendarEvents:calendarEvents,filteredClients:clients,filteredMembers:profissionais,filteredComandas:comandas,filteredProducts:products,filteredSubscriptions:empty,filteredTransactions:transactions,selectionIsArchived:false};
const permitida=()=>true;
// As telas de benefícios (30/11) mostram os botões de quem administra; as fiscais seguem só de consulta, como foram capturadas.
// 14/12/2026: ?edicao=1 libera os botões de quem administra em outra tela (o assistente de Nova regra das comissões).
const administra=()=>/^#\/(assinaturas|painel|profissional)/.test(location.hash)||/[?&]edicao=1/.test(decodeURIComponent(location.hash));
const permissoes={isAdminOrManager:true,canAccess:permitida,canViewAllData:permitida,canEdit:administra,canDelete:()=>false,canCreate:administra,
  canPerform:()=>true,effectiveMatrix:{}};
export const useSelectedUnit=()=>selection,useFilteredData=()=>filter,useAppData=()=>app,usePermissions=()=>permissoes;
const padrao=(_chave,fallback='')=>fallback;
export const useBarberAppSettings=()=>padrao;
const configPublica={settings:{},isLoading:false,isFetching:false,isError:false,refetch:noop};
export const useAgendaPublicInfoSettings=()=>configPublica;
export const useAttendanceFormsModuleEnabled=()=>false,usePublishAttendanceFormsModuleEnabled=()=>noop;

// 30/11/2026: o app do profissional abre como o Caio Monteiro (um dos profissionais acima).
export const profissionalLogado = profissionais[0];
const previa = { isPreviewing: false, previewRole: null, previewUser: null, setPreviewRole: noop, clearPreview: noop };
export const useRolePreview = () => previa, RolePreviewProvider = ({ children }) => children;
export const resolveRolePreviewUser = user => user;

// 30/11/2026: dados das telas de benefícios (painel, app do profissional, comissões e planos), também inventados.
// O dono da barbearia que abre o painel.
export const dono = { id: 'dono-ipe', name: 'Gustavo Ribeiro', role: 'Admin', status: 'Active', active: true };
// As comandas do resto do mês seguem os lançamentos de serviço e produto acima (mesmo cliente, valor e dia), e o mês
// anterior ganha um movimento menor, para a comparação mensal do painel ter base.
const mesAnterior=(()=>{const d=new Date(hoje.getFullYear(),hoje.getMonth()-1,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');})();
const novaComanda=(id,clientName,p,tipo,idx,valor,quando,paymentMethod)=>{const item=tipo==='service'?services[idx]:products[idx];return {id,clientName,
  clientId:clients.find(c=>c.name===clientName)?.id||'cliente-0',barberId:profissionais[p].id,barberName:profissionais[p].name,status:'closed',totalAmount:valor,
  discountAmount:0,finalAmount:valor,paymentMethod,openedAt:quando+'T14:00:00-03:00',closedAt:quando+'T15:00:00-03:00',unitId:unidade.id,origin:'agenda',...brl,
  items:[{id:id+'-item',comandaId:id,type:tipo,itemId:item.id,name:item.name,quantity:1,unitPrice:valor,totalPrice:valor,barberId:profissionais[p].id,...brl}]};};
const formas={Pix:'pix','Crédito':'credit','Débito':'debit',Dinheiro:'cash'};
// Só as rotas das telas de benefícios recebem este movimento a mais: as telas fiscais e financeiras de antes (e as do
// app do cliente) continuam com os mesmos dados com que foram capturadas.
const telaDeBeneficio=/^#\/(painel|profissional|comissoes|agenda|notificacoes|assinaturas)/.test(location.hash);
if(telaDeBeneficio){
lancamentos.filter(l=>l[1]==='income').slice(5).forEach(([descricao,,valor,d,categoria,forma],i)=>{
  const [nomeDoItem,cliente]=descricao.split(' · ');const tipo=categoria==='Produtos'?'product':'service';
  const lista=tipo==='service'?services:products;const idx=Math.max(0,lista.findIndex(x=>x.name===nomeDoItem));
  comandas.push(novaComanda('comanda-mes-'+i,cliente,i%3,tipo,idx,valor,dia(d),formas[forma]||'pix'));
});
[[2,'Daniel Rocha',0,55],[3,'Pedro Lima',2,90],[5,'André Prado',3,60],[7,'Tomás Reis',1,40],[9,'Bruno Pires',2,90],[12,'Samuel Dias',0,55],
 [14,'Lucas Reis',5,55],[16,'Hugo Moura',6,55],[19,'Otávio Nunes',2,90],[21,'Daniel Rocha',13,70],[24,'Pedro Lima',0,55],[27,'André Prado',1,40]]
  .forEach(([d,cliente,idx,valor],i)=>comandas.push(novaComanda('comanda-anterior-'+i,cliente,i%3,'service',idx,valor,mesAnterior+'-'+String(d).padStart(2,'0'),'pix')));

// Hoje: a manhã já atendida e dois horários do Caio à frente, para o app do profissional ter o próximo atendimento.
const chaveDeHoje=e=>e.year===hoje.getFullYear()&&e.month===hoje.getMonth()&&e.date===hoje.getDate();
calendarEvents.filter(chaveDeHoje).forEach(e=>{e.status='completed';});
const horaAgora=Math.min(new Date().getHours(),21);
[[1,'Pedro Lima',2],[2,'Hugo Moura',0]].forEach(([mais,client,indiceServico],i)=>{
  const h=String(horaAgora+mais).padStart(2,'0'),service=services[indiceServico],member=profissionais[0];
  calendarEvents.push({id:'mock-agenda-ipe-tarde-'+i,type:'appointment',title:client+' · '+service.name,unitId:unidade.id,startTime:h+':00',
    endTime:h+':'+String(service.duration%60).padStart(2,'0'),year:hoje.getFullYear(),month:hoje.getMonth(),date:hoje.getDate(),client,clientName:client,
    clientId:clients.find(c=>c.name===client).id,serviceId:service.id,serviceName:service.name,price:service.price,duration:service.duration,
    barberId:member.id,barberName:member.name,status:'confirmed',source:'app'});
});
}

// Planos de assinatura com serviços e produtos (as regras do plano apontam para services e products acima).
const regraDeServico=(idx,monthlyLimit,discount=100)=>({serviceId:services[idx].id,discount,monthlyLimit,commissionType:'default',benefitType:discount===100?'included':'discount',quotaPerCycle:monthlyLimit});
const regraDeProduto=(idx,discount)=>({productId:products[idx].id,discount,commission:10});
export const subscriptionPlans=[
  ['plano-clube','Clube do Corte','Cortes no mês com horário garantido e desconto nos produtos.',119,
    ['4 cortes por mês','Barba com 30% de desconto','15% em pomadas e balms','Agendamento prioritário'],[regraDeServico(0,4),regraDeServico(3,4),regraDeServico(1,null,30)],[regraDeProduto(0,15),regraDeProduto(1,15)]],
  ['plano-corte-barba','Corte e Barba','Corte e barba toda semana, com o óleo de barba incluso no mês.',189,
    ['4 cortes e 4 barbas por mês','Toalha quente inclusa','1 óleo para barba por mês','20% nos demais produtos'],[regraDeServico(2,4),regraDeServico(5,4)],[regraDeProduto(2,100),regraDeProduto(0,20),regraDeProduto(4,20)]],
  ['plano-barba','Barba Sempre Feita','Barba ilimitada para quem não abre mão do acabamento.',89,
    ['Barba ilimitada','Bigode e contornos inclusos','10% em produtos de barba'],[regraDeServico(1,null),regraDeServico(7,null)],[regraDeProduto(1,10),regraDeProduto(2,10)]],
].map(([id,name,description,price,benefits,planServices,planProducts])=>({id,name,description,price,benefits,planServices,planProducts,
  servicesIncluded:planServices.map(r=>r.serviceId),durationDays:30,active:true,recurrence:'monthly',availableForSale:true,creditEnabled:true,creditPrice:price,
  boletoEnabled:false,pixEnabled:true,pixPrice:price,localPaymentEnabled:true,localPaymentPrice:price,disabledDays:[],excludedProfessionals:[],
  unitScope:'all',allowedUnitIds:[unidade.id],...brl}));
// Parte dos assinantes também aparece nas comandas; os outros só vêm pelo plano.
const assinantes=[['Daniel Rocha',0],['Felipe Arantes',0],['Pedro Lima',1],['Gabriel Souto',1],['Vitor Campos',0],['Renato Melo',2],['Igor Batista',0],
  ['Marcelo Tavares',1],['Hugo Moura',0],['Eduardo Nogueira',2]];
export const subscriptions=assinantes.map(([clientName,p],i)=>({id:'assinatura-'+i,planId:subscriptionPlans[p].id,planName:subscriptionPlans[p].name,
  clientId:clients.find(c=>c.name===clientName)?.id||'cliente-assinante-'+i,clientName,contractSnapshot:{plan:subscriptionPlans[p]},status:'active',startDate:mesAnterior+'-'+String(3+i*2).padStart(2,'0'),usesThisMonth:i%4,
  paymentDay:3+i*2,paymentMethod:i%3?'pix':'credit',amount:subscriptionPlans[p].price,price:subscriptionPlans[p].price,unitId:unidade.id,...brl}));

// Comissões do mês do Caio (o app do profissional): parte paga, parte a pagar.
export const commissions=comandas.filter(c=>c.barberId===profissionais[0].id).map((c,i)=>({id:'comissao-'+i,employeeId:profissionais[0].id,
  employeeName:profissionais[0].name,amount:Math.round(c.totalAmount*0.5*100)/100,status:i%2?'pending':'paid',period:c.closedAt.slice(0,7),
  referenceDate:c.closedAt.slice(0,10),createdAt:c.closedAt,sourceType:'single_service',source:'comanda',comandaId:c.id,unitId:unidade.id,...brl}));
const personalTasks=[['Repor pomada no balcão',false],['Confirmar horários de sábado',false],['Afiar as navalhas',true]].map(([title,completed],i)=>({
  id:'tarefa-'+i,title,assigneeId:profissionais[0].id,completed,history:[],createdAt:dia(Math.max(1,hoje.getDate()-i)),unitId:unidade.id}));
Object.assign(app,{withdrawals:empty,lastRealtimeAt:undefined});
if(telaDeBeneficio){
  // 14/12/2026 (dono, sobre a aba Recorrência: "faz o mesmo no barber"): assinantes com horário fixo do plano e com
  // agendamento que se repete, para o card da agenda mostrar a marca de cada um.
  const recorrencia={'Daniel Rocha':['fixedSlotId','horario-fixo-daniel'],'Pedro Lima':['recurrenceId','serie-pedro'],'Hugo Moura':['recurrenceId','serie-hugo']};
  for(const e of calendarEvents){const r=recorrencia[e.client];if(r)e[r[0]]=r[1];}
  Object.assign(app,{personalTasks,subscriptionPlans,subscriptions,commissions});
  Object.assign(filter,{filteredSubscriptions:subscriptions});
}
