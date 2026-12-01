import { Experience, Project, Profile, ResumeConfig } from './types';

export const INITIAL_PROFILE: Profile = {
  name: 'Luiz Carvalho',
  title: 'Criando o Futuro da Inovação Digital',
  titleEn: 'Building the Future of Digital Innovation',
  subtitle: 'Desenvolvedor Fullstack & Inovação',
  subtitleEn: 'Fullstack Developer & Product Innovation',
  bio: 'Desenvolvedor Fullstack focado em criar experiências digitais escaláveis, modernas e de alto impacto. Especialista em ecossistemas React, TypeScript & Node.js.',
  bioEn:
    'Fullstack Developer focused on crafting scalable, modern, high-impact digital products. Specialized in React, TypeScript, Node.js, and modern cloud architecture.',
  location: 'Belo Horizonte, Brasil',
  githubUrl: 'https://github.com/lancarvalho',
  linkedinUrl: 'https://www.linkedin.com/in/luizancarvalho/',
  email: 'luizaugustobhz@gmail.com',
  whatsapp: '',
  extraSocialLinks: ['', '', ''],
  footerCopyright: '',
  footerNote: '',
  footerNoteEn: '',
  footerShowLegal: true,
};

export const INITIAL_RESUME: ResumeConfig = {
  title: 'Currículo — Luiz Carvalho',
  titleEn: 'Resume — Luiz Carvalho',
  subtitle: 'Desenvolvedor Fullstack & Inovação',
  subtitleEn: 'Fullstack Developer & Product Innovation',
  slug: 'curriculo',
  sourceType: 'auto',
  publicUrl: '',
  publicUrlEn: '',
  storagePath: '',
  storagePathEn: '',
  fileName: 'Curriculo_Luiz_Carvalho.pdf',
  fileNameEn: 'Resume_Luiz_Carvalho_EN.pdf',
  updatedAt: new Date().toISOString(),
  showInNav: true,
};

export const INITIAL_EXPERIENCES: Experience[] = [
  {
    id: 'lanc-studio-founder',
    type: 'work',
    role: 'Desenvolvedor Fullstack & Fundador',
    roleEn: 'Fullstack Developer & Founder',
    organization: 'Lanc Studio',
    location: 'Belo Horizonte, MG · Remoto',
    period: '2024 — Atual',
    periodEn: '2024 — Present',
    description:
      'Concepção, arquitetura e entrega ponta a ponta de plataformas web, aplicações de dados públicos e produtos digitais sob medida com foco em performance e UX.',
    descriptionEn:
      'End-to-end design, architecture, and delivery of custom web platforms, civic-data tools, and digital products focused on speed and crisp UX.',
    highlights: [
      'Arquitetura React, TypeScript, Node.js e PostgreSQL/Supabase com RLS e deploy contínuo na Vercel',
      'Desenvolvimento de produtos cívicos e interativos (Avooz, Emenda Cidadã, Old Bros e Quiz Party)',
      'Estruturação de SEO técnico, Open Graph, sistemas de gestão administrativa e entrega de alta performance',
    ],
    highlightsEn: [
      'Architected React, TypeScript, Node.js, and PostgreSQL/Supabase apps with strict RLS and Vercel CI/CD',
      'Shipped civic-tech and interactive web products (Avooz, Emenda Cidadã, Old Bros, and Quiz Party)',
      'Implemented technical SEO, Open Graph, custom admin dashboards, and performance optimization',
    ],
    current: true,
  },
  {
    id: 'product-engineering-commercial',
    type: 'work',
    role: 'Consultor de Soluções Digitais & Desenvolvimento Web',
    roleEn: 'Digital Solutions Consultant & Web Developer',
    organization: 'Projetos Independentes & Empresas',
    location: 'Belo Horizonte, MG',
    period: '2022 — 2024',
    periodEn: '2022 — 2024',
    description:
      'Atuação na ponte entre visão de negócio, conversão comercial e engenharia front-end/back-end para lançar plataformas enxutas orientadas a resultado.',
    descriptionEn:
      'Bridged business strategy, commercial conversion, and fullstack web engineering to launch lean, outcome-oriented platforms.',
    highlights: [
      'Criação de landing pages de alta conversão, portais institucionais e fluxos de captação integrados',
      'Integração de APIs REST, automação de rotinas operacionais e melhoria contínua de usabilidade',
    ],
    highlightsEn: [
      'Built high-conversion landing pages, brand websites, and integrated lead-capture workflows',
      'Integrated REST APIs, automated operational flows, and elevated interface usability',
    ],
    current: false,
  },
  {
    id: 'fullstack-architecture-track',
    type: 'education',
    role: 'Formação Contínua em Engenharia Web Fullstack',
    roleEn: 'Continuous Studies in Fullstack Web Engineering',
    organization: 'Ecossistema React, TypeScript & Node.js',
    location: 'Remoto',
    period: '2021 — Atual',
    periodEn: '2021 — Present',
    description:
      'Especialização prática em arquitetura front-end moderna, modelagem relacional com PostgreSQL/Supabase, segurança web e design systems.',
    descriptionEn:
      'Hands-on specialization in modern front-end architecture, relational modeling with PostgreSQL/Supabase, web security, and design systems.',
    highlights: [
      'TypeScript avançado, React 19, Vite, Tailwind CSS e padrões de acessibilidade',
      'Autenticação JWT, Row Level Security (RLS), serverless functions e performance web',
    ],
    highlightsEn: [
      'Advanced TypeScript, React 19, Vite, Tailwind CSS, and accessibility best practices',
      'JWT authentication, Row Level Security (RLS), serverless functions, and Core Web Vitals',
    ],
    current: false,
  },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'avooz',
    name: 'Avooz',
    description:
      'Feedback cidadão e avaliação transparente sobre a atuação de parlamentares brasileiros.',
    descriptionEn:
      'Civic feedback platform providing transparent evaluation of Brazilian lawmakers and legislative performance.',
    category: 'Cívico & Dados',
    categoryEn: 'Civic & Data',
    stack: ['React', 'TypeScript', 'Dados Públicos'],
    year: '2025',
    githubUrl: 'https://github.com/lancarvalho/avooz',
    deployUrl: 'https://avooz.vercel.app/',
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https%3A%2F%2Favooz.vercel.app%2F?w=1200&h=750',
    featured: true,
    role: 'Arquitetura Fullstack & Produto',
    roleEn: 'Fullstack Architecture & Product',
    challenge:
      'Transformar dados legislativos dispersos e técnicos em uma experiência acessível onde qualquer cidadão possa pesquisar representantes e registrar avaliações com clareza.',
    challengeEn:
      'Turn scattered, technical legislative records into an accessible interface where citizens can look up representatives and submit structured feedback.',
    solution:
      'Construí uma interface focada em leitura rápida, filtros por estado e partido e fluxo direto de avaliação, reduzindo o atrito entre consulta de dados públicos e participação cívica.',
    solutionEn:
      'Built a fast-scanning interface with state and party filters and a low-friction evaluation flow connecting public data lookup directly to civic engagement.',
    architecture:
      'SPA em React e TypeScript com tipagem estrita das entidades parlamentares, integração com APIs de dados abertos e deploy contínuo na Vercel com carregamento otimizado.',
    architectureEn:
      'React + TypeScript SPA with strongly typed parliamentary entities, open-data API integration, and continuous edge deployment on Vercel.',
    results:
      'Plataforma leve, responsiva e publicada em produção, oferecendo busca instantânea e consulta transparente de perfis parlamentares em desktop e mobile.',
    resultsEn:
      'Lightweight, responsive platform live in production, delivering instant search and transparent lawmaker profiles across desktop and mobile.',
  },
  {
    id: 'emendacidada',
    name: 'Emenda Cidadã',
    description: 'Transparência e rastreabilidade em recursos públicos para controle social.',
    descriptionEn:
      'Public budget transparency and traceability for parliamentary grants and civic oversight.',
    category: 'Cívico & Dados',
    categoryEn: 'Civic & Data',
    stack: ['React', 'Dados Abertos', 'Node.js'],
    year: '2025',
    githubUrl: 'https://github.com/lancarvalho/emendacidada',
    deployUrl: 'https://emendacidada.vercel.app',
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https%3A%2F%2Femendacidada.vercel.app?w=1200&h=750',
    featured: true,
    role: 'Desenvolvedor Fullstack & Dados',
    roleEn: 'Fullstack & Data Developer',
    challenge:
      'Planilhas e portais governamentais de emendas parlamentares dificultam o acompanhamento do destino real dos recursos por cidadãos, jornalistas e lideranças locais.',
    challengeEn:
      'Government spreadsheets and portals make it hard for citizens, journalists, and local leaders to track where public grant allocations actually land.',
    solution:
      'Desenvolvi uma interface estruturada para explorar emendas por município, autor e área de investimento, priorizando clareza visual e comparação imediata de valores.',
    solutionEn:
      'Designed a structured lookup experience to explore allocations by municipality, author, and sector with crisp visual comparison of figures.',
    architecture:
      'Front-end modular em React integrado a rotas de consulta em Node.js com normalização de datasets públicos e componentes reutilizáveis para visualização tabular e resumida.',
    architectureEn:
      'Modular React front-end connected to Node.js query endpoints normalizing open datasets into reusable summary and tabular views.',
    results:
      'Redução drástica do tempo necessário para localizar destinações de recursos públicos, com navegação limpa e experiência pronta para auditoria social.',
    resultsEn:
      'Dramatically reduced the time needed to locate public fund destinations with clean navigation ready for civic auditing.',
  },
  {
    id: 'oldbros',
    name: 'Old Bros',
    description:
      'Identidade digital, experiência visual e e-commerce sob medida para banda de rock.',
    descriptionEn:
      'Custom digital identity, visual experience, and merchandise storefront for a rock band.',
    category: 'Web & Marca',
    categoryEn: 'Web & Brand',
    stack: ['React', 'UI Design', 'E-commerce'],
    year: '2024',
    githubUrl: 'https://github.com/lancarvalho/oldbros',
    deployUrl: 'https://oldbros.vercel.app/',
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https%3A%2F%2Foldbros.vercel.app%2F?w=1200&h=750',
    featured: true,
    role: 'Design de Interface & Front-end',
    roleEn: 'UI Design & Front-end',
    challenge:
      'Criar uma presença digital com personalidade autêntica de rock que unisse agenda, discografia e vitrine de produtos oficiais sem parecer um template genérico.',
    challengeEn:
      'Create an authentic rock-band web presence combining tour dates, discography, and official merchandise without looking like a generic template.',
    solution:
      'Projetei uma direção de arte de alto contraste com tipografia marcante, galeria responsiva e jornada simplificada para catálogo e contato de shows.',
    solutionEn:
      'Crafted high-contrast art direction with bold typography, responsive media galleries, and a streamlined catalog and booking journey.',
    architecture:
      'Aplicação React com componentes de vitrine otimizados, carregamento progressivo de mídia e layout mobile-first publicado com entrega em edge CDN.',
    architectureEn:
      'React storefront with optimized showcase components, progressive media loading, and mobile-first edge delivery.',
    results:
      'Identidade digital consistente em todas as telas, elevando o posicionamento profissional da banda para fãs, produtores e contratantes.',
    resultsEn:
      'Cohesive brand identity across every viewport, elevating the band’s professional positioning for fans, promoters, and venues.',
  },
  {
    id: 'quiz-party',
    name: 'Quiz Party',
    description: 'Gamificação e entretenimento interativo com rodadas dinâmicas para grupos.',
    descriptionEn:
      'Interactive trivia and gamification platform featuring dynamic rounds built for groups.',
    category: 'Interativo',
    categoryEn: 'Interactive',
    stack: ['React', 'TypeScript', 'Gamificação'],
    year: '2024',
    githubUrl: 'https://github.com/lancarvalho/quiz-party',
    deployUrl: 'https://espectroquiz.vercel.app',
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https%3A%2F%2Fespectroquiz.vercel.app?w=1200&h=750',
    role: 'Criação & Engenharia Front-end',
    roleEn: 'Creation & Front-end Engineering',
    challenge:
      'Entregar um jogo interativo de perguntas para grupos que mantivesse ritmo ágil, pontuação clara e feedback imediato em qualquer tela.',
    challengeEn:
      'Deliver a group trivia experience that keeps pacing lively, scoring clear, and answer feedback instant on any screen.',
    solution:
      'Implementei um motor de rodadas com transições rápidas, estados de resposta bem sinalizados e fluxo de partida pronto para jogar sem cadastro obrigatório.',
    solutionEn:
      'Built a fast round engine with crisp answer states and a zero-signup flow so groups can start playing immediately.',
    architecture:
      'Gerenciamento de estado previsível em React + TypeScript com separação limpa entre banco de perguntas, regras de pontuação e interface interativa.',
    architectureEn:
      'Predictable React + TypeScript state architecture cleanly separating question banks, scoring rules, and interactive UI.',
    results:
      'Experiência fluida de entretenimento instantâneo, com baixa fricção de entrada e alta rejogabilidade entre amigos.',
    resultsEn:
      'Smooth instant-play entertainment with minimal onboarding friction and high replay value among friends.',
  },
  {
    id: 'bussola',
    name: 'Bússola',
    description: 'Testes de perfil e orientação interativa com diagnóstico visual imediato.',
    descriptionEn:
      'Interactive profile assessment and orientation tool with immediate visual diagnostics.',
    category: 'Interativo',
    categoryEn: 'Interactive',
    stack: ['React', 'Visualização', 'UX'],
    year: '2024',
    githubUrl: 'https://github.com/lancarvalho/bussola',
    deployUrl: 'https://euquiz.vercel.app',
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https%3A%2F%2Feuquiz.vercel.app?w=1200&h=750',
    role: 'UX & Engenharia Front-end',
    roleEn: 'UX & Front-end Engineering',
    challenge:
      'Tornar questionários de perfil envolventes até a última pergunta e apresentar o resultado final de maneira visual, compreensível e compartilhável.',
    challengeEn:
      'Keep multi-step profile assessments engaging through completion and present final outcomes visually and shareably.',
    solution:
      'Desenhei um fluxo progressivo com barra de avanço discreta, perguntas diretas e tela de diagnóstico que sintetiza os eixos de pontuação em segundos.',
    solutionEn:
      'Designed a progressive step flow with subtle progress tracking and a diagnostic result screen synthesizing score axes in seconds.',
    architecture:
      'Front-end em React com cálculo client-side determinístico dos eixos de perfil e renderização visual responsiva sem dependências pesadas.',
    architectureEn:
      'React front-end with deterministic client-side scoring and lightweight responsive visual output.',
    results:
      'Alta taxa de conclusão do fluxo interativo e apresentação clara dos resultados para compartilhamento orgânico.',
    resultsEn:
      'High flow completion rate and clear visual diagnostics designed for organic sharing.',
  },
  {
    id: 'pautaja',
    name: 'Pauta Já',
    description:
      'Engajamento cívico e monitoramento legislativo em tempo real para acompanhar proposições e votações.',
    descriptionEn:
      'Civic engagement and real-time legislative tracker for following bills and congressional votes.',
    category: 'Cívico & Dados',
    categoryEn: 'Civic & Data',
    stack: ['React', 'TypeScript', 'Node.js'],
    year: '2025',
    githubUrl: 'https://github.com/lancarvalho/pautaja',
    deployUrl: 'https://pautaja.vercel.app/',
    thumbnailUrl: '',
    role: 'Arquitetura Fullstack',
    roleEn: 'Fullstack Architecture',
    challenge:
      'Acompanhar a tramitação de projetos de lei exige monitorar múltiplas fontes legislativas com atualizações frequentes e linguagem jurídica densa.',
    challengeEn:
      'Following legislative bills requires monitoring fragmented sources with frequent updates and dense legal language.',
    solution:
      'Estruturei uma camada de acompanhamento de pautas com resumos objetivos, status de tramitação e filtros por tema de interesse.',
    solutionEn:
      'Structured a bill-tracking experience with clear summaries, live status indicators, and topic-based filters.',
    architecture:
      'Front-end React + TypeScript conectado a serviços Node.js orientados a agregação e normalização de dados legislativos.',
    architectureEn:
      'React + TypeScript front-end backed by Node.js services focused on aggregating and normalizing legislative feeds.',
    results:
      'Base sólida de produto cívico projetada para simplificar o acompanhamento diário da agenda legislativa.',
    resultsEn:
      'Solid civic-product foundation built to simplify daily tracking of the legislative agenda.',
  },
  {
    id: 'shema',
    name: 'Shema',
    description:
      'Plataforma de gestão e organização inteligente projetada para fluxos operacionais ágeis.',
    descriptionEn:
      'Smart management and workflow platform engineered for agile operational teams.',
    category: 'Plataformas',
    categoryEn: 'Platforms',
    stack: ['React', 'Tailwind', 'APIs'],
    year: '2025',
    githubUrl: 'https://github.com/lancarvalho/shema',
    deployUrl: 'https://shemasage.vercel.app/',
    thumbnailUrl: '',
    role: 'Fullstack & Design de Produto',
    roleEn: 'Fullstack & Product Design',
    challenge:
      'Equipes operacionais perdem produtividade alternando entre planilhas, documentos dispersos e ferramentas desconectadas no dia a dia.',
    challengeEn:
      'Operations teams lose momentum switching between scattered spreadsheets, documents, and disconnected tools.',
    solution:
      'Projetei um painel centralizado de gestão com navegação clara, visualização rápida de registros e fluxos enxutos voltados à rotina real da operação.',
    solutionEn:
      'Designed a centralized workspace with clear navigation, rapid record lookup, and lean daily operational flows.',
    architecture:
      'Interface modular em React e Tailwind CSS preparada para consumo de APIs REST, controle de estado previsível e expansão por módulos.',
    architectureEn:
      'Modular React and Tailwind CSS interface built for REST API integration, predictable state, and module extensibility.',
    results:
      'Fluxo de trabalho mais organizado e menor atrito na consulta e atualização de processos internos.',
    resultsEn:
      'More organized daily workflows and less friction when querying and updating internal processes.',
  },
  {
    id: 'taqvote',
    name: 'TaqVote',
    description:
      'Sistema moderno de votação e enquetes interativas com apuração instantânea.',
    descriptionEn:
      'Modern interactive polling and voting system with real-time tally visualization.',
    category: 'Interativo',
    categoryEn: 'Interactive',
    stack: ['React', 'Vite', 'Tempo Real'],
    year: '2024',
    githubUrl: 'https://github.com/lancarvalho/taqvote',
    deployUrl: 'https://taqvote.vercel.app',
    thumbnailUrl: '',
    role: 'Engenharia Front-end',
    roleEn: 'Front-end Engineering',
    challenge:
      'Criar enquetes rápidas para audiências ao vivo onde o voto seja registrado sem atrasos e os resultados reflitam imediatamente na tela.',
    challengeEn:
      'Build live audience polls where votes register immediately and results update on screen without lag.',
    solution:
      'Desenvolvi um fluxo direto de criação e participação em votações com apuração visual clara e feedback imediato ao eleitor.',
    solutionEn:
      'Developed a streamlined poll creation and voting flow with clear visual tallies and immediate voter feedback.',
    architecture:
      'Aplicação leve com Vite e React priorizando tempo de carregamento mínimo e atualização ágil do estado de apuração.',
    architectureEn:
      'Lightweight Vite + React application optimized for minimal load times and responsive live tally updates.',
    results:
      'Interação ágil em dispositivos móveis e visualização clara das tendências de voto em tempo real.',
    resultsEn:
      'Snappy mobile participation and clear real-time visibility into voting trends.',
  },
  {
    id: 'valeapoio',
    name: 'Vale Apoio',
    description:
      'Sistema de suporte recorrente e assinaturas digitais com fluxo simplificado.',
    descriptionEn:
      'Recurring support and digital membership platform with a streamlined checkout flow.',
    category: 'Plataformas',
    categoryEn: 'Platforms',
    stack: ['React', 'Pagamentos', 'Fullstack'],
    year: '2025',
    githubUrl: 'https://github.com/lancarvalho/valeapoio',
    deployUrl: 'https://valeapoio.vercel.app/',
    thumbnailUrl: '',
    role: 'Desenvolvedor Fullstack',
    roleEn: 'Fullstack Developer',
    challenge:
      'Reduzir o abandono no processo de apoio recorrente a criadores e causas, eliminando etapas confusas na escolha de planos e checkout.',
    challengeEn:
      'Reduce drop-off in recurring supporter signups for creators and causes by removing friction from plan selection and checkout.',
    solution:
      'Construí uma jornada transparente de seleção de apoio, resumo claro dos benefícios e painel organizado para gestão dos apoiadores.',
    solutionEn:
      'Built a transparent tier selection journey, clear benefit summaries, and an organized supporter management dashboard.',
    architecture:
      'Stack fullstack baseada em React e serviços de integração para cobrança recorrente e acompanhamento de assinaturas.',
    architectureEn:
      'Fullstack React architecture paired with recurring billing and subscription lifecycle integrations.',
    results:
      'Experiência de contribuição mais simples e confiável, com foco em conversão e clareza para o apoiador.',
    resultsEn:
      'Simpler, more trustworthy contribution flow engineered for supporter clarity and conversion.',
  },
];
