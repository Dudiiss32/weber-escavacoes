import { useEffect, useState } from 'react'
import { Contato } from './components/Contato'
import { Galeria } from './components/Galeria'
import { Header } from './components/Header'
import { Diferenciais, Equipamentos, Hero, Servicos, Sobre } from './components/Secoes'
import { IconInstagram, IconWhatsApp, InstagramLink, Logo, WhatsAppLink } from './components/ui'
import { empresa, navegacao } from './config/site'
import { useReveal } from './hooks/useReveal'
import { analyticsAtivo, iniciarAnalytics, lerConsentimento, salvarConsentimento } from './lib/analytics'

function Faixa() {
  const termos = ['Terraplanagem', 'Escavações', 'Sapatas', 'Fundações', 'Bento Gonçalves']
  return (
    <div className="faixa" aria-hidden="true">
      <div className="faixa__trilho">
        {[...termos, ...termos, ...termos, ...termos].map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </div>
    </div>
  )
}

function Rodape() {
  return (
    <footer className="rodape">
      <div className="container rodape__linha">
        <div>
          <Logo />
          <p>
            Empresa de terraplanagem situada em {empresa.cidade}, {empresa.uf}.
          </p>
        </div>
        <nav aria-label="Rodapé">
          {navegacao.map((n) => (
            <a key={n.href} href={n.href}>
              {n.rotulo}
            </a>
          ))}
        </nav>
        <div className="rodape__contato">
          {empresa.telefones.map((t) => (
            <a key={t.numero} href={`tel:+${t.numero}`}>
              {t.rotulo}
            </a>
          ))}
          <InstagramLink origem="rodape">
            <IconInstagram width={16} height={16} /> @{empresa.instagram.usuario}
          </InstagramLink>
        </div>
      </div>
      <div className="container rodape__base">
        <span>
          © {new Date().getFullYear()} {empresa.nome}
        </span>
      </div>
    </footer>
  )
}

function AvisoCookies() {
  const [visivel, setVisivel] = useState(() => analyticsAtivo && lerConsentimento() === null)
  if (!visivel) return null
  const responder = (valor: 'granted' | 'denied') => {
    salvarConsentimento(valor)
    setVisivel(false)
  }
  return (
    <div className="cookies" role="region" aria-label="Aviso de cookies">
      <p>Usamos cookies de medição (Google Analytics) para entender como o site é usado. Nenhum dado pessoal é enviado.</p>
      <div>
        <button type="button" className="btn btn--contorno" onClick={() => responder('denied')}>
          Recusar
        </button>
        <button type="button" className="btn btn--amarelo" onClick={() => responder('granted')}>
          Aceitar
        </button>
      </div>
    </div>
  )
}

export default function App() {
  useReveal()
  useEffect(() => iniciarAnalytics(), [])

  return (
    <>
      <a href="#conteudo" className="pular">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo">
        <Hero />
        <Sobre />
        <Faixa />
        <Servicos />
        <Equipamentos />
        <Galeria />
        <Diferenciais />
        <Contato />
      </main>
      <Rodape />
      <WhatsAppLink origem="flutuante" className="whats-flutuante" ariaLabel="Conversar no WhatsApp">
        <IconWhatsApp width={30} height={30} />
      </WhatsAppLink>
      <AvisoCookies />
    </>
  )
}
