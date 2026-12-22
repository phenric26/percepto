export type Locale = 'pt' | 'en';

export interface UiStrings {
  brandSubtitle: string;
  progress: string;
  verifiedMissions: string;
  searchPlaceholder: string;
  curriculumIndex: string;
  spacedReview: string;
  technicalInterviews: string;
  moduleWord: string;
  comingSoon: string;
  resetProgress: string;
  homeEyebrow: string;
  homeHeadline: string;
  homeLead: string;
  homeScopeMeta: (modules: number, lessons: number, flashcards: number) => string;
  homeFilterPlaceholder: string;
  homeFilterClear: string;
  homeNoMatches: string;
  continueEyebrow: string;
  continueResumeCta: string;
  continueNextCta: string;
  startEyebrow: string;
  startTitle: string;
  startDesc: string;
  startBeginnerCta: string;
  startSkipLabel: string;
  tabModules: string;
  tabLabs: string;
  labsIntro: string;
  openLabCta: string;
  lessonsCompleted: string;
  exportJson: string;
  importJson: string;
  exportedOk: string;
  importedOk: string;
  importInvalid: string;
  importReadError: string;
  lessonsCount: (n: number) => string;
  inDevelopment: string;
  completedBadge: string;
  // Home practice strip
  stripPracticeEyebrow: string;
  stripPracticeTitle: string;
  stripPracticeDesc: string;
  stripReviewEyebrow: string;
  stripReviewDue: (n: number) => string;
  stripReviewTitle: string;
  stripReviewDesc: string;
  stripReviewCta: string;
  stripInterviewEyebrow: string;
  stripInterviewTitle: string;
  stripInterviewDesc: string;
  stripInterviewCta: string;
  // Study views
  reviewHeaderEyebrow: string;
  reviewHeaderTitle: string;
  reviewHeaderDesc: (n: number) => string;
  reviewDueToday: string;
  reviewSessionCount: string;
  reviewMastered: string;
  reviewPromptHint: string;
  reviewRevealBtn: string;
  reviewOpenLesson: string;
  reviewHowWell: string;
  reviewAgain: string;
  reviewHard: string;
  reviewGood: string;
  reviewAllDoneTitle: string;
  reviewAllDoneDesc: string;
  reviewAllDoneNote: string;
  interviewHeaderEyebrow: (n: number) => string;
  interviewHeaderTitle: string;
  interviewHeaderDesc: string;
  interviewLevelLabel: string;
  interviewAll: string;
  interviewJunior: string;
  interviewMid: string;
  interviewSenior: string;
  interviewCount: (n: number) => string;
  interviewExpected: string;
  interviewPitfall: string;
  interviewReviewIn: string;
  // LessonPlayer chrome
  lessonEnNotice: string;
  backToRoadmap: string;
  copyLink: string;
  linkCopied: string;
  presentMode: string;
  exitPresentMode: string;
  prevStep: string;
  nextStep: string;
  prevLesson: string;
  nextLesson: string;
  finishTrack: string;
  quickPathsLabel: string;
  quickPathZero: string;
  quickPathLLMs: string;
  quickPathInterview: string;
  palettePlaceholder: string;
  paletteNavHint: string;
  paletteNoResults: (q: string) => string;
}

export const UI_STRINGS: Record<Locale, UiStrings> = {
  pt: {
    brandSubtitle: 'Caderno interativo de Deep Learning',
    progress: 'Progresso',
    verifiedMissions: 'Missões verificadas',
    searchPlaceholder: 'Buscar lição ou termo',
    curriculumIndex: 'Índice da trilha',
    spacedReview: 'Revisão espaçada',
    technicalInterviews: 'Entrevistas técnicas',
    moduleWord: 'Módulo',
    comingSoon: 'Em breve',
    resetProgress: 'Resetar progresso',
    homeEyebrow: 'Publicação científica interativa',
    homeHeadline: 'Entenda Deep Learning vendo a matemática acontecer.',
    homeLead:
      'Uma trilha progressiva sem fórmulas estáticas. Cada lição parte de um limite real, mostra a anatomia visual do conceito direto no papel e permite manipular pesos, ativações e gradientes no navegador.',
    homeScopeMeta: (m, l, f) =>
      `${m} módulos · ${l} lições interativas · ${f} flashcards · 100% no navegador`,
    homeFilterPlaceholder: 'Filtrar lições ou temas (ex.: Attention, LoRA, RAG)...',
    homeFilterClear: 'Limpar',
    homeNoMatches: 'Nenhuma lição encontrada para este filtro.',
    continueEyebrow: 'Continuar estudando',
    continueResumeCta: 'Retomar lição',
    continueNextCta: 'Ir para a próxima lição',
    startEyebrow: 'Por onde começar',
    startTitle: 'Siga do Perceptron ao Mini-GPT — ou pule direto para onde quiser',
    startDesc:
      'Se está começando do zero, inicie pela Lição 1.1. Se já domina os fundamentos, salte direto para Transformers ou para o laboratório final.',
    startBeginnerCta: 'Começar na 1.1',
    startSkipLabel: 'Ou pular para:',
    tabModules: 'Trilha por Módulos',
    tabLabs: 'Laboratórios Diretos',
    labsIntro:
      'Acesso direto aos simuladores e laboratórios práticos — sem precisar abrir módulo por módulo.',
    openLabCta: 'Abrir laboratório',
    lessonsCompleted: 'lições concluídas',
    exportJson: 'Exportar JSON',
    importJson: 'Importar JSON',
    exportedOk: 'Progresso exportado em JSON.',
    importedOk: 'Progresso importado e mesclado.',
    importInvalid: 'Arquivo inválido. Selecione um JSON exportado por esta plataforma.',
    importReadError: 'Não foi possível ler o arquivo selecionado.',
    lessonsCount: (n) => `${n} lições`,
    inDevelopment: 'Em desenvolvimento',
    completedBadge: 'Concluída',
    stripPracticeEyebrow: 'Prática ao vivo',
    stripPracticeTitle: '4 Desafios de Diagnóstico',
    stripPracticeDesc:
      'Cenários já quebrados para estabilizar nos controles: LR divergindo, overfitting, geração caótica (T + Top-p) e chunking/cosseno no RAG.',
    stripReviewEyebrow: 'Curva de Ebbinghaus',
    stripReviewDue: (n) => `· ${n} vencidos`,
    stripReviewTitle: 'Revisão Espaçada',
    stripReviewDesc:
      '43 flashcards conceituais com intervalos de 1 a 30 dias salvos localmente no navegador.',
    stripReviewCta: 'Abrir revisão',
    stripInterviewEyebrow: 'Júnior · Pleno · Sênior',
    stripInterviewTitle: '15 Entrevistas Técnicas',
    stripInterviewDesc:
      'Perguntas reais de ML e Deep Learning com roteiro de resposta, armadilhas comuns e link direto para a lição.',
    stripInterviewCta: 'Praticar entrevistas',
    reviewHeaderEyebrow: 'Revisão espaçada · Curva de Ebbinghaus (1d → 3d → 7d → 14d → 30d)',
    reviewHeaderTitle: 'Flashcards conceituais',
    reviewHeaderDesc: (n) =>
      `Revise os ${n} conceitos centrais da trilha em ciclos curtos. Tudo fica salvo localmente no seu navegador (e entra no Exportar/Importar JSON).`,
    reviewDueToday: 'Vencidos hoje: ',
    reviewSessionCount: 'Revisados nesta sessão: ',
    reviewMastered: 'Consolidados (≥ 7d): ',
    reviewPromptHint: 'Tente explicar em voz alta antes de revelar a resposta.',
    reviewRevealBtn: 'Revelar resposta (Espaço)',
    reviewOpenLesson: 'Abrir lição correspondente',
    reviewHowWell: 'Como foi sua lembrança?',
    reviewAgain: 'Esqueci',
    reviewHard: 'Difícil',
    reviewGood: 'Lembrei',
    reviewAllDoneTitle: 'Fila de revisão em dia',
    reviewAllDoneDesc:
      'Você revisou todos os flashcards vencidos hoje. Volte amanhã para reforçar os próximos conceitos no ponto ideal da curva de esquecimento.',
    reviewAllDoneNote: 'Próximos cards aparecem automaticamente quando o prazo vencer.',
    interviewHeaderEyebrow: (n) =>
      `Preparação técnica · ${n} perguntas reais de ML & Deep Learning`,
    interviewHeaderTitle: 'Entrevistas técnicas',
    interviewHeaderDesc:
      'Tente formular sua resposta em voz alta antes de abrir o roteiro. Cada pergunta inclui os pontos que entrevistadores esperam ouvir, a armadilha mais comum e o link direto para a lição correspondente.',
    interviewLevelLabel: 'Nível:',
    interviewAll: 'Todos',
    interviewJunior: 'Júnior',
    interviewMid: 'Pleno',
    interviewSenior: 'Sênior',
    interviewCount: (n) => `${n} perguntas`,
    interviewExpected: 'O que o entrevistador espera ouvir',
    interviewPitfall: 'Armadilha comum: ',
    interviewReviewIn: 'Revisar em',
    lessonEnNotice: '',
    backToRoadmap: 'Índice da trilha',
    copyLink: 'Copiar link',
    linkCopied: 'Link copiado',
    presentMode: 'Modo aula',
    exitPresentMode: 'Sair do modo aula',
    prevStep: 'Passo anterior',
    nextStep: 'Próximo passo',
    prevLesson: 'Lição anterior',
    nextLesson: 'Próxima lição',
    finishTrack: 'Concluir trilha',
    quickPathsLabel: 'Rotas rápidas:',
    quickPathZero: 'Do zero (1.1)',
    quickPathLLMs: 'Foco em LLMs (4.1)',
    quickPathInterview: 'Entrevistas técnicas',
    palettePlaceholder: 'Buscar lição, laboratório, sigla ou ação (ex.: AdamW, LoRA, RAG)...',
    paletteNavHint: 'Use ↑ ↓ para navegar e Enter para abrir',
    paletteNoResults: (q) => `Nenhum resultado para "${q}". Tente outro termo ou sigla.`,
  },
  en: {
    brandSubtitle: 'Interactive Deep Learning Notebook',
    progress: 'Progress',
    verifiedMissions: 'Verified missions',
    searchPlaceholder: 'Search lesson or term',
    curriculumIndex: 'Curriculum index',
    spacedReview: 'Spaced review',
    technicalInterviews: 'Technical interviews',
    moduleWord: 'Module',
    comingSoon: 'Coming soon',
    resetProgress: 'Reset progress',
    homeEyebrow: 'Interactive scientific publication',
    homeHeadline: 'Understand Deep Learning by watching the math happen.',
    homeLead:
      'A progressive track with zero static walls of formulas. Every lesson starts from a concrete failure mode, shows its visual anatomy directly on paper, and lets you manipulate weights, activations, and gradients live in the browser.',
    homeScopeMeta: (m, l, f) =>
      `${m} modules · ${l} interactive lessons · ${f} flashcards · 100% in the browser`,
    homeFilterPlaceholder: 'Filter lessons or topics (e.g. Attention, LoRA, RAG)...',
    homeFilterClear: 'Clear',
    homeNoMatches: 'No lessons match this filter.',
    continueEyebrow: 'Continue studying',
    continueResumeCta: 'Resume lesson',
    continueNextCta: 'Continue to next lesson',
    startEyebrow: 'Where to start',
    startTitle: 'Go from Perceptron to Mini-GPT — or jump straight ahead',
    startDesc:
      'Starting from scratch? Begin at Lesson 1.1. Already know the basics? Jump straight into Self-Attention or the Mini-GPT capstone.',
    startBeginnerCta: 'Start at 1.1',
    startSkipLabel: 'Or jump to:',
    tabModules: 'Modules Track',
    tabLabs: 'Direct Labs',
    labsIntro:
      'Direct shortcuts to the interactive simulators and hands-on labs — no need to browse module by module.',
    openLabCta: 'Open lab',
    lessonsCompleted: 'lessons completed',
    exportJson: 'Export JSON',
    importJson: 'Import JSON',
    exportedOk: 'Progress exported as JSON.',
    importedOk: 'Progress imported and merged.',
    importInvalid: 'Invalid file. Select a JSON exported from this platform.',
    importReadError: 'Could not read the selected file.',
    lessonsCount: (n) => `${n} lessons`,
    inDevelopment: 'In development',
    completedBadge: 'Completed',
    stripPracticeEyebrow: 'Live practice',
    stripPracticeTitle: '4 Diagnostic Challenges',
    stripPracticeDesc:
      'Pre-broken scenarios to stabilize with live controls: diverging LR, severe overfitting, chaotic sampling (T + Top-p), and broken RAG chunking/cosine.',
    stripReviewEyebrow: 'Ebbinghaus Curve',
    stripReviewDue: (n) => `· ${n} due`,
    stripReviewTitle: 'Spaced Review',
    stripReviewDesc:
      '43 conceptual flashcards with 1-to-30-day intervals stored locally in your browser.',
    stripReviewCta: 'Open review',
    stripInterviewEyebrow: 'Junior · Mid · Senior',
    stripInterviewTitle: '15 Technical Interviews',
    stripInterviewDesc:
      'Real ML & Deep Learning interview questions with expected talking points, common pitfalls, and direct lesson links.',
    stripInterviewCta: 'Practice interviews',
    reviewHeaderEyebrow: 'Spaced review · Ebbinghaus Curve (1d → 3d → 7d → 14d → 30d)',
    reviewHeaderTitle: 'Conceptual flashcards',
    reviewHeaderDesc: (n) =>
      `Review all ${n} core concepts from the curriculum in short sessions. Everything is saved locally in your browser (and included in Export/Import JSON).`,
    reviewDueToday: 'Due today: ',
    reviewSessionCount: 'Reviewed this session: ',
    reviewMastered: 'Consolidated (≥ 7d): ',
    reviewPromptHint: 'Try explaining the concept out loud before revealing the answer.',
    reviewRevealBtn: 'Reveal answer (Space)',
    reviewOpenLesson: 'Open related lesson',
    reviewHowWell: 'How well did you recall it?',
    reviewAgain: 'Forgot',
    reviewHard: 'Hard',
    reviewGood: 'Recalled',
    reviewAllDoneTitle: 'Review queue up to date',
    reviewAllDoneDesc:
      'You reviewed all flashcards due today. Come back tomorrow to reinforce the next concepts at the optimal point of the forgetting curve.',
    reviewAllDoneNote: 'Upcoming cards appear automatically when their interval expires.',
    interviewHeaderEyebrow: (n) =>
      `Technical prep · ${n} real ML & Deep Learning interview questions`,
    interviewHeaderTitle: 'Technical interviews',
    interviewHeaderDesc:
      'Formulate your answer out loud before opening the guide. Each question includes what interviewers expect to hear, the most common pitfall, and a direct link to the corresponding lesson.',
    interviewLevelLabel: 'Level:',
    interviewAll: 'All',
    interviewJunior: 'Junior',
    interviewMid: 'Mid-level',
    interviewSenior: 'Senior',
    interviewCount: (n) => `${n} questions`,
    interviewExpected: 'What interviewers expect to hear',
    interviewPitfall: 'Common pitfall: ',
    interviewReviewIn: 'Review in',
    lessonEnNotice:
      'English mode active: navigation, curriculum index, and controls are in English. Full English translation of lesson bodies is being rolled out module by module.',
    backToRoadmap: 'Curriculum index',
    copyLink: 'Copy link',
    linkCopied: 'Link copied',
    presentMode: 'Classroom mode',
    exitPresentMode: 'Exit classroom mode',
    prevStep: 'Previous step',
    nextStep: 'Next step',
    prevLesson: 'Previous lesson',
    nextLesson: 'Next lesson',
    finishTrack: 'Finish track',
    quickPathsLabel: 'Quick paths:',
    quickPathZero: 'From scratch (1.1)',
    quickPathLLMs: 'Focus on LLMs (4.1)',
    quickPathInterview: 'Technical interviews',
    palettePlaceholder: 'Search lesson, lab, acronym, or action (e.g. AdamW, LoRA, RAG)...',
    paletteNavHint: 'Use ↑ ↓ to navigate and Enter to open',
    paletteNoResults: (q) => `No results for "${q}". Try another term or acronym.`,
  },
};
