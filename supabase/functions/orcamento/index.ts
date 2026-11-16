// Edge Function `orcamento` (Deno) — recebe o formulário do site.
// 1) valida de novo no servidor  2) barra spam  3) grava no banco
// 4) guarda as fotos em bucket privado  5) envia e-mails pelo Resend (se configurado)
//
// Secrets (Supabase > Edge Functions > Secrets):
//   RESEND_API_KEY   opcional — sem ela o pedido é gravado, só não vai e-mail
//   NOTIFY_EMAIL     e-mail da empresa que recebe o aviso
//   RESEND_FROM      ex.: "Weber Escavações <orcamento@seudominio.com.br>"
//   ALLOWED_ORIGINS  ex.: "https://seudominio.com.br,https://www.seudominio.com.br"
//   SITE_URL         ex.: "https://seudominio.com.br" (link do painel no e-mail)
// SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY já existem automaticamente.

import { createClient } from 'npm:@supabase/supabase-js@2'

const MAX_FOTOS = 3
const MAX_TAMANHO = 5 * 1024 * 1024
const TIPOS: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const LIMITE_POR_IP = 3 // pedidos por IP...
const JANELA_MIN = 15 // ...a cada 15 minutos

const origens = (Deno.env.get('ALLOWED_ORIGINS') ?? '*').split(',').map((s) => s.trim()).filter(Boolean)

function cors(req: Request): Record<string, string> {
  const origem = req.headers.get('origin') ?? ''
  const permitida = origens.includes('*') ? '*' : origens.includes(origem) ? origem : origens[0]
  return {
    'Access-Control-Allow-Origin': permitida,
    'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  }
}

function responder(req: Request, status: number, corpo: { ok: boolean; erro?: string }): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { ...cors(req), 'Content-Type': 'application/json' },
  })
}

const texto = (fd: FormData, campo: string): string => {
  const v = fd.get(campo)
  return typeof v === 'string' ? v.trim() : ''
}

const escapar = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)

async function sha256(valor: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(valor))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

interface Pedido {
  nome: string
  telefone: string
  email: string | null
  servico: string
  local: string
  descricao: string
}

function validar(fd: FormData): Pedido | null {
  const p: Pedido = {
    nome: texto(fd, 'nome'),
    telefone: texto(fd, 'telefone'),
    email: texto(fd, 'email') || null,
    servico: texto(fd, 'servico'),
    local: texto(fd, 'local'),
    descricao: texto(fd, 'descricao'),
  }
  const digitos = p.telefone.replace(/\D/g, '')
  const ok =
    p.nome.length >= 2 && p.nome.length <= 120 &&
    digitos.length >= 10 && digitos.length <= 13 && p.telefone.length <= 20 &&
    (p.email === null || (p.email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email))) &&
    p.servico.length >= 1 && p.servico.length <= 80 &&
    p.local.length >= 2 && p.local.length <= 200 &&
    p.descricao.length >= 10 && p.descricao.length <= 2000
  return ok ? p : null
}

/* ------------------------------------------------------------ e-mails */

function modeloEmail(titulo: string, conteudo: string): string {
  return `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#0c0e0d;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0c0e0d;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="padding:20px 28px;background:#131715;border-top:4px solid #f6b40e">
  <span style="font-size:22px;font-weight:800;letter-spacing:2px;color:#ffffff">WEBER</span>
  <span style="font-size:12px;font-weight:700;letter-spacing:4px;color:#2e9e4f">&nbsp;ESCAVAÇÕES</span>
</td></tr>
<tr><td style="padding:28px;background:#f2efe7;color:#131513;font-size:16px;line-height:1.55">
  <h1 style="margin:0 0 16px;font-size:22px;text-transform:uppercase">${titulo}</h1>
  ${conteudo}
</td></tr>
<tr><td style="padding:16px 28px;background:#131715;color:#a3aba5;font-size:13px">
  Weber Escavações · Bento Gonçalves – RS · (54) 99959-0088 · (54) 99625-3711
</td></tr>
</table></td></tr></table></body></html>`
}

const linha = (rotulo: string, valor: string) =>
  `<tr><td style="padding:6px 12px 6px 0;color:#5d625d;vertical-align:top;white-space:nowrap">${rotulo}</td><td style="padding:6px 0"><strong>${escapar(valor)}</strong></td></tr>`

async function enviarEmail(para: string, assunto: string, html: string, responderPara?: string): Promise<void> {
  const chave = Deno.env.get('RESEND_API_KEY')
  if (!chave) return
  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: Deno.env.get('RESEND_FROM') ?? 'Weber Escavações <onboarding@resend.dev>',
      to: [para],
      subject: assunto,
      html,
      ...(responderPara ? { reply_to: responderPara } : {}),
    }),
  })
  if (!resp.ok) console.error('Resend falhou', resp.status, await resp.text())
}

async function notificar(p: Pedido, qtdFotos: number): Promise<void> {
  const empresa = Deno.env.get('NOTIFY_EMAIL')
  const site = (Deno.env.get('SITE_URL') ?? '').replace(/\/$/, '')
  const whats = `https://wa.me/55${p.telefone.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '')}`
  const tarefas: Promise<void>[] = []

  if (empresa) {
    tarefas.push(
      enviarEmail(
        empresa,
        `Novo pedido de orçamento: ${p.servico} — ${p.nome}`,
        modeloEmail(
          'Novo pedido de orçamento',
          `<table role="presentation" cellpadding="0" cellspacing="0" style="font-size:16px">
            ${linha('Nome', p.nome)}${linha('Telefone', p.telefone)}${p.email ? linha('E-mail', p.email) : ''}
            ${linha('Serviço', p.servico)}${linha('Local', p.local)}${linha('Fotos', String(qtdFotos))}
          </table>
          <p style="margin:16px 0;padding:14px;background:#ffffff;border-left:4px solid #f6b40e;white-space:pre-wrap">${escapar(p.descricao)}</p>
          <p><a href="${whats}" style="display:inline-block;padding:12px 20px;background:#25d366;color:#05240f;font-weight:700;text-decoration:none;border-radius:4px">Responder no WhatsApp</a>
          ${site ? `&nbsp; <a href="${site}/admin" style="color:#131513">Abrir painel</a>` : ''}</p>`,
        ),
        p.email ?? undefined,
      ),
    )
  }

  if (p.email) {
    tarefas.push(
      enviarEmail(
        p.email,
        'Recebemos seu pedido de orçamento — Weber Escavações',
        modeloEmail(
          'Recebemos seu pedido',
          `<p>Olá, ${escapar(p.nome.split(' ')[0])}!</p>
          <p>Seu pedido de orçamento de <strong>${escapar(p.servico)}</strong> foi recebido. Vamos entrar em contato em breve pelo telefone informado.</p>
          <p>Se preferir agilizar, fale com a gente pelo WhatsApp: (54) 99959-0088.</p>`,
        ),
      ),
    )
  }

  await Promise.allSettled(tarefas)
}

/* ------------------------------------------------------------ handler */

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors(req) })
  if (req.method !== 'POST') return responder(req, 405, { ok: false, erro: 'metodo_invalido' })

  const origem = req.headers.get('origin')
  if (!origens.includes('*') && (!origem || !origens.includes(origem)))
    return responder(req, 403, { ok: false, erro: 'origem_invalida' })

  let fd: FormData
  try {
    fd = await req.formData()
  } catch {
    return responder(req, 400, { ok: false, erro: 'dados_invalidos' })
  }

  // Anti-spam silencioso: honeypot preenchido ou formulário enviado em menos de 3 s.
  // Responde "ok" para o robô não saber que foi barrado.
  if (texto(fd, 'website') !== '' || Number(texto(fd, 't')) < 3000) return responder(req, 200, { ok: true })

  const pedido = validar(fd)
  const fotos = fd.getAll('fotos').filter((f): f is File => f instanceof File && f.size > 0)
  if (!pedido || fotos.length > MAX_FOTOS || fotos.some((f) => !(f.type in TIPOS) || f.size > MAX_TAMANHO))
    return responder(req, 400, { ok: false, erro: 'dados_invalidos' })

  const chaveServico = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const db = createClient(Deno.env.get('SUPABASE_URL')!, chaveServico, { auth: { persistSession: false } })

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'desconhecido'
  const ipHash = await sha256(`${ip}:${chaveServico.slice(-16)}`)
  const desde = new Date(Date.now() - JANELA_MIN * 60_000).toISOString()
  const { count } = await db
    .from('orcamentos')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .gte('created_at', desde)
  if ((count ?? 0) >= LIMITE_POR_IP) return responder(req, 429, { ok: false, erro: 'muitas_tentativas' })

  const { data: criado, error } = await db
    .from('orcamentos')
    .insert({ ...pedido, ip_hash: ipHash })
    .select('id')
    .single()
  if (error || !criado) {
    console.error('Falha ao gravar orçamento', error)
    return responder(req, 500, { ok: false, erro: 'erro_interno' })
  }

  const caminhos: string[] = []
  for (const [i, foto] of fotos.entries()) {
    const caminho = `${criado.id}/${i + 1}.${TIPOS[foto.type]}`
    const { error: erroUpload } = await db.storage.from('orcamentos').upload(caminho, foto, { contentType: foto.type })
    if (erroUpload) console.error('Falha no upload', erroUpload)
    else caminhos.push(caminho)
  }
  if (caminhos.length > 0) await db.from('orcamentos').update({ fotos: caminhos }).eq('id', criado.id)

  await notificar(pedido, caminhos.length)
  return responder(req, 200, { ok: true })
})
