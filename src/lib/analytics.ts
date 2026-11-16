import type { Consentimento } from '../types'

/**
 * Google Analytics 4 — só carrega depois do consentimento do visitante (LGPD)
 * e nunca recebe dados pessoais (nome, telefone, e-mail ou texto do formulário).
 */

declare global {
  interface Window {
    dataLayer: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const GA_ID = import.meta.env.VITE_GA_ID
const CHAVE = 'weber-consent'

export const analyticsAtivo = Boolean(GA_ID)

export type EventoAnalytics =
  | 'view_servicos'
  | 'click_whatsapp'
  | 'click_instagram'
  | 'form_start'
  | 'form_submit'

export function lerConsentimento(): Consentimento | null {
  try {
    const v = localStorage.getItem(CHAVE)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return null
  }
}

export function salvarConsentimento(valor: Consentimento): void {
  try {
    localStorage.setItem(CHAVE, valor)
  } catch {
    /* navegação privada: segue sem persistir */
  }
  if (valor === 'granted') iniciarAnalytics()
}

let iniciado = false

export function iniciarAnalytics(): void {
  if (!GA_ID || iniciado || lerConsentimento() !== 'granted') return
  iniciado = true
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  // page_view da página inicial é enviado automaticamente pelo config
  window.gtag('config', GA_ID, { anonymize_ip: true })
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
  document.head.appendChild(s)
}

/** Parâmetros aceitos: apenas rótulos não pessoais (origem do clique, tipo de serviço). */
export function registrarEvento(nome: EventoAnalytics, params?: { origem?: string; servico?: string }): void {
  window.gtag?.('event', nome, params)
}
