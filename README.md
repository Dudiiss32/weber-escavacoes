# Weber Escavações — site institucional

React + Vite + TypeScript + CSS puro. Backend no Supabase (banco, login do painel, fotos e Edge Function). Hospedagem na Vercel.


## Ficha do projeto

> Preencher e manter atualizado. É o que o "eu do futuro" vai ler quando
> precisar mexer neste site depois de meses sem abrir.

| | |
| --- | --- |
| **Cliente** | Weber Escavações |
| **Contato** | `A PREENCHER` (nome, WhatsApp) |
| **Situação** | **Em desenvolvimento** — ver "Pendências antes de publicar" |
| **Iniciado em** | 16/11/2026 |
| **Domínio** | ainda não definido (hoje em `weber-escavacoes.vercel.app`) |
| **Registrado em** | — (sem domínio próprio ainda) |
| **Renova em** | — |
| **Quem paga o domínio** | a definir com o cliente |
| **Hospedagem** | Vercel — **rever**: o plano Hobby é de uso não-comercial, migrar para Cloudflare Pages |
| **Custo da hospedagem** | plano gratuito |
| **Banco / Supabase** | Supabase, plano gratuito — banco, login do painel, fotos e Edge Function |
| **Analytics** | Google Analytics 4 (`VITE_GA_ID`) |
| **Manutenção combinada** | a combinar na entrega |
| **Valor mensal** | a combinar na entrega |
| **O cliente edita sozinho** | orçamentos pelo painel `/admin`; textos e fotos só por código |

### Como publicar uma alteração

Push na branch principal publica pela Vercel. Build: `npm run build` (confere tipos e gera `dist/`).

### Para onde vai o formulário

Edge Function `supabase/functions/orcamento`, que grava no banco e dispara e-mail. Sem Supabase configurado, abre o WhatsApp com a mensagem pronta (`VITE_WHATSAPP_NUMBER`).

### Senhas e acessos

Não ficam aqui. Estão no gerenciador de senhas, na entrada "Weber Escavações".

---
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # confere os tipos e gera dist/
```

## Onde mexer

| O quê | Arquivo |
| --- | --- |
| Textos, serviços, equipamentos, telefones, galeria | `src/config/site.ts` |
| Fotos reais | `public/fotos/` (nomes em `public/fotos/LEIA-ME.txt`) |
| Cores, fontes e animações | `src/styles/global.css` |
| Formulário (validação e envio) | `src/lib/orcamento.ts`, `src/components/Contato.tsx` |
| Painel `/admin` | `src/admin/Admin.tsx` |
| Banco, RLS e bucket | `supabase/migrations/0001_orcamentos.sql` |
| Recebimento do formulário e e-mails | `supabase/functions/orcamento/index.ts` |

## Pendências antes de publicar

- [ ] Fotos reais em `public/fotos/` (hoje aparecem quadros "Foto provisória")
- [ ] Arquivo original do logo (o atual é um redesenho aproximado, em `src/components/ui.tsx`)
- [ ] Revisar os textos marcados com `REVISAR` em `src/config/site.ts`
- [ ] Confirmar qual número é o WhatsApp principal
- [ ] História da empresa, região atendida e e-mail de contato
- [ ] Domínio definitivo (`VITE_SITE_URL`)

## Como funciona sem configurar nada

Sem as variáveis do Supabase, o site já funciona: o formulário monta o pedido e abre o WhatsApp com a mensagem pronta. Com o Supabase configurado, o pedido passa a ser gravado no banco, aceita fotos e dispara e-mails.

## Configuração

### 1. Supabase

1. Crie um projeto em supabase.com (plano Free: até 2 projetos ativos por organização).
2. **SQL Editor** → cole e rode `supabase/migrations/0001_orcamentos.sql`.
3. **Authentication → Users → Add user**: crie o usuário do painel (e-mail e senha). Depois, no SQL Editor:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'EMAIL-DO-ADMIN';
   ```
4. **Authentication → Sign In / Providers**: desligue "Allow new users to sign up".
5. Publique a função (precisa da CLI: `npm i -g supabase`):
   ```bash
   supabase login
   supabase link --project-ref SEU_PROJECT_REF
   supabase functions deploy orcamento
   ```
6. **Edge Functions → Secrets**: `NOTIFY_EMAIL`, `ALLOWED_ORIGINS`, `SITE_URL` e, se usar e-mail, `RESEND_API_KEY` e `RESEND_FROM`.
7. **Project Settings → API**: copie a URL e a chave `anon`/publishable para `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.

Segurança: visitantes não têm nenhuma política RLS (não leem nem gravam direto). Só a Edge Function grava, usando a service role, que fica apenas no servidor. O painel lê e atualiza apenas se o usuário logado estiver em `public.admins`. As fotos ficam em bucket privado.

### 2. Resend (opcional)

1. Crie a conta em resend.com (grátis: 3.000 e-mails/mês, 100/dia).
2. **Domains**: adicione o domínio da empresa e crie os registros DNS indicados. Sem domínio verificado, o Resend só entrega para o e-mail da própria conta — serve para testar o aviso à empresa, mas não a confirmação ao cliente.
3. **API Keys**: crie a chave e salve como secret `RESEND_API_KEY` no Supabase. Nunca no `.env` do site.

### 3. Vercel + GitHub

1. Suba o repositório para o GitHub e importe em vercel.com/new (detecta Vite sozinho).
2. **Settings → Environment Variables**: copie as variáveis do `.env.example`.
3. Cada `git push` na `main` publica automaticamente.

### 4. Domínio

Vercel → **Settings → Domains** → adicione o domínio e crie no registrador os registros que a Vercel mostrar (A `76.76.21.21` para a raiz, CNAME `cname.vercel-dns.com` para `www`). Depois atualize `VITE_SITE_URL`, `ALLOWED_ORIGINS` e `SITE_URL` e faça um novo deploy.

### 5. Google Analytics 4

analytics.google.com → crie a propriedade e um fluxo "Web" → copie o ID `G-XXXXXXXXXX` para `VITE_GA_ID`. O site só carrega o Analytics depois que o visitante aceita o aviso de cookies. Eventos: `page_view`, `view_servicos`, `click_whatsapp`, `click_instagram`, `form_start`, `form_submit` — nenhum leva dados pessoais.

### 6. Google Search Console

1. search.google.com/search-console → **Adicionar propriedade → Domínio**.
2. Crie no DNS o registro TXT que o Google mostrar e clique em Verificar.
3. **Sitemaps** → envie `sitemap.xml` (gerado no build junto com o `robots.txt`).
