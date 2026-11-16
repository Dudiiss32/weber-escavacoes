import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { STATUS_ORCAMENTO, type Orcamento, type OrcamentoStatus } from '../types'
import './admin.css'

const ROTULOS: Record<OrcamentoStatus, string> = {
  novo: 'Novo',
  em_contato: 'Em contato',
  orcado: 'Orçado',
  fechado: 'Fechado',
  descartado: 'Descartado',
}

const formatarData = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  const entrar = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setCarregando(true)
    setErro('')
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
    setCarregando(false)
    if (error) setErro('E-mail ou senha incorretos.')
  }

  return (
    <form className="adm-login" onSubmit={entrar}>
      <h1>Weber Escavações</h1>
      <p>Painel de orçamentos</p>
      <label>
        E-mail
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
      </label>
      <label>
        Senha
        <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" required />
      </label>
      {erro && <p className="adm-erro">{erro}</p>}
      <button type="submit" disabled={carregando}>
        {carregando ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  )
}

function Fotos({ caminhos }: { caminhos: string[] }) {
  const [urls, setUrls] = useState<string[]>([])
  useEffect(() => {
    if (!supabase || caminhos.length === 0) return
    let ativo = true
    // Bucket privado: gera links temporários (1 hora) só para o admin logado.
    supabase.storage
      .from('orcamentos')
      .createSignedUrls(caminhos, 3600)
      .then(({ data }) => {
        if (ativo && data) setUrls(data.flatMap((d) => (d.signedUrl ? [d.signedUrl] : [])))
      })
    return () => {
      ativo = false
    }
  }, [caminhos])
  if (urls.length === 0) return null
  return (
    <div className="adm-fotos">
      {urls.map((u) => (
        <a key={u} href={u} target="_blank" rel="noopener noreferrer">
          <img src={u} alt="Foto enviada pelo cliente" loading="lazy" />
        </a>
      ))}
    </div>
  )
}

function Painel() {
  const [lista, setLista] = useState<Orcamento[]>([])
  const [filtro, setFiltro] = useState<OrcamentoStatus | 'todos'>('todos')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  const carregar = useCallback(async () => {
    if (!supabase) return
    setCarregando(true)
    const { data, error } = await supabase
      .from('orcamentos')
      .select('id, created_at, nome, telefone, email, servico, local, descricao, fotos, status, observacoes')
      .order('created_at', { ascending: false })
      .limit(200)
    setCarregando(false)
    if (error) {
      setErro('Não foi possível carregar. Confira se este usuário está cadastrado como administrador.')
      return
    }
    setErro('')
    setLista((data ?? []) as Orcamento[])
  }, [])

  useEffect(() => {
    void carregar()
  }, [carregar])

  const atualizar = async (id: string, mudanca: Partial<Pick<Orcamento, 'status' | 'observacoes'>>) => {
    if (!supabase) return
    const anterior = lista
    setLista((l) => l.map((o) => (o.id === id ? { ...o, ...mudanca } : o)))
    const { error } = await supabase.from('orcamentos').update(mudanca).eq('id', id)
    if (error) {
      setLista(anterior)
      setErro('Não foi possível salvar a alteração.')
    }
  }

  const visiveis = filtro === 'todos' ? lista : lista.filter((o) => o.status === filtro)

  return (
    <div className="adm">
      <header className="adm-topo">
        <h1>Orçamentos</h1>
        <div>
          <button type="button" onClick={() => void carregar()}>
            Atualizar
          </button>
          <button type="button" onClick={() => void supabase?.auth.signOut()}>
            Sair
          </button>
        </div>
      </header>

      <div className="adm-filtros" role="tablist" aria-label="Filtrar por status">
        {(['todos', ...STATUS_ORCAMENTO] as const).map((s) => (
          <button key={s} type="button" role="tab" aria-selected={filtro === s} onClick={() => setFiltro(s)}>
            {s === 'todos' ? 'Todos' : ROTULOS[s]} ({s === 'todos' ? lista.length : lista.filter((o) => o.status === s).length})
          </button>
        ))}
      </div>

      {erro && <p className="adm-erro">{erro}</p>}
      {carregando && <p>Carregando…</p>}
      {!carregando && !erro && visiveis.length === 0 && <p>Nenhuma solicitação aqui.</p>}

      <ul className="adm-lista">
        {visiveis.map((o) => (
          <li key={o.id} className={`adm-item adm-item--${o.status}`}>
            <div className="adm-item__topo">
              <strong>{o.nome}</strong>
              <time dateTime={o.created_at}>{formatarData(o.created_at)}</time>
            </div>
            <p className="adm-item__meta">
              {o.servico} · {o.local}
            </p>
            <p>{o.descricao}</p>
            <Fotos caminhos={o.fotos} />
            <div className="adm-item__acoes">
              <a href={`https://wa.me/55${o.telefone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">
                WhatsApp {o.telefone}
              </a>
              {o.email && <a href={`mailto:${o.email}`}>{o.email}</a>}
              <label>
                Status
                <select value={o.status} onChange={(e) => void atualizar(o.id, { status: e.target.value as OrcamentoStatus })}>
                  {STATUS_ORCAMENTO.map((s) => (
                    <option key={s} value={s}>
                      {ROTULOS[s]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <textarea
              placeholder="Observações internas"
              defaultValue={o.observacoes ?? ''}
              rows={2}
              onBlur={(e) => {
                const texto = e.target.value.trim() || null
                if (texto !== o.observacoes) void atualizar(o.id, { observacoes: texto })
              }}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Admin() {
  const [sessao, setSessao] = useState<Session | null>(null)
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    document.title = 'Painel | Weber Escavações'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    if (!supabase) {
      setPronto(true)
      return
    }
    void supabase.auth.getSession().then(({ data }) => {
      setSessao(data.session)
      setPronto(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => setSessao(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (!pronto) return null
  if (!supabase)
    return (
      <div className="adm-login">
        <h1>Painel indisponível</h1>
        <p>Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (veja o README).</p>
      </div>
    )
  return sessao ? <Painel /> : <Login />
}
