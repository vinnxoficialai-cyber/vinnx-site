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
// Aniversários inventados: três clientes fazem aniversário no mês corrente.
const aniversarios={'Clara Diniz':[1994,9],'Heitor Reis':[1988,17],'Flora Moura':[1991,26],'Alice Luz':[1990,4,3]};
const mesDoAno=new Date().getMonth();
export const clients=reservas.map((r,i)=>{const a=aniversarios[r[2]];const m=a?(a[2]===undefined?mesDoAno:(mesDoAno+a[2])%12):null;
  return {id:'cliente-'+i,name:r[2],unitId:unidade.id,active:true,phone:'(11) 9 '+(8100+i*37)+'-'+(2200+i*91),email:r[2].toLowerCase().normalize('NFD').replace(/[^a-z ]/g,'').replace(' ','.')+'@exemplo.com',
    ...(a?{birthday:a[0]+'-'+String(m+1).padStart(2,'0')+'-'+String(a[1]).padStart(2,'0')}:{})};});
const clientePorNome=nome=>clients.find(c=>c.name===nome);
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
      duration:minutos(endTime)-minutos(startTime),barberId:member.id,barberName:member.name,status:offset<0?'completed':'confirmed',source:'manual'});
  });
}
// A tarde de hoje (para o app do profissional ter o próximo atendimento). O estado acompanha o relógio de quem abre.
const agoraMin=hoje.getHours()*60+hoje.getMinutes();
[['13:30','14:15','Alice Luz',3,0],['14:30','15:30','Clara Diniz',4,1],['15:00','16:00','Heitor Reis',2,0],['16:00','16:45','Júlia Dias',6,2],
 ['16:45','17:30','Lara Melo',0,0],['17:00','17:30','Maia Nunes',9,1],['17:45','18:30','Cecília Costa',1,0]].forEach(([startTime,endTime,client,s,p],i)=>{
  const service=services[s], member=profissionais[p], c=clientePorNome(client);
  calendarEvents.push({id:'mock-agenda-ipe-tarde-'+i,type:'appointment',title:client+' · '+service.name,unitId:unidade.id,startTime,endTime,
    year:hoje.getFullYear(),month:hoje.getMonth(),date:hoje.getDate(),client,clientName:client,clientId:c.id,serviceId:service.id,serviceName:service.name,
    price:service.price,duration:minutos(endTime)-minutos(startTime),barberId:member.id,barberName:member.name,source:'online'});
});
// 14/12/2026 (dono: "colocar a recorrencia ... onde aparece no card do cliente na agenda"): assinantes com horário fixo do
// plano e com agendamento que se repete, para o card mostrar a marca de cada um.
const recorrencia={'Alice Luz':['fixedSlotId','horario-fixo-alice'],'Cecília Costa':['recurrenceId','serie-cecilia'],'Lara Melo':['recurrenceId','serie-lara']};
for(const e of calendarEvents){const r=recorrencia[e.client];if(r)e[r[0]]=r[1];}
for(const e of calendarEvents){
  if(e.year!==hoje.getFullYear()||e.month!==hoje.getMonth()||e.date!==hoje.getDate())continue;
  e.status=minutos(e.endTime)<=agoraMin?'completed':minutos(e.startTime)<=agoraMin?'in_service':'confirmed';
}
const unitMembers=[...profissionais,admin].map((u,i)=>({id:'vinculo-'+i,userId:u.id,unitId:unidade.id,agendaPosition:i+1,receivesBooking:true,active:true}));
const workSchedules=profissionais.flatMap(p=>Array.from({length:7},(_,dayOfWeek)=>({id:p.id+'-'+dayOfWeek,memberId:p.id,unitId:unidade.id,dayOfWeek,startTime:'08:00',endTime:'18:00',isOff:false})));

// 30/11/2026: dados das telas financeiras e fiscais (inventados). Os valores do mês somam o que as telas mostram.
const mesAtual=hoje.getFullYear()+'-'+String(hoje.getMonth()+1).padStart(2,'0');
const dia=d=>mesAtual+'-'+String(d).padStart(2,'0');
const brl={currency:'BRL'};
export const products=[
  ['Máscara de argila','Cuidados',74,32,12,4,'33049910'],['Gel de limpeza facial','Higiene',46,18,20,5,'34011190'],
  ['Óleo de massagem','Higiene',79,36,5,3,'33049990'],['Protetor facial FPS 50','Cuidados',89,42,8,4,'33049910'],
  ['Sérum hidratante','Cuidados',69,29,3,4,'33049910'],
].map(([name,category,sellPrice,costPrice,stock,minStock,ncm],i)=>({id:'produto-'+i,name,category,sellPrice,costPrice,stock,minStock,active:true,
  unit:'un',unitId:unidade.id,ncm,cfop:'5102',fiscalOrigin:'0',icmsCsosn:'102',pisCst:'49',cofinsCst:'49',...brl}));
const lancamentos=[
  ['Limpeza de pele · Alice Luz','income',140,3,'Procedimentos','Pix','conta-ipe'],['Drenagem linfática · Clara Diniz','income',160,4,'Procedimentos','Crédito','conta-ipe'],
  ['Avaliação facial · Júlia Dias','income',80,6,'Procedimentos','Pix','conta-ipe'],['Hidratação facial · Heitor Reis','income',110,8,'Procedimentos','Débito','conta-ipe'],
  ['Massagem relaxante · Lara Melo','income',150,10,'Procedimentos','Dinheiro','caixa-ipe'],['Sérum hidratante · Cecília Costa','income',69,11,'Produtos','Pix','conta-ipe'],
  ['Limpeza de pele · Maia Nunes','income',140,13,'Procedimentos','Crédito','conta-ipe'],['Drenagem linfática · Flora Moura','income',160,15,'Procedimentos','Pix','conta-ipe'],
  ['Protetor facial FPS 50 · Téo Reis','income',89,17,'Produtos','Débito','conta-ipe'],['Massagem com pedras quentes · Alice Luz','income',180,18,'Procedimentos','Pix','conta-ipe'],
  ['Limpeza de pele · Lara Melo','income',140,19,'Procedimentos','Pix','conta-ipe'],['Drenagem linfática · Heitor Reis','income',160,20,'Procedimentos','Crédito','conta-ipe'],
  ['Ritual relaxante · Júlia Dias','income',200,21,'Procedimentos','Pix','conta-ipe'],['Hidratação corporal · Clara Diniz','income',145,22,'Procedimentos','Débito','conta-ipe'],
  ['Máscara de argila · Flora Moura','income',74,23,'Produtos','Pix','conta-ipe'],['Massagem facial · Maia Nunes','income',100,24,'Procedimentos','Dinheiro','caixa-ipe'],
  ['Aluguel da sala','expense',900,5,'Aluguel',null,'conta-ipe'],['Energia elétrica','expense',210,9,'Contas de consumo',null,'conta-ipe'],
  ['Compra de cosméticos · Laboratório Jardim','expense',540,12,'Produtos',null,'conta-ipe'],['Lavanderia das toalhas','expense',180,16,'Serviços',null,'caixa-ipe'],
  ['Internet e telefone','expense',150,20,'Contas de consumo',null,'conta-ipe'],
];
export const transactions=lancamentos.map(([description,type,amount,d,category,paymentOrigin,accountId],i)=>({id:i+1,description,type,amount,date:dia(d),createdAt:dia(d),
  category,status:'Completed',paymentOrigin,accountId,unitId:unidade.id,...brl}));
export const bankAccounts=[
  {id:'conta-ipe',name:'Conta da clínica',institution:'Banco Ipê',type:'Checking',balance:8420,color:'#465940',archived:false,isDefault:true,...brl},
  {id:'caixa-ipe',name:'Caixa da recepção',institution:'Dinheiro em espécie',type:'Cash',balance:310,color:'#78896F',archived:false,...brl},
  {id:'reserva-ipe',name:'Reserva',institution:'Banco Ipê',type:'Savings',balance:5200,color:'#60745A',archived:false,...brl},
];
export const comandas=[
  ['Alice Luz',0,[['service',0,140]],'pix',3],['Clara Diniz',1,[['service',2,160]],'credit',4],['Júlia Dias',2,[['service',1,80]],'pix',6],
  ['Cecília Costa',0,[['product',4,69]],'pix',11],['Maia Nunes',1,[['service',0,140]],'credit',13],
].map(([clientName,p,itens,paymentMethod,d],i)=>{const total=itens.reduce((t,x)=>t+x[2],0);return {id:'comanda-'+i,clientName,clientId:'cliente-'+i,
  barberId:profissionais[p].id,barberName:profissionais[p].name,status:'closed',totalAmount:total,discountAmount:0,finalAmount:total,paymentMethod,
  openedAt:dia(d)+'T09:00:00-03:00',closedAt:dia(d)+'T10:00:00-03:00',unitId:unidade.id,origin:'agenda',...brl,
  items:itens.map(([type,idx,valor],j)=>({id:'item-'+i+'-'+j,comandaId:'comanda-'+i,type,itemId:(type==='service'?services[idx]:products[idx]).id,
    name:(type==='service'?services[idx]:products[idx]).name,quantity:1,unitPrice:valor,totalPrice:valor,...brl}))};});
// Histórico dos meses anteriores (para o gráfico do painel): atendimentos e despesas inventados, mês a mês.
const mesAnterior=n=>{const d=new Date(hoje.getFullYear(),hoje.getMonth()-n,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');};
const historico=[];
[2140,2380,2610,2290,2870,3120].forEach((receita,n)=>{
  const chave=mesAnterior(6-n), partes=[0.22,0.18,0.2,0.16,0.24];
  partes.forEach((parte,j)=>historico.push([services[(n+j*2)%8].name+' · '+clients[(n+j)%clients.length].name,'income',Math.round(receita*parte),chave+'-'+String(3+j*5).padStart(2,'0'),'Procedimentos','Pix','conta-ipe']));
  historico.push(['Aluguel da sala','expense',900,chave+'-05','Aluguel',null,'conta-ipe'],['Energia elétrica','expense',180+n*9,chave+'-09','Contas de consumo',null,'conta-ipe'],
    ['Compra de cosméticos · Laboratório Jardim','expense',320+n*40,chave+'-12','Produtos',null,'conta-ipe']);
});
transactions.push(...historico.map(([description,type,amount,date,category,paymentOrigin,accountId],i)=>({id:1000+i,description,type,amount,date,createdAt:date,
  category,status:'Completed',paymentOrigin,accountId,unitId:unidade.id,...brl})));
// Comandas do mês anterior (comparação do painel) e as do mês corrente atendidas por Lia, Bia e Nina.
const anterior=mesAnterior(1);
[['Flora Moura',2,0,'pix',6],['Téo Reis',0,2,'credit',9],['Lara Melo',1,4,'pix',14],['Heitor Reis',0,3,'debit',21]].forEach(([nome,p,sv,paymentMethod,d],i)=>{
  const service=services[sv], c=clientePorNome(nome);
  comandas.push({id:'comanda-anterior-'+i,clientName:nome,clientId:c.id,barberId:profissionais[p].id,barberName:profissionais[p].name,status:'closed',
    totalAmount:service.price,discountAmount:0,finalAmount:service.price,paymentMethod,openedAt:anterior+'-'+String(d).padStart(2,'0')+'T09:00:00-03:00',
    closedAt:anterior+'-'+String(d).padStart(2,'0')+'T10:00:00-03:00',unitId:unidade.id,origin:'agenda',...brl,
    items:[{id:'item-anterior-'+i,comandaId:'comanda-anterior-'+i,type:'service',itemId:service.id,name:service.name,quantity:1,unitPrice:service.price,totalPrice:service.price,barberId:profissionais[p].id,...brl}]});
});
[['Heitor Reis',0,2,'pix',19],['Flora Moura',0,4,'credit',23],['Lara Melo',0,6,'pix',25],['Júlia Dias',2,3,'debit',26],['Téo Reis',1,9,'pix',27]].forEach(([nome,p,sv,paymentMethod,d],i)=>{
  const service=services[sv], c=clientePorNome(nome);
  comandas.push({id:'comanda-mes-'+i,clientName:nome,clientId:c.id,barberId:profissionais[p].id,barberName:profissionais[p].name,status:'closed',
    totalAmount:service.price,discountAmount:0,finalAmount:service.price,paymentMethod,openedAt:dia(d)+'T09:00:00-03:00',closedAt:dia(d)+'T10:00:00-03:00',
    unitId:unidade.id,origin:'agenda',...brl,
    items:[{id:'item-mes-'+i,comandaId:'comanda-mes-'+i,type:'service',itemId:service.id,name:service.name,quantity:1,unitPrice:service.price,totalPrice:service.price,barberId:profissionais[p].id,...brl}]});
});
// Comissões e tarefas das profissionais (o app do profissional lê as de quem está logado).
export const commissions=comandas.filter(c=>c.closedAt.startsWith(mesAtual)).map((c,i)=>({id:'comissao-'+i,employeeId:c.barberId,employeeName:c.barberName,
  amount:Math.round(c.finalAmount*0.4*100)/100,status:i%3===0?'paid':'pending',period:mesAtual,referenceDate:c.closedAt.slice(0,10),createdAt:c.closedAt,
  source:'Comanda · '+c.clientName,sourceType:'comanda',comandaId:c.id,unitId:unidade.id,...brl}));
export const personalTasks=[['Confirmar retorno da Alice Luz',false,0],['Repor sérum hidratante na cabine 2',false,0],['Enviar fotos do antes e depois para a recepção',true,0],
  ['Revisar ficha de anamnese da Clara Diniz',false,1],['Organizar a cabine de drenagem',true,2]].map(([title,completed,p],i)=>({id:'tarefa-'+i,title,completed,
  assigneeId:profissionais[p].id,createdAt:dia(20+i)+'T08:00:00-03:00',dueDate:dia(Math.min(28,26+i)),priority:i===1?'high':'medium',history:[],unitId:unidade.id}));
// Planos e pacotes da clínica: cada um inclui procedimentos e produtos.
const regraServico=(nome,limite,desconto=100)=>({serviceId:services.find(x=>x.name===nome).id,discount:desconto,monthlyLimit:limite,commissionType:'default',benefitType:'included',quotaPerCycle:limite});
const regraProduto=(nome,desconto,limite)=>({productId:products.find(x=>x.name===nome).id,discount:desconto,monthlyLimit:limite});
const plano=(id,name,description,price,recurrence,benefits,planServices,planProducts,metodos)=>({id,name,description,price,recurrence,durationDays:recurrence==='quarterly'?90:30,
  active:true,availableForSale:true,creditEnabled:metodos.includes('credit'),pixEnabled:metodos.includes('pix'),boletoEnabled:false,localPaymentEnabled:metodos.includes('local'),
  benefits,servicesIncluded:planServices.map(r=>r.serviceId),planServices,planProducts,disabledDays:[0],excludedProfessionals:[],unitScope:'all',allowedUnitIds:[],
  unitId:unidade.id,...brl});
export const subscriptionPlans=[
  plano('plano-pele','Pele em dia','Cuidado mensal do rosto com limpeza, hidratação e produto para casa.',239,'monthly',
    ['2 limpezas de pele por mês','1 hidratação facial por mês','1 gel de limpeza facial por mês','10% de desconto nos produtos da clínica'],
    [regraServico('Limpeza de pele',2),regraServico('Hidratação facial',1)],[regraProduto('Gel de limpeza facial',100,1),regraProduto('Sérum hidratante',10)],['credit','pix']),
  plano('plano-corpo','Corpo leve','Pacote de drenagem e massagem com óleo para usar em casa.',389,'monthly',
    ['4 sessões de drenagem linfática','1 massagem relaxante por mês','1 óleo de massagem por mês','15% de desconto em esfoliação corporal'],
    [regraServico('Drenagem linfática',4),regraServico('Massagem relaxante',1),regraServico('Esfoliação corporal',null,15)],[regraProduto('Óleo de massagem',100,1)],['credit','pix','local']),
  plano('plano-ritual','Ritual Ipê trimestral','Três meses de cuidados de rosto e corpo, com protetor solar incluído.',990,'quarterly',
    ['3 rituais relaxantes no trimestre','3 limpezas de pele no trimestre','1 protetor facial FPS 50 por mês','Avaliação facial de retorno sem custo'],
    [regraServico('Ritual relaxante',1),regraServico('Limpeza de pele',1),regraServico('Retorno de avaliação',1)],[regraProduto('Protetor facial FPS 50',100,1)],['credit','pix']),
];
export const subscriptions=[['Alice Luz','plano-pele',5],['Clara Diniz','plano-corpo',8],['Lara Melo','plano-pele',12],['Cecília Costa','plano-ritual',15],
  ['Maia Nunes','plano-corpo',20],['Flora Moura','plano-pele',10],['Júlia Dias','plano-corpo',3]].map(([nome,planId,paymentDay],i)=>{
  const plan=subscriptionPlans.find(x=>x.id===planId), c=clientePorNome(nome);
  return {id:'assinatura-'+i,planId,planName:plan.name,clientId:c.id,clientName:nome,status:'active',startDate:mesAnterior(2+i%3)+'-'+String(paymentDay).padStart(2,'0'),
    usesThisMonth:i%3,paymentDay,paymentMethod:i%2?'pix':'credit',price:plan.price,amount:plan.price,unitId:unidade.id,lastPaymentDate:dia(paymentDay),
    nextPaymentDate:null,cardBrand:i%2?undefined:'visa',cardLast4:i%2?undefined:'4242',...brl};
});
export const billingEvents=subscriptions.map((sub,i)=>({id:'cobranca-'+i,subscriptionId:sub.id,clientId:sub.clientId,event:'PAYMENT_CONFIRMED',status:'CONFIRMED',
  amount:sub.price,netValue:Math.round(sub.price*0.96*100)/100,billingType:sub.paymentMethod==='pix'?'PIX':'CREDIT_CARD',dueDate:sub.lastPaymentDate,
  paymentDate:sub.lastPaymentDate,confirmedDate:sub.lastPaymentDate,...brl}));
const empty=[];
export const readOnly=()=>{throw new Error('Esta demonstração permite somente a consulta.');};
const noop=()=>{};
const units=[unidade];
// Configurações da agenda da clínica (o modal de configurações lê settings.agenda).
const agendaDaClinica={startHour:8,endHour:19,requireService:true,requireClient:true,autoAssignBarber:false,allowServiceDistribution:true,allowDeferredPayment:true,
  statusAutomation:{enabled:true,arrivalCheckEnabled:true,autoStartEnabled:true,autoStartDelayMinutes:5,lateStatusEnabled:true,lateClientPushEnabled:true,
    lateClientWhatsappEnabled:true,requireArrivalIfMarkedLate:true,whatsappActionEnabled:true,notifyManagers:true,autoCompleteEnabled:true}};
const settings={agendaSettings:agendaDaClinica,agenda:agendaDaClinica};
const app={settings,loading:false,refresh:async()=>({status:'ok'}),services,calendarEvents,clients,members:profissionais,units,unitMembers,workSchedules,
  workSchedulesLoaded:true,workScheduleExceptions:empty,permissions:empty,professionalUnitServices:empty,professionalUnitServicesLoaded:true,
  clientInteractions:empty,subscriptionPlans,comandas,products,subscriptions,transactions,bankAccounts,commissions,personalTasks,withdrawals:empty,paymentRecords:empty,recurringExpenses:empty,clientReviews:empty,reviews:empty,productSuppliers:empty,purchaseOrders:empty,
  setCalendarEvents:readOnly,setComandas:readOnly,setWorkScheduleExceptions:readOnly};
const selection={selectedUnitId:unidade.id,effectiveUnitId:unidade.id,selectedUnit:unidade,setSelectedUnitId:noop,units,activeUnits:units,networkActiveUnitCount:1,onlyOperableUnitId:unidade.id,soleUnitId:unidade.id,isFiltering:true};
const filter={...selection,filteredServices:services,filteredCalendarEvents:calendarEvents,filteredClients:clients,filteredMembers:profissionais,filteredComandas:comandas,filteredProducts:products,filteredSubscriptions:subscriptions,filteredTransactions:transactions,selectionIsArchived:false};
const permitida=()=>true;
// Com edicao=1 na rota, as telas mostram os formulários de cadastro (plano, venda da assinatura); nada é gravado.
const edicao=typeof location!=='undefined'&&/[?&]edicao=1/.test(decodeURIComponent(location.hash));
const permissoes={isAdminOrManager:true,canAccess:permitida,canViewAllData:permitida,canEdit:()=>edicao,canDelete:()=>false,canCreate:()=>edicao,
  canPerform:()=>true,effectiveMatrix:{}};
export const useSelectedUnit=()=>selection,useFilteredData=()=>filter,useAppData=()=>app,usePermissions=()=>permissoes;
const padrao=(_chave,fallback='')=>fallback;
export const useBarberAppSettings=()=>padrao;
const configPublica={settings:{},isLoading:false,isFetching:false,isError:false,refetch:noop};
export const useAgendaPublicInfoSettings=()=>configPublica;
export const useAttendanceFormsModuleEnabled=()=>false,usePublishAttendanceFormsModuleEnabled=()=>noop;
