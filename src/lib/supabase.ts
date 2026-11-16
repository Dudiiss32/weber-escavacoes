import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Cliente usado SOMENTE pelo painel /admin (carregado sob demanda).
 * Usa a chave pública; o acesso aos dados é controlado pelas políticas RLS.
 */
const url = import.meta.env.VITE_SUPABASE_URL
const chave = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase: SupabaseClient | null = url && chave ? createClient(url, chave) : null
