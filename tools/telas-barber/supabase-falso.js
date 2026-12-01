// Troca o @supabase/supabase-js no build das telas: um cliente sem rede. Consultas devolvem listas vazias, a sessão
// é nula e o tempo real nunca conecta. Quem ler um dado de verdade por aqui recebe vazio, e o adaptador certo fica em
// isolamento.js.
import { supabase } from './isolamento.js';
export const createClient = () => supabase;
export class SupabaseClient {}
export class AuthError extends Error {}
export class AuthApiError extends AuthError {}
export const isAuthApiError = () => false, isAuthError = () => false;
export const REALTIME_SUBSCRIBE_STATES = { SUBSCRIBED: 'SUBSCRIBED', TIMED_OUT: 'TIMED_OUT', CLOSED: 'CLOSED', CHANNEL_ERROR: 'CHANNEL_ERROR' };
export const REALTIME_LISTEN_TYPES = { BROADCAST: 'broadcast', PRESENCE: 'presence', POSTGRES_CHANGES: 'postgres_changes', SYSTEM: 'system' };
export default { createClient };
