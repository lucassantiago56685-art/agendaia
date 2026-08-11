# Agenda de Estudos

MVP de agenda semanal de estudos com geração de cronograma por IA (Groq).

## Estrutura

- `backend/` — API REST (Node + Express + TypeScript + Prisma + PostgreSQL + JWT)
- `frontend/` — Web app (React + Vite + TypeScript + Tailwind)
- `netlify.toml` — configuração de deploy do frontend no Netlify
- `vercel.json` — configuração de deploy multi-serviço (frontend + backend) na Vercel

## Rodando localmente

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# edite o .env: defina DATABASE_URL para um Postgres (ex: instância local, Neon ou Supabase)
# e adicione sua GROQ_API_KEY para habilitar a geração por IA
npx prisma migrate dev --name init
npm run dev
```

A API sobe em `http://localhost:4000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

O app sobe em `http://localhost:5173` (as chamadas `/api/*` já são redirecionadas para o backend via proxy do Vite em desenvolvimento).

## O que já funciona

- Cadastro/login (conta com senha, JWT), com campo opcional de profissão.
- Landing page pública explicando o app antes do login/cadastro.
- Dashboard inicial com saudação dinâmica (bom dia/tarde/noite), progresso da semana e lista do dia.
- Agenda semanal em grade (dia inteiro, 00:00–23:00), com rolagem, linha de "agora" e navegação entre semanas.
- Clique em um horário vazio da grade para adicionar rapidamente (inline).
- Clique em um item existente para editar horário, disciplina, observação, cor ou excluir.
- Foto de perfil (upload de imagem).
- Onboarding de rotina (disponibilidade + disciplinas + prioridade + meta de horas + provas) que gera um cronograma com IA (Groq), mostra a explicação do raciocínio, e permite aceitar (salvando na agenda) ou ajustar e gerar de novo.
- Estatísticas simples de horas estudadas por disciplina na semana.
- Tema claro/escuro.
- Tela de configurações com placeholder para a integração com Google Agenda (ainda não implementada).

## Fora do escopo desta primeira versão

- Sincronização com Google Agenda (OAuth + Calendar API).
- Aplicativo nativo (React Native) — a API já está pronta para ser reaproveitada por ele.
- Notificações/lembretes, aprendizado contínuo de padrões.

## Variáveis de ambiente do backend

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | String de conexão do PostgreSQL (ex: `postgresql://user:senha@host:5432/db?sslmode=require`) |
| `JWT_SECRET` | Segredo para assinar tokens — troque em produção |
| `GROQ_API_KEY` | Chave da API da Groq, necessária para a geração de cronograma por IA |
| `GROQ_MODEL` | Modelo usado (padrão: `llama-3.3-70b-versatile`) |
| `CORS_ORIGIN` | Origens permitidas para CORS, separadas por vírgula (ex: `http://localhost:5173,https://seu-site.netlify.app`) |
| `PORT` | Porta do servidor (a maioria dos hosts, como o Render, define isso automaticamente) |
| `BLOB_READ_WRITE_TOKEN` | Token do Vercel Blob, usado para armazenar avatares. **Obrigatório na Vercel** (filesystem é somente leitura/efêmero lá). Sem essa variável, o upload cai para disco local — funciona em dev/Render, mas não na Vercel. |

## Variáveis de ambiente do frontend

| Variável | Descrição |
|---|---|
| `VITE_API_URL` | URL base do backend em produção (ex: `https://seu-backend.onrender.com`). Deixe vazio em desenvolvimento local — o proxy do Vite cuida disso. |

## Deploy

Este é um app de duas partes — **o Netlify só hospeda o frontend** (arquivos estáticos). O backend (API + banco + upload de fotos) precisa rodar em um serviço que execute Node.js continuamente, como Render ou Railway.

### Backend (ex: Render)

1. Suba o código para um repositório Git (GitHub/GitLab).
2. No Render: **New → Web Service**, conecte o repositório.
3. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npx prisma generate && npx prisma migrate deploy && npm run build`
   - **Start Command**: `npm start`
4. Adicione as variáveis de ambiente da tabela acima (gere um `JWT_SECRET` novo e forte).
5. Depois do deploy, copie a URL pública (ex: `https://seu-backend.onrender.com`).

> ⚠️ No plano gratuito do Render, o disco é efêmero — as fotos de perfil enviadas (`backend/uploads`) podem ser apagadas a cada novo deploy/reinício. O banco de dados em si já é PostgreSQL gerenciado (fora do disco do serviço), então os dados do banco persistem normalmente.

### Deploy único (Vercel)

O `vercel.json` na raiz configura frontend e backend como serviços de um único projeto Vercel (rewrites de `/api/*` para o backend e do restante para o frontend).

1. No painel da Vercel, importe o repositório.
2. Adicione as variáveis de ambiente do backend (`DATABASE_URL`, `JWT_SECRET`, `GROQ_API_KEY`, `GROQ_MODEL`, `CORS_ORIGIN`, `BLOB_READ_WRITE_TOKEN`) no projeto.
3. `DATABASE_URL` precisa apontar para um Postgres gerenciado (Neon, Supabase, Vercel Postgres, etc.) — o sistema de arquivos da Vercel é efêmero, então SQLite não funciona em produção lá.
4. Crie um **Blob store** no painel da Vercel (**Storage → Create Database → Blob**), conecte ao projeto e copie o `BLOB_READ_WRITE_TOKEN` gerado — é usado para armazenar as fotos de perfil, já que o disco local também não persiste na Vercel.
5. O build do backend já roda `prisma generate` e `prisma migrate deploy` automaticamente.

### Frontend (Netlify)

O `netlify.toml` na raiz já configura tudo (`base = frontend`, build e publish). Você só precisa:

1. No painel do Netlify, em **Site settings → Environment variables**, adicione `VITE_API_URL` apontando para a URL do backend (sem barra no final).
2. Rode o deploy:

```bash
netlify deploy --prod
```

3. Depois de saber a URL final do site no Netlify, volte no backend e atualize `CORS_ORIGIN` para incluir esse domínio (ex: `http://localhost:5173,https://seu-site.netlify.app`), e reinicie o backend.
