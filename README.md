# LinguaTrack — plataforma de estudos de idiomas (MVP)

Plataforma web para adultos aprenderem idiomas com uma trilha estruturada pelo **CEFR** (A1 → C2), começando por **inglês**. Interface e atividades em inglês; explicações de vocabulário com tradução em português nos níveis iniciais.

## Como rodar

Requisitos: **Node.js 22.13+**. Localmente usa o SQLite embutido no Node (arquivo em `data/`); em produção, Postgres (Supabase) via `DATABASE_URL`.

```powershell
npm install
```
```powershell
npm start
```

Abra http://localhost:3000. **A primeira conta criada vira administradora** (ou, se `ADMIN_EMAIL` estiver definido, a conta com esse e-mail); as demais são alunos e o admin pode promover outros no painel.

### Ativar a correção automática por IA (recomendado)

Sem credenciais, a plataforma usa um **verificador básico por regras** (erros comuns de brasileiros: "I have 30 years", "people is", "I live here since…", etc.). Para correção completa nível professor, inicie o servidor com credenciais da Anthropic:

```powershell
ant auth login   # ou: $env:ANTHROPIC_API_KEY = "sua-chave"
```

Variáveis: `DATABASE_URL` (Postgres; sem ela usa SQLite), `ADMIN_EMAIL` (e-mails de admin, separados por vírgula), `PORT` (padrão 3000), `LT_DB` (arquivo SQLite), `LT_MODEL` (modelo de IA, padrão `claude-opus-5-5`).

## Publicação

- **Landing page (GitHub Pages):** pasta `docs/`. Depois de editar `public/landing.js` ou `public/styles.css`, rode `npm run build:pages` e faça push.
- **App completo (Render + Supabase):** o `render.yaml` cria o serviço. No Supabase, copie em *Connect → Session pooler* a connection string e cole em `DATABASE_URL` no Render (nunca no código). As tabelas são criadas automaticamente na primeira execução.

## O que já está pronto

| Área | Funcionalidade |
|---|---|
| **Acesso** | Cadastro/login, perfis aluno e administrador, sessões seguras (senha com scrypt, cookie HttpOnly). |
| **Teste de nivelamento** | 30 questões (5 por nível A1–C2): gramática, vocabulário, leitura e **listening** (áudio por síntese de voz). Autoavaliação + objetivo. O nível estimado é o mais alto com ≥60% (e todos os anteriores); se o nível foi dominado (≥80%), a trilha já começa no seguinte. Alternativas embaralhadas por aluno. |
| **Trilha** | Lições por nível CEFR, desbloqueio sequencial; lições abaixo do nível do aluno ficam como "placed out" (acessíveis). |
| **Lição (8 etapas)** | 1) Objetivos + **checagem da lição de casa** + **revisão em espiral** das 3 lições anteriores · 2) Vocabulário com áudio · 3) Gramática + exercícios · 4) Reading · 5) Listening (normal/lento, transcrição só no final) · 6) **Pronúncia e Speaking** (repetição com reconhecimento de voz e nota palavra a palavra; fala livre transcrita e corrigida) · 7) **Writing** com correção · 8) Resumo + **lição de casa** para a próxima aula. |
| **Revisão** | Flashcards com **repetição espaçada (SM-2)** gerados automaticamente do vocabulário; **quizzes repetíveis** (por lição ou misto de todas as concluídas). |
| **Writing Lab** | Prompts por nível ou tema livre → nota, nível estimado, erros marcados no texto, versão corrigida, **"conserte você mesmo"** (o aluno digita a correção antes de ver), sugestões para subir de nível, **reescrita com histórico de versões** e comparação de nota. |
| **Speaking** | Fala livre por tópico (transcrição → correção) e **shadowing** com comparação. |
| **Desafios da semana** | Desafios de escrita/fala criados pelo admin, com correção e envio. |
| **Exame de nível** | Ao concluir as lições do nível, exame (≥70% sobe de nível). |
| **Comunidade** | Posts em inglês (conquistas, discussões, dúvidas, recursos), comentários, curtidas; compartilhar conquista ao concluir lição; admin fixa/remove. |
| **Dashboard** | Nível e progresso, próxima lição, meta semanal, sequência de dias (streak), XP, revisões pendentes, lição de casa, desafios, gráfico por habilidade, textos recentes. |
| **Recursos** | Links curados de instituições reconhecidas (British Council, BBC Learning English, VOA, Cambridge, YouGlish, TED), filtrados pelo nível. |
| **Admin** | Visão geral, usuários (papel, nível, ativar/desativar, refazer teste), **editor de lições** (JSON; cria novas ou sobrescreve as originais), desafios semanais, todas as submissões. |
| **Multi-idioma** | Estrutura pronta: cada idioma é um arquivo em `content/` registrado em `content/index.js`. Italiano, espanhol e francês aparecem como "em breve" no seletor; ao trocar o idioma, a trilha/nível/progresso mudam. |

## Base pedagógica (decisões)

- **CEFR (Conselho da Europa)** como espinha dorsal: descritores "can-do" de cada nível aparecem na trilha e no dashboard.
- **Quatro habilidades + vocabulário, gramática e pronúncia** em toda lição — a pronúncia foi o "extra" escolhido, por ser a maior barreira de compreensão oral de adultos brasileiros.
- **Currículo em espiral + recuperação ativa**: cada lição abre revisando as anteriores; vocabulário volta por repetição espaçada.
- **Lição de casa** conectando aulas: gerada ao fim de cada lição e checada no início da próxima.
- **Escrita com foco em reescrita**: feedback corretivo + o aluno tenta consertar sozinho + reescreve (mais eficaz que só ler a correção).
- **Enquadre de erros típicos de falantes de português** nas explicações (ex.: "I have 30 years", "since/for", "make a question").
- Materiais externos são **linkados** (não copiados), respeitando direitos autorais.

## Limitações honestas deste MVP

- **Conteúdo**: 12 lições-semente (2 por nível). Uma trilha real precisa de ~20–40 lições por nível; o editor de lições no admin permite crescer isso.
- **Áudio**: usa a voz sintetizada do navegador. Reconhecimento de voz funciona no **Chrome/Edge** (outros navegadores podem digitar).
- **Pronúncia**: a nota compara palavras reconhecidas, não analisa fonemas.
- O teste de nivelamento é curto (30 itens); serve para posicionar, não certificar.

## Próximos passos sugeridos

1. Ampliar conteúdo (lições por nível; vídeos próprios ou licenciados).
2. Teste de nivelamento adaptativo + parte de writing/speaking avaliada por IA.
3. Conversação por voz com IA (role-plays: entrevista, reunião, viagem).
4. Notificações/e-mail de lembrete (streak, revisão do dia, lição de casa).
5. Conteúdo de italiano (`content/it.js`).
6. Deploy (servidor + HTTPS + backup do banco).

## Estrutura

```
server.js          API + servidor HTTP
db.js              camada de banco: SQLite (local) ou Postgres/Supabase (produção)
ai.js              correção automática (Claude) + verificador básico
content/en.js      conteúdo de inglês: níveis, teste, lições, prompts, recursos
content/index.js   registro de idiomas
public/            front-end (HTML/CSS/JS puro, SPA)
data/              banco de dados (criado automaticamente)
```
