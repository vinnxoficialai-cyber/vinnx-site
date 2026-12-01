// Opções regionais do cadastro de unidades no VINNX Barber.
export const paises = [
    { iso: 'BR', nome: 'Brasil', ddi: '55' },
    { iso: 'US', nome: 'Estados Unidos', ddi: '1' },
    { iso: 'PT', nome: 'Portugal', ddi: '351' },
    { iso: 'AR', nome: 'Argentina', ddi: '54' },
    { iso: 'UY', nome: 'Uruguai', ddi: '598' },
    { iso: 'PY', nome: 'Paraguai', ddi: '595' },
    { iso: 'BO', nome: 'Bolívia', ddi: '591' },
    { iso: 'CL', nome: 'Chile', ddi: '56' },
    { iso: 'CO', nome: 'Colômbia', ddi: '57' },
    { iso: 'PE', nome: 'Peru', ddi: '51' },
    { iso: 'VE', nome: 'Venezuela', ddi: '58' },
    { iso: 'MX', nome: 'México', ddi: '52' },
    { iso: 'ES', nome: 'Espanha', ddi: '34' },
    { iso: 'IT', nome: 'Itália', ddi: '39' },
    { iso: 'FR', nome: 'França', ddi: '33' },
    { iso: 'DE', nome: 'Alemanha', ddi: '49' },
    { iso: 'GB', nome: 'Reino Unido', ddi: '44' },
    { iso: 'JP', nome: 'Japão', ddi: '81' },
    { iso: 'CA', nome: 'Canadá', ddi: '1' },
    { iso: 'AU', nome: 'Austrália', ddi: '61' },
    { iso: 'CH', nome: 'Suíça', ddi: '41' },
];

export const estados = {
  BR: [
  { code: 'AC', name: 'Acre' },
  { code: 'AL', name: 'Alagoas' },
  { code: 'AP', name: 'Amapá' },
  { code: 'AM', name: 'Amazonas' },
  { code: 'BA', name: 'Bahia' },
  { code: 'CE', name: 'Ceará' },
  { code: 'DF', name: 'Distrito Federal' },
  { code: 'ES', name: 'Espírito Santo' },
  { code: 'GO', name: 'Goiás' },
  { code: 'MA', name: 'Maranhão' },
  { code: 'MT', name: 'Mato Grosso' },
  { code: 'MS', name: 'Mato Grosso do Sul' },
  { code: 'MG', name: 'Minas Gerais' },
  { code: 'PA', name: 'Pará' },
  { code: 'PB', name: 'Paraíba' },
  { code: 'PR', name: 'Paraná' },
  { code: 'PE', name: 'Pernambuco' },
  { code: 'PI', name: 'Piauí' },
  { code: 'RJ', name: 'Rio de Janeiro' },
  { code: 'RN', name: 'Rio Grande do Norte' },
  { code: 'RS', name: 'Rio Grande do Sul' },
  { code: 'RO', name: 'Rondônia' },
  { code: 'RR', name: 'Roraima' },
  { code: 'SC', name: 'Santa Catarina' },
  { code: 'SP', name: 'São Paulo' },
  { code: 'SE', name: 'Sergipe' },
  { code: 'TO', name: 'Tocantins' },
],
  US: [
  { code: 'AL', name: 'Alabama' },
  { code: 'AK', name: 'Alaska' },
  { code: 'AZ', name: 'Arizona' },
  { code: 'AR', name: 'Arkansas' },
  { code: 'CA', name: 'California' },
  { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' },
  { code: 'DE', name: 'Delaware' },
  { code: 'DC', name: 'District of Columbia' },
  { code: 'FL', name: 'Florida' },
  { code: 'GA', name: 'Georgia' },
  { code: 'HI', name: 'Hawaii' },
  { code: 'ID', name: 'Idaho' },
  { code: 'IL', name: 'Illinois' },
  { code: 'IN', name: 'Indiana' },
  { code: 'IA', name: 'Iowa' },
  { code: 'KS', name: 'Kansas' },
  { code: 'KY', name: 'Kentucky' },
  { code: 'LA', name: 'Louisiana' },
  { code: 'ME', name: 'Maine' },
  { code: 'MD', name: 'Maryland' },
  { code: 'MA', name: 'Massachusetts' },
  { code: 'MI', name: 'Michigan' },
  { code: 'MN', name: 'Minnesota' },
  { code: 'MS', name: 'Mississippi' },
  { code: 'MO', name: 'Missouri' },
  { code: 'MT', name: 'Montana' },
  { code: 'NE', name: 'Nebraska' },
  { code: 'NV', name: 'Nevada' },
  { code: 'NH', name: 'New Hampshire' },
  { code: 'NJ', name: 'New Jersey' },
  { code: 'NM', name: 'New Mexico' },
  { code: 'NY', name: 'New York' },
  { code: 'NC', name: 'North Carolina' },
  { code: 'ND', name: 'North Dakota' },
  { code: 'OH', name: 'Ohio' },
  { code: 'OK', name: 'Oklahoma' },
  { code: 'OR', name: 'Oregon' },
  { code: 'PA', name: 'Pennsylvania' },
  { code: 'RI', name: 'Rhode Island' },
  { code: 'SC', name: 'South Carolina' },
  { code: 'SD', name: 'South Dakota' },
  { code: 'TN', name: 'Tennessee' },
  { code: 'TX', name: 'Texas' },
  { code: 'UT', name: 'Utah' },
  { code: 'VT', name: 'Vermont' },
  { code: 'VA', name: 'Virginia' },
  { code: 'WA', name: 'Washington' },
  { code: 'WV', name: 'West Virginia' },
  { code: 'WI', name: 'Wisconsin' },
  { code: 'WY', name: 'Wyoming' },
],
};

export const fusos = {
  BR: [
  { value: 'America/Sao_Paulo', label: 'Brasília (São Paulo)' },
  { value: 'America/Manaus', label: 'Manaus' },
  { value: 'America/Cuiaba', label: 'Cuiabá' },
  { value: 'America/Rio_Branco', label: 'Rio Branco' },
  { value: 'America/Noronha', label: 'Fernando de Noronha' },
  { value: 'UTC', label: 'UTC' },
],
  US: [
  { value: 'America/New_York', label: 'Eastern (New York)' },
  { value: 'America/Chicago', label: 'Central (Chicago)' },
  { value: 'America/Denver', label: 'Mountain (Denver)' },
  { value: 'America/Phoenix', label: 'Arizona (Phoenix)' },
  { value: 'America/Los_Angeles', label: 'Pacific (Los Angeles)' },
  { value: 'America/Anchorage', label: 'Alaska (Anchorage)' },
  { value: 'Pacific/Honolulu', label: 'Hawaii (Honolulu)' },
],

  PT: [
    { value: 'Europe/Lisbon', label: 'Portugal continental (Lisboa)' },
    { value: 'Atlantic/Madeira', label: 'Madeira (Funchal)' },
    { value: 'Atlantic/Azores', label: 'Açores (Ponta Delgada)' },
  ],
  ES: [
    { value: 'Europe/Madrid', label: 'Espanha peninsular (Madri)' },
    { value: 'Atlantic/Canary', label: 'Ilhas Canárias (Las Palmas)' },
  ],
  IT: [{ value: 'Europe/Rome', label: 'Itália (Roma)' }],
  FR: [
    { value: 'Europe/Paris', label: 'França metropolitana (Paris)' },
    { value: 'America/Guadeloupe', label: 'Guadalupe' },
    { value: 'America/Martinique', label: 'Martinica' },
    { value: 'America/Cayenne', label: 'Guiana Francesa (Caiena)' },
    { value: 'Indian/Reunion', label: 'Reunião' },
    { value: 'Pacific/Tahiti', label: 'Polinésia Francesa (Taiti)' },
    { value: 'Pacific/Noumea', label: 'Nova Caledônia (Numeá)' },
  ],
  DE: [{ value: 'Europe/Berlin', label: 'Alemanha (Berlim)' }],
  GB: [{ value: 'Europe/London', label: 'Reino Unido (Londres)' }],
  CH: [{ value: 'Europe/Zurich', label: 'Suíça (Zurique)' }],
  JP: [{ value: 'Asia/Tokyo', label: 'Japão (Tóquio)' }],
  AR: [{ value: 'America/Argentina/Buenos_Aires', label: 'Argentina (Buenos Aires)' }],
  UY: [{ value: 'America/Montevideo', label: 'Uruguai (Montevidéu)' }],
  PY: [{ value: 'America/Asuncion', label: 'Paraguai (Assunção)' }],
  BO: [{ value: 'America/La_Paz', label: 'Bolívia (La Paz)' }],
  CO: [{ value: 'America/Bogota', label: 'Colômbia (Bogotá)' }],
  PE: [{ value: 'America/Lima', label: 'Peru (Lima)' }],
  VE: [{ value: 'America/Caracas', label: 'Venezuela (Caracas)' }],
  CL: [
    { value: 'America/Santiago', label: 'Chile continental (Santiago)' },
    { value: 'America/Punta_Arenas', label: 'Magallanes (Punta Arenas)' },
    { value: 'Pacific/Easter', label: 'Ilha de Páscoa' },
  ],
  MX: [
    { value: 'America/Mexico_City', label: 'Centro (Cidade do México)' },
    { value: 'America/Cancun', label: 'Sudeste (Cancún)' },
    { value: 'America/Monterrey', label: 'Monterrey' },
    { value: 'America/Chihuahua', label: 'Chihuahua' },
    { value: 'America/Ciudad_Juarez', label: 'Faixa de fronteira (Ciudad Juárez)' },
    { value: 'America/Mazatlan', label: 'Pacífico (Mazatlán)' },
    { value: 'America/Tijuana', label: 'Noroeste (Tijuana)' },
  ],
  CA: [
    { value: 'America/Toronto', label: 'Leste (Toronto)' },
    { value: 'America/Halifax', label: 'Atlântico (Halifax)' },
    { value: 'America/St_Johns', label: 'Terra Nova (St. John’s)' },
    { value: 'America/Winnipeg', label: 'Central (Winnipeg)' },
    { value: 'America/Edmonton', label: 'Montanhas (Edmonton)' },
    { value: 'America/Vancouver', label: 'Pacífico (Vancouver)' },
  ],
  AU: [
    { value: 'Australia/Sydney', label: 'Nova Gales do Sul (Sydney)' },
    { value: 'Australia/Melbourne', label: 'Victoria (Melbourne)' },
    { value: 'Australia/Brisbane', label: 'Queensland (Brisbane)' },
    { value: 'Australia/Adelaide', label: 'Austrália do Sul (Adelaide)' },
    { value: 'Australia/Hobart', label: 'Tasmânia (Hobart)' },
    { value: 'Australia/Darwin', label: 'Território do Norte (Darwin)' },
    { value: 'Australia/Perth', label: 'Austrália Ocidental (Perth)' },
  ],
};

// Mesmas verificações e máscaras do cadastro nativo (documentBr e documentUs).
export function documentDigits(value) {
  return String(value ?? '').replace(/\D/g, '');
}

export function normalizeCnpj(value) {
  return String(value ?? '')
    .toUpperCase()
    .replace(/[\s./-]/g, '');
}

export function isValidCpf(value) {
  const digits = documentDigits(value);
  if (digits.length !== 11 || /^(\d)\1+$/.test(digits)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i += 1) sum += Number(digits[i]) * (10 - i);
  let check = 11 - (sum % 11);
  if (check >= 10) check = 0;
  if (check !== Number(digits[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i += 1) sum += Number(digits[i]) * (11 - i);
  check = 11 - (sum % 11);
  if (check >= 10) check = 0;
  return check === Number(digits[10]);
}

export function isValidCnpj(value) {
  const cnpj = normalizeCnpj(value);
  if (!/^[A-Z0-9]{12}[0-9]{2}$/.test(cnpj) || /^([0-9])\1{13}$/.test(cnpj)) return false;

  const checkDigit = (input, weights) => {
    const sum = weights.reduce(
      (acc, weight, index) => acc + (input.charCodeAt(index) - 48) * weight,
      0,
    );
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };

  const first = checkDigit(cnpj, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const second = checkDigit(`${cnpj.slice(0, 12)}${first}`, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return first === Number(cnpj[12]) && second === Number(cnpj[13]);
}

export function maskCpf(value) {
  return documentDigits(value)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function maskCnpj(value) {
  const raw = String(value ?? '');
  const cnpj = normalizeCnpj(raw);
  if (!/^[A-Z0-9]*$/.test(cnpj)) return raw;

  const chars = cnpj.slice(0, 14);
  let masked = chars.slice(0, 2);
  if (chars.length > 2) masked += `.${chars.slice(2, 5)}`;
  if (chars.length > 5) masked += `.${chars.slice(5, 8)}`;
  if (chars.length > 8) masked += `/${chars.slice(8, 12)}`;
  if (chars.length > 12) masked += `-${chars.slice(12, 14)}`;
  return masked;
}

export function usDocumentDigits(value) {
  return String(value ?? '').replace(/\D/g, '');
}

const EIN_PREFIXES = new Set([
  '01', '02', '03', '04', '05', '06', '10', '11', '12', '13', '14', '15', '16',
  '20', '21', '22', '23', '24', '25', '26', '27', '30', '31', '32', '33', '34',
  '35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46', '47',
  '48', '50', '51', '52', '53', '54', '55', '56', '57', '58', '59', '60', '61',
  '62', '63', '64', '65', '66', '67', '68', '71', '72', '73', '74', '75', '76',
  '77', '80', '81', '82', '83', '84', '85', '86', '87', '88', '90', '91', '92',
  '93', '94', '95', '98', '99',
]);

export function isValidEin(value) {
  const digits = usDocumentDigits(value);
  if (digits.length !== 9) return false;
  return EIN_PREFIXES.has(digits.slice(0, 2));
}

export function maskEin(value) {
  const digits = usDocumentDigits(value).slice(0, 9);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}-${digits.slice(2)}`;
}
