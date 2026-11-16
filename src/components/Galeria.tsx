import { useCallback, useEffect, useRef, useState } from 'react'
import { empresa, galeria } from '../config/site'
import { Foto, IconArrow, IconClose, IconInstagram, InstagramLink, TituloSecao } from './ui'

export function Galeria() {
  const [aberta, setAberta] = useState<number | null>(null)
  const fecharRef = useRef<HTMLButtonElement>(null)
  const origemRef = useRef<HTMLElement | null>(null)
  const total = galeria.length

  const fechar = useCallback(() => {
    setAberta(null)
    origemRef.current?.focus()
  }, [])
  const mover = useCallback((passo: number) => setAberta((i) => (i === null ? i : (i + passo + total) % total)), [total])

  useEffect(() => {
    if (aberta === null) return
    document.body.classList.add('sem-rolagem')
    fecharRef.current?.focus()
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fechar()
      if (e.key === 'ArrowRight') mover(1)
      if (e.key === 'ArrowLeft') mover(-1)
    }
    window.addEventListener('keydown', aoTeclar)
    return () => {
      document.body.classList.remove('sem-rolagem')
      window.removeEventListener('keydown', aoTeclar)
    }
  }, [aberta === null, fechar, mover]) // eslint-disable-line react-hooks/exhaustive-deps

  const atual = aberta === null ? null : galeria[aberta]

  return (
    <section id="trabalhos" className="secao">
      <div className="container">
        <TituloSecao
          numero="04"
          rotulo="Trabalhos realizados"
          titulo="Obras que já passaram pelas nossas máquinas"
          texto="Toque em uma foto para ampliar."
        />
        <ul className="galeria">
          {galeria.map((foto, i) => (
            <li key={foto.src} className="reveal" style={{ transitionDelay: `${(i % 4) * 60}ms` }}>
              <button
                type="button"
                className="galeria__item"
                aria-label={`Ampliar foto ${i + 1} de ${total}`}
                onClick={(e) => {
                  origemRef.current = e.currentTarget
                  setAberta(i)
                }}
              >
                <Foto src={foto.src} alt={foto.alt} />
              </button>
            </li>
          ))}
        </ul>
        <InstagramLink origem="galeria" className="link-seta reveal">
          <IconInstagram /> Mais trabalhos em @{empresa.instagram.usuario} <IconArrow />
        </InstagramLink>
      </div>

      {atual && aberta !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Foto ampliada" onClick={fechar}>
          <button ref={fecharRef} type="button" className="lightbox__fechar" aria-label="Fechar" onClick={fechar}>
            <IconClose width={26} height={26} />
          </button>
          <button
            type="button"
            className="lightbox__seta lightbox__seta--ant"
            aria-label="Foto anterior"
            onClick={(e) => {
              e.stopPropagation()
              mover(-1)
            }}
          >
            <IconArrow width={26} height={26} />
          </button>
          <figure className="lightbox__figura" onClick={(e) => e.stopPropagation()}>
            <Foto key={atual.src} src={atual.src} alt={atual.alt} prioridade />
            <figcaption>
              {atual.legenda ? `${atual.legenda} · ` : ''}
              {aberta + 1} / {total}
            </figcaption>
          </figure>
          <button
            type="button"
            className="lightbox__seta"
            aria-label="Próxima foto"
            onClick={(e) => {
              e.stopPropagation()
              mover(1)
            }}
          >
            <IconArrow width={26} height={26} />
          </button>
        </div>
      )}
    </section>
  )
}
