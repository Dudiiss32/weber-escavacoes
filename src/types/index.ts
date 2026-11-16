export interface Telefone {
  /** Como aparece no site, ex.: (54) 99959-0088 */
  rotulo: string
  /** Formato internacional só com dígitos, ex.: 5554999590088 */
  numero: string
}

export interface Servico {
  id: string
  nome: string
  descricao: string
  foto: string
  pontos: string[]
}

export interface Equipamento {
  id: string
  nome: string
  descricao: string
  foto: string
}

export interface FotoGaleria {
  src: string
  alt: string
  legenda?: string
}

export interface Diferencial {
  titulo: string
  texto: string
}

/** Campos do formulário de orçamento (lado do visitante). */
export interface OrcamentoForm {
  nome: string
  telefone: string
  email: string
  servico: string
  local: string
  descricao: string
  /** Honeypot anti-spam: humanos deixam vazio. */
  website: string
}

export type ErrosForm = Partial<Record<keyof OrcamentoForm | 'fotos', string>>

export const STATUS_ORCAMENTO = ['novo', 'em_contato', 'orcado', 'fechado', 'descartado'] as const
export type OrcamentoStatus = (typeof STATUS_ORCAMENTO)[number]

/** Linha da tabela public.orcamentos. */
export interface Orcamento {
  id: string
  created_at: string
  nome: string
  telefone: string
  email: string | null
  servico: string
  local: string
  descricao: string
  fotos: string[]
  status: OrcamentoStatus
  observacoes: string | null
}

/** Resposta da Edge Function `orcamento`. */
export interface ApiResposta {
  ok: boolean
  erro?: string
}

export type ResultadoEnvio =
  | { tipo: 'sucesso' }
  | { tipo: 'nao_configurado' }
  | { tipo: 'erro'; mensagem: string }

export type Consentimento = 'granted' | 'denied'
