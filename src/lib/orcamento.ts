import type { ApiResposta, ErrosForm, OrcamentoForm, ResultadoEnvio } from '../types'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const formularioOnlineAtivo = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)

export const MAX_FOTOS = 3
export const MAX_TAMANHO_FOTO = 5 * 1024 * 1024
const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp']

export const formVazio: OrcamentoForm = {
  nome: '',
  telefone: '',
  email: '',
  servico: '',
  local: '',
  descricao: '',
  website: '',
}

/** (54) 99999-9999 enquanto digita. */
export function mascaraTelefone(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export function validar(form: OrcamentoForm, fotos: File[]): ErrosForm {
  const erros: ErrosForm = {}
  if (form.nome.trim().length < 2) erros.nome = 'Informe seu nome.'
  const digitos = form.telefone.replace(/\D/g, '')
  if (digitos.length < 10) erros.telefone = 'Informe um telefone com DDD.'
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()))
    erros.email = 'E-mail inválido.'
  if (!form.servico) erros.servico = 'Escolha o tipo de serviço.'
  if (form.local.trim().length < 2) erros.local = 'Informe a cidade ou o endereço da obra.'
  if (form.descricao.trim().length < 10) erros.descricao = 'Descreva o serviço em poucas palavras.'
  if (fotos.length > MAX_FOTOS) erros.fotos = `Envie no máximo ${MAX_FOTOS} fotos.`
  else if (fotos.some((f) => !TIPOS_FOTO.includes(f.type))) erros.fotos = 'Use fotos JPG, PNG ou WebP.'
  else if (fotos.some((f) => f.size > MAX_TAMANHO_FOTO)) erros.fotos = 'Cada foto pode ter até 5 MB.'
  return erros
}

const MENSAGENS: Record<string, string> = {
  muitas_tentativas: 'Muitas solicitações em pouco tempo. Tente de novo mais tarde ou chame no WhatsApp.',
  dados_invalidos: 'Confira os campos do formulário e tente novamente.',
}

/**
 * Envia para a Edge Function `orcamento`, que valida de novo, grava no banco
 * e dispara os e-mails. O navegador só conhece a chave pública (anon).
 */
export async function enviarOrcamento(
  form: OrcamentoForm,
  fotos: File[],
  tempoPreenchimentoMs: number,
): Promise<ResultadoEnvio> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return { tipo: 'nao_configurado' }

  const corpo = new FormData()
  for (const [chave, valor] of Object.entries(form)) corpo.append(chave, valor.trim())
  corpo.append('t', String(Math.round(tempoPreenchimentoMs)))
  fotos.forEach((f) => corpo.append('fotos', f))

  try {
    const resp = await fetch(`${SUPABASE_URL}/functions/v1/orcamento`, {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY },
      body: corpo,
    })
    const json = (await resp.json().catch(() => ({ ok: false }))) as ApiResposta
    if (resp.ok && json.ok) return { tipo: 'sucesso' }
    return {
      tipo: 'erro',
      mensagem: MENSAGENS[json.erro ?? ''] ?? 'Não foi possível enviar agora. Tente novamente ou chame no WhatsApp.',
    }
  } catch {
    return { tipo: 'erro', mensagem: 'Sem conexão com o servidor. Verifique sua internet ou chame no WhatsApp.' }
  }
}

/** Texto do orçamento para enviar pelo WhatsApp (usado enquanto o formulário online não está ativo). */
export function resumoParaWhatsApp(form: OrcamentoForm): string {
  return [
    'Olá! Gostaria de um orçamento.',
    `Nome: ${form.nome.trim()}`,
    `Serviço: ${form.servico}`,
    `Local da obra: ${form.local.trim()}`,
    `Descrição: ${form.descricao.trim()}`,
  ].join('\n')
}
