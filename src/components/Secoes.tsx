import { useEffect, useRef } from 'react'
import { diferenciais, empresa, equipamentos, hero, servicos, sobre } from '../config/site'
import { registrarEvento } from '../lib/analytics'
import { Foto, IconArrow, IconCheck, IconInstagram, IconWhatsApp, InstagramLink, Logo, TituloSecao, WhatsAppLink } from './ui'

export function Hero() {
  return (
    <section id="inicio" className="hero">
      <div className="hero__fundo" aria-hidden="true">
        <Foto src={hero.foto} alt="" className="hero__foto" prioridade />
      </div>
      <div className="container hero__conteudo">
        <p className="hero__sobretitulo">
          <span className="hero__traco" /> {hero.sobretitulo}
        </p>
        <h1 className="hero__titulo">
          <span className="hero__marca">Weber Escavações</span>
          {hero.titulo.map((linha, i) => (
            <span key={linha} className="hero__linha" style={{ animationDelay: `${0.15 + i * 0.12}s` }}>
              {linha}
            </span>
          ))}
        </h1>
        <p className="hero__frase">{hero.frase}</p>
        <div className="hero__acoes">
          <WhatsAppLink origem="hero" className="btn btn--whats btn--grande">
            <IconWhatsApp /> Chamar no WhatsApp
          </WhatsAppLink>
          <a href="#contato" className="btn btn--contorno btn--grande">
            Solicitar orçamento <IconArrow />
          </a>
        </div>
      </div>
      <div className="hero__faixa">
        <div className="container hero__faixa-linha">
          <span>Terraplanagem</span>
          <span>Escavações</span>
          <span>Sapatas e fundações</span>
          <a href={`tel:+${empresa.telefones[0].numero}`}>{empresa.telefones[0].rotulo}</a>
        </div>
      </div>
    </section>
  )
}

export function Sobre() {
  return (
    <section id="sobre" className="secao">
      <div className="container sobre">
        <div className="sobre__foto reveal">
          <Foto src={sobre.foto} alt="Equipe e máquinas da Weber Escavações em obra" />
          <div className="sobre__selo">
            <Logo compacto />
            <span>
              {empresa.cidade}
              <br />
              {empresa.uf}
            </span>
          </div>
        </div>
        <div>
          <TituloSecao numero="01" rotulo="Sobre a empresa" titulo="Terraplanagem feita por quem é daqui" />
          {sobre.paragrafos.map((p) => (
            <p key={p} className="sobre__texto reveal">
              {p}
            </p>
          ))}
          <InstagramLink origem="sobre" className="link-seta reveal">
            <IconInstagram /> Veja o dia a dia em @{empresa.instagram.usuario} <IconArrow />
          </InstagramLink>
        </div>
      </div>
    </section>
  )
}

export function Servicos() {
  const ref = useRef<HTMLElement>(null)

  // Evento "visualização dos serviços": dispara uma única vez.
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    const obs = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          registrarEvento('view_servicos')
          obs.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <section id="servicos" className="secao secao--escura" ref={ref}>
      <div className="container">
        <TituloSecao
          numero="02"
          rotulo="Serviços"
          titulo="O que fazemos"
          texto="Cada obra começa no terreno. Escolha o serviço e peça seu orçamento direto pelo WhatsApp."
        />
        <div className="cards">
          {servicos.map((s, i) => (
            <article key={s.id} className="card reveal" style={{ transitionDelay: `${i * 80}ms` }}>
              <div className="card__foto">
                <Foto src={s.foto} alt={`${s.nome} realizada pela Weber Escavações`} />
                <span className="card__numero">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div className="card__corpo">
                <h3>{s.nome}</h3>
                <p>{s.descricao}</p>
                <ul>
                  {s.pontos.map((ponto) => (
                    <li key={ponto}>
                      <IconCheck width={16} height={16} /> {ponto}
                    </li>
                  ))}
                </ul>
                <WhatsAppLink origem="servicos" servico={s.nome} className="btn btn--amarelo card__btn">
                  Pedir orçamento <IconArrow />
                </WhatsAppLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Equipamentos() {
  return (
    <section id="equipamentos" className="secao">
      <div className="container">
        <TituloSecao numero="03" rotulo="Equipamentos" titulo="Máquinas para cada tipo de terreno" />
        <div className="maquinas">
          {equipamentos.map((e, i) => (
            <figure key={e.id} className="maquina reveal" style={{ transitionDelay: `${i * 100}ms` }}>
              <Foto src={e.foto} alt={`${e.nome} da Weber Escavações`} />
              <figcaption>
                <h3>{e.nome}</h3>
                <p>{e.descricao}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Diferenciais() {
  return (
    <section className="secao secao--escura" aria-labelledby="titulo-diferenciais">
      <div className="container">
        <header className="secao__cabecalho reveal">
          <p className="secao__rotulo">
            <span>05</span> Diferenciais
          </p>
          <h2 id="titulo-diferenciais" className="secao__titulo">
            Por que a Weber
          </h2>
        </header>
        <ol className="diferenciais">
          {diferenciais.map((d, i) => (
            <li key={d.titulo} className="reveal" style={{ transitionDelay: `${i * 90}ms` }}>
              <span className="diferenciais__n">{i + 1}</span>
              <h3>{d.titulo}</h3>
              <p>{d.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
