import { Project, Profile, ResumeConfig } from './types';

export const INITIAL_PROFILE: Profile = {
  name: 'Luiz Carvalho',
  title: 'Criando o Futuro da Inovação Digital',
  subtitle: 'Desenvolvedor Fullstack & Inovação',
  bio: 'Desenvolvedor Fullstack focado em criar experiências digitais escaláveis, modernas e de alto impacto. Especialista em ecossistemas React, TypeScript & Node.js.',
  location: 'Belo Horizonte, Brasil',
  githubUrl: 'https://github.com/lancarvalho',
  linkedinUrl: 'https://linkedin.com',
  email: 'luizaugustobhz@gmail.com',
  whatsapp: '',
};

export const INITIAL_RESUME: ResumeConfig = {
  title: 'Currículo — Luiz Carvalho',
  subtitle: 'Desenvolvedor Fullstack & Inovação',
  slug: 'curriculo',
  sourceType: 'auto',
  publicUrl: '',
  fileName: 'Curriculo_Luiz_Carvalho.pdf',
  updatedAt: new Date().toISOString(),
  showInNav: true,
};

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'avooz',
    name: 'Avooz',
    description: 'Feedback cidadão e avaliação transparente sobre a atuação de parlamentares brasileiros.',
    category: 'Cívico & Dados',
    stack: ['React', 'TypeScript', 'Dados Públicos'],
    year: '2025',
    githubUrl: 'https://github.com/lancarvalho/avooz',
    deployUrl: 'https://avooz.vercel.app/',
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https%3A%2F%2Favooz.vercel.app%2F?w=1200&h=750',
    featured: true,
    role: 'Arquitetura Fullstack & Produto',
    challenge:
      'Transformar dados legislativos dispersos e técnicos em uma experiência acessível onde qualquer cidadão possa pesquisar representantes e registrar avaliações com clareza.',
    solution:
      'Construí uma interface focada em leitura rápida, filtros por estado e partido e fluxo direto de avaliação, reduzindo o atrito entre consulta de dados públicos e participação cívica.',
    architecture:
      'SPA em React e TypeScript com tipagem estrita das entidades parlamentares, integração com APIs de dados abertos e deploy contínuo na Vercel com carregamento otimizado.',
    results:
      'Plataforma leve, responsiva e publicada em produção, oferecendo busca instantânea e consulta transparente de perfis parlamentares em desktop e mobile.',
  },
  {
    id: 'emendacidada',
    name: 'Emenda Cidadã',
    description: 'Transparência e rastreabilidade em recursos públicos para controle social.',
    category: 'Cívico & Dados',
    stack: ['React', 'Dados Abertos', 'Node.js'],
    year: '2025',
    githubUrl: 'https://github.com/lancarvalho/emendacidada',
    deployUrl: 'https://emendacidada.vercel.app',
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https%3A%2F%2Femendacidada.vercel.app?w=1200&h=750',
    featured: true,
    role: 'Desenvolvedor Fullstack & Dados',
    challenge:
      'Planilhas e portais governamentais de emendas parlamentares dificultam o acompanhamento do destino real dos recursos por cidadãos, jornalistas e lideranças locais.',
    solution:
      'Desenvolvi uma interface estruturada para explorar emendas por município, autor e área de investimento, priorizando clareza visual e comparação imediata de valores.',
    architecture:
      'Front-end modular em React integrado a rotas de consulta em Node.js com normalização de datasets públicos e componentes reutilizáveis para visualização tabular e resumida.',
    results:
      'Redução drástica do tempo necessário para localizar destinações de recursos públicos, com navegação limpa e experiência pronta para auditoria social.',
  },
  {
    id: 'oldbros',
    name: 'Old Bros',
    description: 'Identidade digital, experiência visual e e-commerce sob medida para banda de rock.',
    category: 'Web & Marca',
    stack: ['React', 'UI Design', 'E-commerce'],
    year: '2024',
    githubUrl: 'https://github.com/lancarvalho/oldbros',
    deployUrl: 'https://oldbros.vercel.app/',
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https%3A%2F%2Foldbros.vercel.app%2F?w=1200&h=750',
    featured: true,
    role: 'Design de Interface & Front-end',
    challenge:
      'Criar uma presença digital com personalidade autêntica de rock que unisse agenda, discografia e vitrine de produtos oficiais sem parecer um template genérico.',
    solution:
      'Projetei uma direção de arte de alto contraste com tipografia marcante, galeria responsiva e jornada simplificada para catálogo e contato de shows.',
    architecture:
      'Aplicação React com componentes de vitrine otimizados, carregamento progressivo de mídia e layout mobile-first publicado com entrega em edge CDN.',
    results:
      'Identidade digital consistente em todas as telas, elevando o posicionamento profissional da banda para fãs, produtores e contratantes.',
  },
  {
    id: 'quiz-party',
    name: 'Quiz Party',
    description: 'Gamificação e entretenimento interativo com rodadas dinâmicas para grupos.',
    category: 'Interativo',
    stack: ['React', 'TypeScript', 'Gamificação'],
    year: '2024',
    githubUrl: 'https://github.com/lancarvalho/quiz-party',
    deployUrl: 'https://espectroquiz.vercel.app',
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https%3A%2F%2Fespectroquiz.vercel.app?w=1200&h=750',
    role: 'Criação & Engenharia Front-end',
    challenge:
      'Entregar um jogo interativo de perguntas para grupos que mantivesse ritmo ágil, pontuação clara e feedback imediato em qualquer tela.',
    solution:
      'Implementei um motor de rodadas com transições rápidas, estados de resposta bem sinalizados e fluxo de partida pronto para jogar sem cadastro obrigatório.',
    architecture:
      'Gerenciamento de estado previsível em React + TypeScript com separação limpa entre banco de perguntas, regras de pontuação e interface interativa.',
    results:
      'Experiência fluida de entretenimento instantâneo, com baixa fricção de entrada e alta rejogabilidade entre amigos.',
  },
  {
    id: 'bussola',
    name: 'Bússola',
    description: 'Testes de perfil e orientação interativa com diagnóstico visual imediato.',
    category: 'Interativo',
    stack: ['React', 'Visualização', 'UX'],
    year: '2024',
    githubUrl: 'https://github.com/lancarvalho/bussola',
    deployUrl: 'https://euquiz.vercel.app',
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https%3A%2F%2Feuquiz.vercel.app?w=1200&h=750',
    role: 'UX & Engenharia Front-end',
    challenge:
      'Tornar questionários de perfil envolventes até a última pergunta e apresentar o resultado final de maneira visual, compreensível e compartilhável.',
    solution:
      'Desenhei um fluxo progressivo com barra de avanço discreta, perguntas diretas e tela de diagnóstico que sintetiza os eixos de pontuação em segundos.',
    architecture:
      'Front-end em React com cálculo client-side determinístico dos eixos de perfil e renderização visual responsiva sem dependências pesadas.',
    results:
      'Alta taxa de conclusão do fluxo interativo e apresentação clara dos resultados para compartilhamento orgânico.',
  },
  {
    id: 'pautaja',
    name: 'Pauta Já',
    description: 'Engajamento cívico e monitoramento legislativo em tempo real para acompanhar proposições e votações.',
    category: 'Cívico & Dados',
    stack: ['React', 'TypeScript', 'Node.js'],
    year: '2025',
    githubUrl: 'https://github.com/lancarvalho/pautaja',
    deployUrl: 'https://pautaja.vercel.app/',
    thumbnailUrl: '',
    role: 'Arquitetura Fullstack',
    challenge:
      'Acompanhar a tramitação de projetos de lei exige monitorar múltiplas fontes legislativas com atualizações frequentes e linguagem jurídica densa.',
    solution:
      'Estruturei uma camada de acompanhamento de pautas com resumos objetivos, status de tramitação e filtros por tema de interesse.',
    architecture:
      'Front-end React + TypeScript conectado a serviços Node.js orientados a agregação e normalização de dados legislativos.',
    results:
      'Base sólida de produto cívico projetada para simplificar o acompanhamento diário da agenda legislativa.',
  },
  {
    id: 'shema',
    name: 'Shema',
    description: 'Plataforma de gestão e organização inteligente projetada para fluxos operacionais ágeis.',
    category: 'Plataformas',
    stack: ['React', 'Tailwind', 'APIs'],
    year: '2025',
    githubUrl: 'https://github.com/lancarvalho/shema',
    deployUrl: 'https://shemasage.vercel.app/',
    thumbnailUrl: '',
    role: 'Fullstack & Design de Produto',
    challenge:
      'Equipes operacionais perdem produtividade alternando entre planilhas, documentos dispersos e ferramentas desconectadas no dia a dia.',
    solution:
      'Projetei um painel centralizado de gestão com navegação clara, visualização rápida de registros e fluxos enxutos voltados à rotina real da operação.',
    architecture:
      'Interface modular em React e Tailwind CSS preparada para consumo de APIs REST, controle de estado previsível e expansão por módulos.',
    results:
      'Fluxo de trabalho mais organizado e menor atrito na consulta e atualização de processos internos.',
  },
  {
    id: 'taqvote',
    name: 'TaqVote',
    description: 'Sistema moderno de votação e enquetes interativas com apuração instantânea.',
    category: 'Interativo',
    stack: ['React', 'Vite', 'Tempo Real'],
    year: '2024',
    githubUrl: 'https://github.com/lancarvalho/taqvote',
    deployUrl: 'https://taqvote.vercel.app',
    thumbnailUrl: '',
    role: 'Engenharia Front-end',
    challenge:
      'Criar enquetes rápidas para audiências ao vivo onde o voto seja registrado sem atrasos e os resultados reflitam imediatamente na tela.',
    solution:
      'Desenvolvi um fluxo direto de criação e participação em votações com apuração visual clara e feedback imediato ao eleitor.',
    architecture:
      'Aplicação leve com Vite e React priorizando tempo de carregamento mínimo e atualização ágil do estado de apuração.',
    results:
      'Interação ágil em dispositivos móveis e visualização clara das tendências de voto em tempo real.',
  },
  {
    id: 'valeapoio',
    name: 'Vale Apoio',
    description: 'Sistema de suporte recorrente e assinaturas digitais com fluxo simplificado.',
    category: 'Plataformas',
    stack: ['React', 'Pagamentos', 'Fullstack'],
    year: '2025',
    githubUrl: 'https://github.com/lancarvalho/valeapoio',
    deployUrl: 'https://valeapoio.vercel.app/',
    thumbnailUrl: '',
    role: 'Desenvolvedor Fullstack',
    challenge:
      'Reduzir o abandono no processo de apoio recorrente a criadores e causas, eliminando etapas confusas na escolha de planos e checkout.',
    solution:
      'Construí uma jornada transparente de seleção de apoio, resumo claro dos benefícios e painel organizado para gestão dos apoiadores.',
    architecture:
      'Stack fullstack baseada em React e serviços de integração para cobrança recorrente e acompanhamento de assinaturas.',
    results:
      'Experiência de contribuição mais simples e confiável, com foco em conversão e clareza para o apoiador.',
  },
];
