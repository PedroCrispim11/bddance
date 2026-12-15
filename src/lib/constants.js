export const DAYS_OF_WEEK = [
  { value: 1, label: 'Segunda-feira', short: 'Seg' },
  { value: 2, label: 'Terça-feira', short: 'Ter' },
  { value: 3, label: 'Quarta-feira', short: 'Qua' },
  { value: 4, label: 'Quinta-feira', short: 'Qui' },
  { value: 5, label: 'Sexta-feira', short: 'Sex' },
  { value: 6, label: 'Sábado', short: 'Sáb' },
];

export const VALID_SLOTS = [
  { value: 9, label: '09:00 - 10:00', shift: 'Manhã' },
  { value: 10, label: '10:00 - 11:00', shift: 'Manhã' },
  { value: 11, label: '11:00 - 12:00', shift: 'Manhã' },
  { value: 17, label: '17:00 - 18:00', shift: 'Noite' },
  { value: 18, label: '18:00 - 19:00', shift: 'Noite' },
  { value: 19, label: '19:00 - 20:00', shift: 'Noite' },
  { value: 20, label: '20:00 - 21:00', shift: 'Noite' },
];

export const LEVELS = [
  'Baby Class',
  'Iniciante',
  'Intermediário',
  'Avançado',
  'Livre',
];

export const INTERNAL_EMAIL_DOMAIN = 'bddance.local';

export function normalizeText(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function generateCredentials(fullName, birthYear) {
  const parts = normalizeText(fullName).split(/\s+/).filter(Boolean);
  const firstName = parts[0] || 'usuario';
  const lastName = parts.length > 1 ? parts[parts.length - 1] : 'prof';
  const username = `${firstName}.${lastName}`;
  const defaultPassword = `@${firstName}${birthYear}`;
  return {
    username,
    defaultPassword,
    internalEmail: `${username}@${INTERNAL_EMAIL_DOMAIN}`,
  };
}
