import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { empresa, servicos } from '../config/site'
import { registrarEvento } from '../lib/analytics'
import {
  MAX_FOTOS,
  enviarOrcamento,
  formVazio,
  formularioOnlineAtivo,
  mascaraTelefone,
  resumoParaWhatsApp,
  validar,
} from '../lib/orcamento'
import { linkWhatsApp } from '../lib/whatsapp'
import type { ErrosForm, OrcamentoForm } from '../types'
import { IconArrow, IconCheck, IconInstagram, IconMail, IconPhone, IconPin, IconWhatsApp, InstagramLink, TituloSecao, WhatsAppLink } from './ui'

type Estado = 'parado' | 'enviando' | 'sucesso'

function FormularioOrcamento() {
  const [form, setForm] = useState<OrcamentoForm>(formVazio)
  const [fotos, setFotos] = useState<File[]>([])
  const [erros, setErros] = useState<ErrosForm>({})
  const [estado, setEstado] = useState<Estado>('parado')
  const [erroEnvio, setErroEnvio] = useState('')
  const inicio = useRef<number | null>(null)

  const marcarInicio = () => {
    if (inicio.current === null) {
      inicio.current = performance.now()
      registrarEvento('form_start')
    }
  }

  const alterar = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const campo = e.target.name as keyof OrcamentoForm
    const valor = campo === 'telefone' ? mascaraTelefone(e.target.value) : e.target.value
    setForm((f) => ({ ...f, [campo]: valor }))
    if (erros[campo]) setErros((er) => ({ ...er, [campo]: undefined }))
  }

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErroEnvio('')
    const encontrados = validar(form, fotos)
    setErros(encontrados)
    const primeiro = Object.keys(encontrados)[0]
    if (primeiro) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${primeiro}"]`)?.focus()
      return
    }

    // Sem Supabase configurado: o pedido segue pelo WhatsApp, já preenchido.
    if (!formularioOnlineAtivo) {
      registrarEvento('click_whatsapp', { origem: 'formulario', servico: form.servico })
      window.open(linkWhatsApp(undefined, resumoParaWhatsApp(form)), '_blank', 'noopener')
      return
    }

    setEstado('enviando')
    const resultado = await enviarOrcamento(form, fotos, performance.now() - (inicio.current ?? performance.now()))
    if (resultado.tipo === 'sucesso') {
      registrarEvento('form_submit', { servico: form.servico })
      setEstado('sucesso')
      setForm(formVazio)
      setFotos([])
      inicio.current = null
      return
    }
    setEstado('parado')
    setErroEnvio(resultado.tipo === 'erro' ? resultado.mensagem : 'Formulário indisponível. Chame no WhatsApp.')
  }

  if (estado === 'sucesso') {
    return (
      <div className="form form--sucesso" role="status">
        <span className="form__ok">
          <IconCheck width={30} height={30} />
        </span>
        <h3>Solicitação enviada!</h3>
        <p>Recebemos seu pedido de orçamento e vamos entrar em contato em breve. Se preferir agilizar, chame no WhatsApp.</p>
        <WhatsAppLink origem="form_sucesso" className="btn btn--whats">
          <IconWhatsApp /> Chamar no WhatsApp
        </WhatsAppLink>
        <button type="button" className="btn btn--contorno" onClick={() => setEstado('parado')}>
          Enviar outra solicitação
        </button>
      </div>
    )
  }

  const campo = (nome: keyof OrcamentoForm) => ({
    id: `f-${nome}`,
    name: nome,
    value: form[nome],
    onChange: alterar,
    onFocus: marcarInicio,
    'aria-invalid': Boolean(erros[nome]),
    'aria-describedby': erros[nome] ? `e-${nome}` : undefined,
  })
  const erro = (nome: keyof ErrosForm) =>
    erros[nome] && (
      <span id={`e-${nome}`} className="form__erro">
        {erros[nome]}
      </span>
    )

  return (
    <form className="form" onSubmit={enviar} noValidate>
      <h3>Solicite um orçamento</h3>

      <div className="form__grade">
        <label htmlFor="f-nome">
          Nome *
          <input {...campo('nome')} type="text" autoComplete="name" maxLength={120} />
          {erro('nome')}
        </label>
        <label htmlFor="f-telefone">
          Telefone / WhatsApp *
          <input {...campo('telefone')} type="tel" inputMode="numeric" autoComplete="tel" placeholder="(54) 99999-9999" />
          {erro('telefone')}
        </label>
        <label htmlFor="f-email">
          E-mail <small>(opcional)</small>
          <input {...campo('email')} type="email" autoComplete="email" maxLength={160} />
          {erro('email')}
        </label>
        <label htmlFor="f-servico">
          Tipo de serviço *
          <select {...campo('servico')}>
            <option value="">Selecione</option>
            {servicos.map((s) => (
              <option key={s.id} value={s.nome}>
                {s.nome}
              </option>
            ))}
            <option value="Outro">Outro</option>
          </select>
          {erro('servico')}
        </label>
        <label htmlFor="f-local" className="form__largo">
          Localização da obra *
          <input {...campo('local')} type="text" placeholder="Cidade, bairro ou endereço" maxLength={200} />
          {erro('local')}
        </label>
        <label htmlFor="f-descricao" className="form__largo">
          Descrição do serviço *
          <textarea {...campo('descricao')} rows={4} maxLength={2000} placeholder="Conte o que precisa: tipo de terreno, tamanho aproximado, prazo..." />
          {erro('descricao')}
        </label>

        {formularioOnlineAtivo && (
          <label htmlFor="f-fotos" className="form__largo">
            Fotos do local <small>(opcional, até {MAX_FOTOS})</small>
            <input
              id="f-fotos"
              name="fotos"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) => {
                setFotos(Array.from(e.target.files ?? []))
                setErros((er) => ({ ...er, fotos: undefined }))
              }}
            />
            {erro('fotos')}
          </label>
        )}

        {/* Honeypot: invisível para pessoas, robôs costumam preencher. */}
        <div className="form__armadilha" aria-hidden="true">
          <label htmlFor="f-website">Não preencha este campo</label>
          <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={alterar} />
        </div>
      </div>

      {erroEnvio && (
        <p className="form__falha" role="alert">
          {erroEnvio}
        </p>
      )}

      <button type="submit" className="btn btn--amarelo btn--grande form__enviar" disabled={estado === 'enviando'}>
        {estado === 'enviando' ? 'Enviando…' : formularioOnlineAtivo ? 'Enviar solicitação' : 'Enviar pelo WhatsApp'}
        {estado !== 'enviando' && <IconArrow />}
      </button>
      <p className="form__nota">
        {formularioOnlineAtivo
          ? 'Seus dados são usados apenas para responder a este pedido de orçamento.'
          : 'Ao enviar, o WhatsApp abre com o seu pedido já escrito.'}
      </p>
    </form>
  )
}

export function Contato() {
  return (
    <section id="contato" className="secao secao--contato">
      <div className="container contato">
        <div>
          <TituloSecao
            numero="06"
            rotulo="Contato e orçamento"
            titulo="Vamos falar da sua obra"
            texto="O jeito mais rápido é o WhatsApp. Se preferir, preencha o formulário e retornamos."
          />
          <WhatsAppLink origem="contato" className="btn btn--whats btn--grande reveal">
            <IconWhatsApp /> Chamar no WhatsApp
          </WhatsAppLink>

          <ul className="contato__lista reveal">
            {empresa.telefones.map((t) => (
              <li key={t.numero}>
                <IconPhone />
                <a href={`tel:+${t.numero}`}>{t.rotulo}</a>
              </li>
            ))}
            {empresa.email && (
              <li>
                <IconMail />
                <a href={`mailto:${empresa.email}`}>{empresa.email}</a>
              </li>
            )}
            <li>
              <IconInstagram />
              <InstagramLink origem="contato">@{empresa.instagram.usuario}</InstagramLink>
            </li>
            <li>
              <IconPin />
              <span>
                {empresa.cidade} – {empresa.uf}
              </span>
            </li>
          </ul>
        </div>

        <div className="reveal">
          <FormularioOrcamento />
        </div>
      </div>
    </section>
  )
}
