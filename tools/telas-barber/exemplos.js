export const unidade = {
    id: 'barbearia-exemplo', name: 'Barbearia Ipê', active: true, isActive: true,
    status: 'active', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo'
};
export const visitante = { id: 'recepcao-exemplo', name: 'Recepção', role: 'Attendant', active: true, status: 'Active' };
export const membros = ['Caio Monteiro', 'Rafael Alves', 'Léo Duarte'].map((name, index) => ({
    id: 'profissional-' + index, name, role: 'Barber', active: true, status: 'Active', actsAsProfessional: true
}));
export const vinculos = [...membros, visitante].map((membro, index) => ({
    id: 'vinculo-' + index, userId: membro.id, unitId: unidade.id, agendaPosition: index + 1, receivesBooking: membro !== visitante, active: true
}));
export const servicosIniciais = [
    ['Corte degradê', 'Laterais em degradê e acabamento na tesoura.', 'corte', 55, 45, 16],
    ['Barba', 'Modelagem da barba com acabamento dos contornos.', 'barba', 40, 30, 12],
    ['Corte e barba', 'Corte e modelagem da barba no mesmo horário.', 'combo', 90, 60, 25],
    ['Corte na tesoura', 'Corte e acabamento feitos com tesoura.', 'corte', 60, 45, 18],
    ['Acabamento', 'Ajuste do contorno e das costeletas.', 'corte', 25, 15, 6],
    ['Barba com toalha quente', 'Modelagem da barba com preparo de toalha quente.', 'barba', 55, 45, 15],
    ['Corte clássico', 'Laterais curtas e topo alinhado na tesoura.', 'corte', 55, 40, 14],
    ['Aparar o bigode', 'Ajuste do comprimento e do contorno do bigode.', 'barba', 20, 15, 4],
    ['Corte infantil', 'Corte com tempo reservado para os pequenos.', 'infantil', 45, 40, 10],
    ['Hidratação capilar', 'Lavagem, máscara hidratante e finalização.', 'tratamento', 50, 30, 16],
    ['Corte na máquina', 'Comprimento uniforme com acabamento dos contornos.', 'corte', 35, 25, 8],
    ['Desenho de sobrancelhas', 'Acerto dos fios respeitando o formato natural.', 'sobrancelha', 25, 20, 5],
    ['Barba completa na navalha', 'Barbear rente com espuma e finalização.', 'barba', 50, 40, 13],
    ['Corte e sobrancelhas', 'Corte de cabelo e desenho das sobrancelhas.', 'combo', 70, 55, 18],
    ['Disfarce de fios brancos', 'Tonalização suave para mesclar os fios.', 'coloracao', 80, 45, 26],
    ['Corte longo', 'Ajuste do comprimento e das camadas na tesoura.', 'corte', 75, 60, 19],
    ['Hidratação de barba', 'Limpeza e aplicação de bálsamo hidratante.', 'tratamento', 35, 25, 11],
    ['Raspagem de cabeça', 'Raspagem rente e cuidado após a navalha.', 'corte', 45, 35, 12],
    ['Contorno de barba', 'Definição das linhas do rosto e do pescoço.', 'barba', 30, 20, 7],
    ['Corte e hidratação', 'Corte com tratamento hidratante para finalizar.', 'combo', 90, 65, 27],
    ['Tonalização da barba', 'Uniformização da cor dos fios da barba.', 'coloracao', 60, 35, 19],
    ['Corte cacheado', 'Modelagem em camadas para valorizar os cachos.', 'corte', 70, 55, 18],
    ['Corte e bigode', 'Corte de cabelo e acerto do bigode.', 'combo', 65, 50, 16],
    ['Lavagem e finalização', 'Lavagem seguida de secagem e modelagem.', 'tratamento', 30, 25, 8]
].map(([name, description, category, price, duration, cost], i) => ({
    id: 'servico-' + i, name, description, category, categories: [category], price, duration, cost,
    active: true, type: 'One-Time', unitScope: 'all', allowedUnitIds: [], unitDurations: {},
    commission: 0, assistantCommission: 0, allowsOnlineBooking: true, registerAllProfessionals: true,
    returnOfferSurface: 'none', translations: {}
}));
const exemplos = [
    [0, '09:00', '09:45', 'Bruno Lima', 0], [1, '09:00', '10:00', 'Pedro Rocha', 2],
    [2, '09:30', '10:00', 'João Dias', 1], [0, '10:00', '11:00', 'Lucas Reis', 2],
    [1, '10:15', '10:45', 'Mateus Melo', 1], [2, '10:30', '11:15', 'André Costa', 0],
    [0, '11:15', '11:45', 'Hugo Nunes', 1], [1, '11:00', '11:45', 'Vinícius Reis', 0],
    [2, '14:30', '15:30', 'Diego Moura', 2]
];
export const clientes = exemplos.map((item, i) => ({ id: 'cliente-' + i, name: item[3], unitId: unidade.id, active: true }));
export const expedientes = membros.flatMap(membro => Array.from({length: 7}, (_, dayOfWeek) => ({
    id: membro.id + '-' + dayOfWeek, memberId: membro.id, unitId: unidade.id, dayOfWeek, startTime: '08:00', endTime: '18:00', isOff: false
})));
export function criarAgenda() {
    const hoje = new Date();
    return [-1, 0, 1].flatMap(deslocamento => {
        const dia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + deslocamento);
        return exemplos.map(([prof, startTime, endTime, client, servico], i) => {
            const s = servicosIniciais[servico];
            return {
                id: 'agenda-' + deslocamento + '-' + i, unitId: unidade.id, type: 'appointment', title: client + ' - ' + s.name,
                year: dia.getFullYear(), month: dia.getMonth(), date: dia.getDate(), startTime, endTime, client, clientName: client,
                clientId: clientes[i].id, barberId: membros[prof].id, barberName: membros[prof].name, serviceId: s.id, serviceName: s.name,
                status: 'confirmed', source: 'manual', price: s.price, duration: s.duration
            };
        });
    });
}
