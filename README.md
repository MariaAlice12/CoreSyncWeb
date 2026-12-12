# CoreSync — Plataforma de Gerenciamento Esportivo

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white)

Sistema web para gerenciamento de treinos, eventos esportivos e chaveamentos de torneio. Conecta alunos, professores e administradores em um único ambiente, com integração à plataforma Strava para sincronização de atividades físicas.

> Projeto desenvolvido como Trabalho de Conclusão de Curso (TCC).

---

## Sumário

- [Sobre o Projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Tech Stack](#tech-stack)
- [Estrutura de Pastas](#estrutura-de-pastas)
- [Instalação e Execução](#instalação-e-execução)
- [Testes](#testes)
- [Variáveis de Ambiente](#variáveis-de-ambiente)
- [Publicação (Vercel + API no PC)](#publicação-vercel--api-no-pc)
- [Rotas da Aplicação](#rotas-da-aplicação)
- [Screenshots](#screenshots)
- [Backend](#backend)
- [Autora](#autora)

---

## Sobre o Projeto

O **CoreSync** é uma plataforma web voltada para academias e associações esportivas. O sistema permite que professores gerenciem turmas de treino e eventos competitivos, enquanto alunos acompanham suas atividades e se inscrevem nas modalidades disponíveis. Administradores têm visão completa da plataforma e gerenciam chaveamentos de torneio.

---

## Funcionalidades

### Atleta (aluno)
- Cadastro na plataforma (o cadastro público é só de atletas) e login
- Ver treinos disponíveis, se matricular, cancelar e rematricular
- Autoavaliação de nível (iniciante, intermediário, avançado) ao se matricular, editável em "Meus treinos"
- Confirmar presença nas sessões de treino
- Ver eventos, se inscrever e ver fotos e chaveamentos
- **Meu Desempenho**: presenças por semana, atividades do Strava, avaliações do professor por sessão e compartilhamento do resultado em card
- Conectar a conta do Strava e sincronizar atividades
- Agenda (calendário) com treinos e eventos
- Notificações em tempo real (ex.: professor registrou desempenho)
- Editar perfil

### Professor
- Criar, editar e desativar treinos (modalidade, horário, local, vagas, dias da semana)
- Criar e editar eventos esportivos, com fotos
- Ver matrículas, alunos e presenças por sessão
- **Registrar desempenho** de cada aluno presente: nota de 1 a 5, métricas livres e observações, ao lado da atividade do Strava do dia
- Painel de desempenho das turmas: ocupação, evasão, treinos abaixo do mínimo e média das avaliações
- Resumo de níveis da turma (autoavaliação dos alunos)
- Agenda e notificações

### Admin
- Painel administrativo com visão geral da plataforma
- Cadastrar professores (o cadastro público não cria professores), editar e remover usuários
- Gerenciar todos os treinos e eventos, com filtro por professor
- Insights: segmentação de alunos por nível, curso, turno e campus
- Criar e gerenciar chaveamentos de torneio (eliminação simples, dupla e todos contra todos) e associá-los a eventos

### Acesso e sessão
- Cada painel e as telas de criar/editar só abrem para o perfil certo; quem não tem o perfil volta para o próprio painel
- Sessão expirada (token vencido ou recusado pela API) leva de volta ao login com aviso
- **Esqueci minha senha**: link por e-mail (válido por 1 hora) para criar uma nova senha; ao redefinir, os logins anteriores da conta deixam de valer
- Página 404 para endereços inexistentes

---

## Tech Stack

| Camada | Tecnologia |
|--------|-----------|
| Framework UI | React 19 |
| Linguagem | TypeScript 5 |
| Build tool | Vite 7 |
| Roteamento | React Router 7 |
| HTTP | Fetch API nativa + JWT Bearer |
| Tempo real | Socket.IO (cliente) |
| Gráficos | Recharts |
| Calendário | FullCalendar |
| Estilização | CSS puro com custom properties |
| Testes | Vitest + Testing Library (jsdom) |
| CI | GitHub Actions (lint, testes e build) |
| Integração externa | Strava API |

---

## Estrutura de Pastas

```
src/
├── components/            # Componentes reutilizáveis
│   ├── AthletePerformanceView/  # Indicadores, gráficos e sessões do atleta
│   ├── BracketVisual/     # Visualização do chaveamento
│   ├── NewProfessorDialog/  # Cadastro de professor pelo admin
│   ├── PerformanceForm/   # Registro de desempenho pelo professor
│   ├── ProtectedRoute/    # Guarda de rotas (login e perfil)
│   ├── SelfLevelDialog/   # Autoavaliação de nível
│   ├── ShareResult/       # Card de resultado para compartilhar
│   ├── TrainingAttendance/  # Presenças e desempenho por sessão
│   └── ...                # Button, Input, Select, NotificationBell, etc.
├── contexts/              # Autenticação e notificações (Socket.IO)
├── hooks/
│   └── useForm.ts         # Hook genérico para formulários
├── pages/                 # Telas (Home, dashboards, treinos, eventos, Agenda, Perfil, NotFound)
├── services/              # Comunicação com a API (api.ts é o cliente HTTP base)
├── styles/                # Variáveis CSS e estilos globais de componentes
├── test/                  # Setup e utilitários dos testes
├── types/
│   └── index.ts           # Interfaces TypeScript do domínio
└── utils/                 # Sessão/JWT, perfis, datas, gráficos e desempenho
```

Os testes ficam ao lado do código, em arquivos `*.test.ts(x)`.

---

## Instalação e Execução

### Pré-requisitos

- Node.js >= 20.19 (exigido pelo Vite 7)
- npm >= 10
- A API do [CoreSync](https://github.com/MariaAlice12/CoreSync) rodando (localmente na porta 8080, ou via Docker)

### Passos

```bash
# 1. Clone o repositório
git clone https://github.com/MariaAlice12/CoreSyncWeb.git
cd CoreSyncWeb

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env conforme a seção abaixo

# 4. Inicie o servidor de desenvolvimento
npm run dev
```

### Scripts disponíveis

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Inicia o servidor de desenvolvimento com HMR |
| `npm run build` | Compila TypeScript e gera o bundle de produção em `dist/` |
| `npm run preview` | Serve o bundle de produção localmente |
| `npm run lint` | Executa o ESLint |
| `npm test` | Roda os testes uma vez (Vitest) |
| `npm run test:watch` | Roda os testes em modo observação |

---

## Testes

Testes com **Vitest** e **Testing Library**, em ambiente jsdom. Rodam a cada push e pull request no GitHub Actions (`.github/workflows/ci.yml`), junto com lint e build.

| Área | O que é testado |
|------|-----------------|
| Rotas | Acesso por perfil, redirecionamentos, sessão expirada, página 404 |
| Login e cadastro | Cadastro só de atleta, login por perfil, erro de credenciais |
| Senha | Esqueci minha senha, validação da nova senha, link inválido ou expirado |
| Cliente HTTP | Token no cabeçalho, mensagens de erro da API, 401 encerrando a sessão |
| Admin | Formulário de novo professor |
| Utilitários | JWT/sessão, perfis, datas da agenda, ritmo e tempo, filtros de professor, métricas de desempenho |

A API é simulada nos testes (mocks), então eles não precisam do backend rodando.

---

## Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```env
VITE_API_URL=http://localhost:8080
```

| Variável | Descrição |
|----------|-----------|
| `VITE_API_URL` | URL base da API REST. Pode ser absoluta (dev) ou um caminho relativo como `/backend` (API atrás de proxy na mesma origem; o Socket.IO usa `/backend/socket.io`) |

### Docker

O `Dockerfile` gera o build com `VITE_API_URL=/backend` e serve o resultado com nginx (`nginx.conf`). O nginx faz o fallback das rotas do React Router e repassa `/backend/*`, inclusive o WebSocket, para a API. Para subir o sistema completo, veja a seção **"Publicar a partir do meu PC"** no README do [CoreSync](https://github.com/MariaAlice12/CoreSync).

---

## Publicação (Vercel + API no PC)

Em produção o front fica no **Vercel** e a API roda no PC, com `docker compose` (banco, API, nginx e túnel):

```
Navegador → Vercel (/backend/*) → túnel Cloudflare → nginx (container web) → API → MySQL
```

- O Vercel publica a branch `main` a cada push, com `VITE_API_URL=/backend` nas variáveis do projeto.
- O `vercel.json` repassa `/backend/*` para a URL do túnel. O túnel é um *quick tunnel* do Cloudflare: o `cloudflared` abre uma conexão de saída até a Cloudflare, então não é preciso abrir portas nem ter IP público. Em compensação, a URL muda a cada reinício do túnel.
- Depois de subir a API, rode:

```bash
./scripts/deploy-vercel.sh
```

O script lê a URL atual nos logs do container `tunnel`, confere se ela responde em `/backend/`, grava no `vercel.json` e faz commit e push na `main`. O Vercel publica em cerca de 1 minuto. Se nenhum túnel responder, ele não publica nada.

> O site só funciona com o PC ligado e o `docker compose` no ar. Pelo Vercel, as notificações em tempo real usam long-polling, porque os rewrites do Vercel não repassam WebSocket.

---

## Rotas da Aplicação

| Rota | Página | Acesso |
|------|--------|--------|
| `/` | Home (login / cadastro de atleta) | Público (logado vai para o painel) |
| `/esqueci-senha` | Pedir o link de redefinição de senha | Público |
| `/redefinir-senha?token=…` | Criar nova senha (link do e-mail) | Público |
| `/dashboard` | Redireciona conforme o perfil do usuário | Autenticado |
| `/dashboard/atleta` | Painel do Atleta | Aluno |
| `/dashboard/professor` | Painel do Professor | Professor |
| `/dashboard/admin` | Painel Administrativo | Admin |
| `/criar-treino` | Criar Treino | Professor, Admin |
| `/editar-treino/:id` | Editar Treino | Professor, Admin |
| `/criar-evento` | Criar Evento | Professor, Admin |
| `/editar-evento/:id` | Editar Evento | Professor, Admin |
| `/evento/:id` | Detalhes do Evento | Autenticado |
| `/agenda` | Agenda (calendário) | Autenticado |
| `/perfil` | Perfil do Usuário | Autenticado |
| qualquer outra | Página não encontrada (404) | Público |

As rotas protegem as telas; quem garante o acesso aos dados é a API, que valida o perfil em cada endpoint.

---

## Screenshots

> Prints das principais telas da aplicação.

<!-- Dashboard do Aluno -->
## Dashboard do Atleta
![Print](dash_atleta.png)
<!-- Dashboard do Professor -->
## Dashboard do Professor
![Print](dash_professor.png)
<!-- Dashboard do Admin -->
## Dashboard do Administrador
![Print](dash_admin.png)
<!-- Tela de Criação de Treino -->
## Tela de Criação de Treino
![Print](form_criar-treino.png)

---

## Backend

O CoreSync possui uma API REST separada que gerencia toda a lógica de negócio e persistência de dados. Segue o link do repositório: https://github.com/MariaAlice12/CoreSync .

---

## Autora

Desenvolvido por **Maria Alice** como Trabalho de Conclusão de Curso.

<!-- Instituição: UNESP "Júlio de Mesquita Filho" -->
<!-- Orientador(a): Higor Amario de Souza-->
<!-- Ano: 2026 -->
