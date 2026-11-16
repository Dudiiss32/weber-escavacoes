import { useEffect, useState } from 'react'
import { navegacao } from '../config/site'
import { IconWhatsApp, Logo, WhatsAppLink } from './ui'

export function Header() {
  const [rolou, setRolou] = useState(false)
  const [aberto, setAberto] = useState(false)

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 24)
    aoRolar()
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])

  useEffect(() => {
    document.body.classList.toggle('sem-rolagem', aberto)
    if (!aberto) return
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false)
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [aberto])

  return (
    <header className={`topo ${rolou ? 'topo--solido' : ''} ${aberto ? 'topo--aberto' : ''}`}>
      <div className="container topo__linha">
        <a href="#inicio" className="topo__logo" aria-label="Weber Escavações, início" onClick={() => setAberto(false)}>
          <Logo />
        </a>

        <nav id="menu" className="topo__nav" aria-label="Principal">
          {navegacao.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setAberto(false)}>
              {item.rotulo}
            </a>
          ))}
          <WhatsAppLink origem="menu" className="btn btn--whats topo__cta">
            <IconWhatsApp /> Orçamento
          </WhatsAppLink>
        </nav>

        <button
          type="button"
          className="topo__menu"
          aria-expanded={aberto}
          aria-controls="menu"
          aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setAberto((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}
