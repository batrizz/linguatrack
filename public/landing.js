// Public landing page (shown before login), bilingual PT / EN.
const T = {
  pt: {
    nav: { how: 'Como funciona', features: 'Recursos', levels: 'Níveis', method: 'Método', login: 'Entrar', start: 'Começar grátis' },
    hero: {
      eyebrow: 'Inglês para adultos · níveis A1 a C2',
      title: 'Aprenda inglês com um plano claro, não com sorte.',
      sub: 'Um teste de nivelamento mostra onde você está. A trilha leva você ao próximo nível com aulas completas, lição de casa, revisão constante e correção automática da sua escrita e fala.',
      cta: 'Fazer o teste de nível', ghost: 'Já tenho conta',
      stats: [['6', 'níveis oficiais CEFR'], ['7', 'habilidades por aula'], ['100%', 'em inglês']],
    },
    how: {
      title: 'Como funciona', sub: 'Do primeiro dia à fluência, em quatro passos.',
      steps: [
        ['Teste de nível', '30 questões de gramática, vocabulário, leitura e listening identificam seu nível no padrão europeu (CEFR).'],
        ['Sua trilha', 'Você começa exatamente no seu nível. Cada aula desbloqueia a próxima.'],
        ['Aula + lição de casa', 'Cada aula termina com uma tarefa. A próxima começa conferindo a tarefa e revisando o que veio antes.'],
        ['Revisão e exame', 'Flashcards inteligentes e quizzes repetíveis fixam o conteúdo. Um exame confirma que você subiu de nível.'],
      ],
    },
    features: {
      title: 'Tudo o que você precisa para evoluir', sub: 'Foco no ensino, não em distrações.',
      items: [
        ['🎧', 'Listening', 'Áudios em velocidade normal e lenta, com transcrição liberada só no final.'],
        ['🗣️', 'Speaking e pronúncia', 'Repita frases e veja, palavra por palavra, o que o reconhecimento de voz entendeu.'],
        ['✍️', 'Writing com correção', 'Seu texto volta com erros marcados, explicação, versão corrigida e espaço para reescrever.'],
        ['📖', 'Reading', 'Textos autênticos por nível, com perguntas de compreensão.'],
        ['🔁', 'Revisão espaçada', 'Cada palavra volta logo antes de você esquecer. Nada se perde entre as aulas.'],
        ['🏆', 'Desafios da semana', 'Um desafio de comunicação por semana para colocar tudo em prática.'],
        ['💬', 'Comunidade', 'Compartilhe conquistas e participe de discussões, sempre em inglês.'],
        ['📊', 'Acompanhamento', 'Painel com nível, metas semanais, sequência de dias e nota por habilidade.'],
      ],
    },
    levels: {
      title: 'Os níveis oficiais', sub: 'A plataforma segue o Quadro Europeu Comum de Referência para Línguas (CEFR).',
      items: [['A1', 'Iniciante'], ['A2', 'Básico'], ['B1', 'Intermediário'], ['B2', 'Intermediário superior'], ['C1', 'Avançado'], ['C2', 'Proficiente']],
    },
    method: {
      title: 'Um método que não deixa você esquecer',
      points: [
        ['Currículo em espiral', 'Toda aula começa revisando as três anteriores. O que você aprendeu continua sendo praticado.'],
        ['Lição de casa que conecta as aulas', 'Cada tarefa prepara a aula seguinte e também é corrigida automaticamente.'],
        ['Escrever, corrigir e reescrever', 'Você tenta corrigir seus próprios erros antes de ver a resposta. É assim que a escrita evolui de verdade.'],
      ],
      quote: '“Consistência vale mais que intensidade.” Por isso a plataforma mede sua sequência de dias e sua meta semanal.',
    },
    soon: 'A plataforma está em fase de testes. Em breve o acesso estará aberto!',
    cta: { title: 'Descubra seu nível hoje', sub: 'Leva cerca de 15 minutos. Sua trilha fica pronta logo depois.', btn: 'Criar conta e fazer o teste' },
    foot: 'Inglês agora. Italiano, espanhol e francês em breve.',
  },
  en: {
    nav: { how: 'How it works', features: 'Features', levels: 'Levels', method: 'Method', login: 'Log in', start: 'Start free' },
    hero: {
      eyebrow: 'English for adults · levels A1 to C2',
      title: 'Learn English with a clear plan, not by luck.',
      sub: 'A placement test shows where you are. Your track takes you to the next level with complete lessons, homework, constant review and automatic correction of your writing and speaking.',
      cta: 'Take the placement test', ghost: 'I already have an account',
      stats: [['6', 'official CEFR levels'], ['7', 'skills in every lesson'], ['100%', 'in English']],
    },
    how: {
      title: 'How it works', sub: 'From day one to fluency, in four steps.',
      steps: [
        ['Placement test', '30 questions on grammar, vocabulary, reading and listening identify your level on the European standard (CEFR).'],
        ['Your track', 'You start exactly at your level. Each lesson unlocks the next one.'],
        ['Lesson + homework', 'Every lesson ends with a task. The next one starts by checking it and reviewing what came before.'],
        ['Review and exam', 'Smart flashcards and repeatable quizzes make it stick. An exam confirms you moved up a level.'],
      ],
    },
    features: {
      title: 'Everything you need to improve', sub: 'Focused on learning, not distractions.',
      items: [
        ['🎧', 'Listening', 'Audio at normal and slow speed, with the transcript revealed only at the end.'],
        ['🗣️', 'Speaking & pronunciation', 'Repeat sentences and see, word by word, what speech recognition understood.'],
        ['✍️', 'Writing with correction', 'Your text comes back with marked errors, explanations, a corrected version and room to rewrite.'],
        ['📖', 'Reading', 'Authentic texts for each level, with comprehension questions.'],
        ['🔁', 'Spaced repetition', 'Every word comes back right before you forget it. Nothing gets lost between lessons.'],
        ['🏆', 'Weekly challenges', 'One communication challenge a week to put everything into practice.'],
        ['💬', 'Community', 'Share achievements and join discussions, always in English.'],
        ['📊', 'Progress tracking', 'A dashboard with your level, weekly goals, streak and score per skill.'],
      ],
    },
    levels: {
      title: 'The official levels', sub: 'The platform follows the Common European Framework of Reference for Languages (CEFR).',
      items: [['A1', 'Beginner'], ['A2', 'Elementary'], ['B1', 'Intermediate'], ['B2', 'Upper-intermediate'], ['C1', 'Advanced'], ['C2', 'Proficiency']],
    },
    method: {
      title: 'A method that won\'t let you forget',
      points: [
        ['Spiral curriculum', 'Every lesson starts by reviewing the previous three. What you learned keeps being practised.'],
        ['Homework that connects lessons', 'Each task prepares the next lesson and is also corrected automatically.'],
        ['Write, correct, rewrite', 'You try to fix your own mistakes before seeing the answer. That\'s how writing really improves.'],
      ],
      quote: '“Consistency matters more than intensity.” That\'s why the platform tracks your streak and your weekly goal.',
    },
    soon: 'The platform is in testing. Access opens soon!',
    cta: { title: 'Find out your level today', sub: 'It takes about 15 minutes. Your track is ready right after.', btn: 'Create account and take the test' },
    foot: 'English now. Italian, Spanish and French coming soon.',
  },
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function getLandingLang() {
  const saved = localStorage.getItem('lt_lp_lang');
  if (saved === 'pt' || saved === 'en') return saved;
  return (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

// opts.appUrl: where the app lives when the landing is hosted elsewhere.
// opts.staticMode: page published without the app server (e.g. GitHub Pages):
// sign-up / log-in buttons show an "early access" notice instead.
export function renderLanding(root, opts = {}) {
  const lang = getLandingLang();
  const t = T[lang];
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  root.innerHTML = `
  <div class="lp">
    <header class="lp-nav"><div class="lp-wrap lp-nav-in">
      <a class="lp-brand" href="#/welcome"><span class="logo">LT</span>LinguaTrack</a>
      <nav class="lp-links"><a href="#how">${t.nav.how}</a><a href="#features">${t.nav.features}</a><a href="#levels">${t.nav.levels}</a><a href="#method">${t.nav.method}</a></nav>
      <div class="lp-actions">
        <div class="lp-lang" role="group" aria-label="Language">
          <button data-lang="pt" class="${lang === 'pt' ? 'on' : ''}">PT</button><button data-lang="en" class="${lang === 'en' ? 'on' : ''}">EN</button>
        </div>
        <a href="#/login" class="lp-login">${t.nav.login}</a>
        <a href="#/register" class="btn">${t.nav.start}</a>
      </div>
    </div></header>

    <section class="lp-hero"><div class="lp-wrap lp-hero-in">
      <div>
        <div class="lp-eyebrow">${t.hero.eyebrow}</div>
        <h1>${t.hero.title}</h1>
        <p class="lp-sub">${t.hero.sub}</p>
        <div class="row"><a href="#/register" class="btn lp-big">${t.hero.cta} →</a><a href="#/login" class="btn ghost lp-big">${t.hero.ghost}</a></div>
        <div class="lp-stats">${t.hero.stats.map(([n, l]) => `<div><b>${n}</b><span>${esc(l)}</span></div>`).join('')}</div>
      </div>
      <div class="lp-mock" aria-hidden="true">
        <div class="lp-mock-card">
          <div class="spread"><span class="tag">Unit 3 · B1</span><span class="tag ok">87%</span></div>
          <div class="lp-mock-title">Present perfect vs past simple</div>
          ${['Warm-up & review', 'Vocabulary', 'Grammar', 'Reading', 'Listening', 'Speaking', 'Writing', 'Homework'].map((s, i) => `<div class="lp-mock-step ${i < 5 ? 'done' : i === 5 ? 'cur' : ''}"><span>${i < 5 ? '✓' : i + 1}</span>${s}</div>`).join('')}
        </div>
        <div class="lp-mock-fb"><div class="small muted">Writing feedback</div><div><del>I live here since 2020</del></div><div><ins>I've lived here since 2020</ins></div></div>
      </div>
    </div></section>

    <section id="how" class="lp-sec"><div class="lp-wrap">
      <h2>${t.how.title}</h2><p class="lp-secsub">${t.how.sub}</p>
      <div class="lp-steps">${t.how.steps.map(([a, b], i) => `<div class="lp-step"><div class="lp-num">${i + 1}</div><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</div>
    </div></section>

    <section id="features" class="lp-sec lp-alt"><div class="lp-wrap">
      <h2>${t.features.title}</h2><p class="lp-secsub">${t.features.sub}</p>
      <div class="lp-feats">${t.features.items.map(([i, a, b]) => `<div class="lp-feat"><div class="lp-icon">${i}</div><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</div>
    </div></section>

    <section id="levels" class="lp-sec"><div class="lp-wrap">
      <h2>${t.levels.title}</h2><p class="lp-secsub">${t.levels.sub}</p>
      <div class="lp-levels">${t.levels.items.map(([c, n], i) => `<div class="lp-level" style="--h:${40 + i * 14}px"><div class="lp-level-bar"></div><b>${c}</b><span>${esc(n)}</span></div>`).join('')}</div>
    </div></section>

    <section id="method" class="lp-sec lp-alt"><div class="lp-wrap lp-method">
      <div><h2>${t.method.title}</h2><blockquote>${esc(t.method.quote)}</blockquote></div>
      <div>${t.method.points.map(([a, b]) => `<div class="lp-point"><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</div>
    </div></section>

    <section class="lp-cta"><div class="lp-wrap center">
      <h2>${t.cta.title}</h2><p>${t.cta.sub}</p>
      <a href="#/register" class="btn lp-big lp-white">${t.cta.btn} →</a>
    </div></section>

    <footer class="lp-foot"><div class="lp-wrap spread"><span><b>LinguaTrack</b> · ${t.foot}</span><span>© ${new Date().getFullYear()}</span></div></footer>
  </div>`;

  root.querySelectorAll('[data-lang]').forEach((b) => (b.onclick = () => { localStorage.setItem('lt_lp_lang', b.dataset.lang); renderLanding(root, opts); }));
  if (opts.appUrl) {
    // landing hosted apart from the app (GitHub Pages): send sign-up/login to the app
    root.querySelectorAll('a[href="#/register"], a[href="#/login"]').forEach((a) => (a.href = opts.appUrl.replace(/\/$/, '') + '/' + a.getAttribute('href')));
  } else if (opts.staticMode) {
    root.querySelectorAll('a[href="#/register"], a[href="#/login"]').forEach((a) => (a.onclick = (e) => { e.preventDefault(); alert(t.soon); }));
  }
  // In-page anchors without touching the hash router
  root.querySelectorAll('.lp-links a').forEach((a) => (a.onclick = (e) => { e.preventDefault(); root.querySelector(a.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' }); }));
}
