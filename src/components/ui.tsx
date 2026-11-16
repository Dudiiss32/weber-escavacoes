import { useState, type ReactNode, type SVGProps } from 'react'
import { empresa } from '../config/site'
import { registrarEvento } from '../lib/analytics'
import { linkWhatsApp } from '../lib/whatsapp'

/* ---------- Ícones (SVG inline, sem dependências) ---------- */

type IconProps = SVGProps<SVGSVGElement>
const base: IconProps = { width: 20, height: 20, viewBox: '0 0 24 24', 'aria-hidden': true, focusable: false }

export const IconWhatsApp = (p: IconProps) => (
  <svg {...base} fill="currentColor" {...p}>
    <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.36A9.93 9.93 0 1 0 12.04 2Zm0 1.8a8.12 8.12 0 1 1-4.14 15.1l-.3-.17-3.08.8.83-3-.2-.31A8.1 8.1 0 0 1 12.04 3.8Zm-3.5 4.3c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.43 1.03 2.6c.13.17 1.75 2.8 4.32 3.81 2.14.84 2.57.67 3.04.63.46-.04 1.5-.61 1.7-1.2.22-.6.22-1.1.15-1.21-.06-.1-.23-.17-.48-.3-.25-.12-1.5-.74-1.73-.82-.23-.09-.4-.13-.57.12-.17.26-.65.83-.8 1-.15.16-.3.19-.55.06-.25-.12-1.07-.4-2.04-1.26a7.6 7.6 0 0 1-1.4-1.75c-.15-.25-.02-.39.11-.51.11-.11.25-.3.38-.44.12-.15.16-.25.25-.42.08-.17.04-.32-.02-.44-.07-.13-.57-1.37-.78-1.87-.2-.5-.41-.41-.57-.42l-.49-.01Z" />
  </svg>
)

export const IconInstagram = (p: IconProps) => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth={1.8} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
  </svg>
)

export const IconPhone = (p: IconProps) => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
  </svg>
)

export const IconPin = (p: IconProps) => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.500C5 14.9 12 21 12 21Z" />
    <circle cx="12" cy="9.500" r="2.500" />
  </svg>
)

export const IconMail = (p: IconProps) => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.500 7 8.500 6 8.500-6" />
  </svg>
)

export const IconArrow = (p: IconProps) => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

export const IconClose = (p: IconProps) => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

export const IconCheck = (p: IconProps) => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="m5 12.500 4.500 4.500L19 7.500" />
  </svg>
)

/* ---------- Logo ---------- */

/**
 * PROVISÓRIO: redesenho aproximado do logo do Instagram (engrenagem + arco verde).
 * Substituir pelo arquivo original do logo quando a empresa enviar.
 */
export function Logo({ compacto = false }: { compacto?: boolean }) {
  return (
    <span className="logo">
      <svg className="logo__marca" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="12" strokeDasharray="15.7 15.72" />
        <circle cx="50" cy="50" r="37" fill="currentColor" />
        <circle cx="50" cy="50" r="30" fill="var(--bg)" />
        <path d="M40 27a27 27 0 1 0 0 46a31 31 0 0 1 0-46z" fill="var(--green)" />
        <text x="55" y="61" textAnchor="middle" fontFamily="'Barlow Condensed', Arial, sans-serif" fontWeight="800" fontSize="32" fill="currentColor">
          W
        </text>
      </svg>
      {!compacto && (
        <span className="logo__texto">
          <strong>WEBER</strong>
          <span>Escavações</span>
        </span>
      )}
    </span>
  )
}

/* ---------- Foto real com substituto visível ---------- */

interface FotoProps {
  src: string
  alt: string
  className?: string
  /** true só para a foto do topo (carrega com prioridade). */
  prioridade?: boolean
}

/** Mostra a foto real; se o arquivo ainda não existe, mostra um quadro "Foto provisória". */
export function Foto({ src, alt, className = '', prioridade = false }: FotoProps) {
  const [falhou, setFalhou] = useState(false)
  if (falhou) {
    return (
      <div className={`foto foto--vazia ${className}`} role="img" aria-label={`${alt} (foto provisória)`}>
        <span className="foto__aviso">
          <strong>Foto provisória</strong>
          <small>adicionar public{src}</small>
        </span>
      </div>
    )
  }
  return (
    <img
      className={`foto ${className}`}
      src={src}
      alt={alt}
      loading={prioridade ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFalhou(true)}
    />
  )
}

/* ---------- Links de conversão ---------- */

interface WhatsAppLinkProps {
  origem: string
  servico?: string
  className?: string
  children: ReactNode
  ariaLabel?: string
}

export function WhatsAppLink({ origem, servico, className, children, ariaLabel }: WhatsAppLinkProps) {
  return (
    <a
      className={className}
      href={linkWhatsApp(servico)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      onClick={() => registrarEvento('click_whatsapp', { origem, servico })}
    >
      {children}
    </a>
  )
}

export function InstagramLink({ origem, className, children }: { origem: string; className?: string; children: ReactNode }) {
  return (
    <a
      className={className}
      href={empresa.instagram.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => registrarEvento('click_instagram', { origem })}
    >
      {children}
    </a>
  )
}

/* ---------- Cabeçalho de seção ---------- */

export function TituloSecao({ numero, rotulo, titulo, texto }: { numero: string; rotulo: string; titulo: string; texto?: string }) {
  return (
    <header className="secao__cabecalho reveal">
      <p className="secao__rotulo">
        <span>{numero}</span> {rotulo}
      </p>
      <h2 className="secao__titulo">{titulo}</h2>
      {texto && <p className="secao__texto">{texto}</p>}
    </header>
  )
}
