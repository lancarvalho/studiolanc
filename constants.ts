import { Project, Profile, ResumeConfig } from './types';

export const INITIAL_PROFILE: Profile = {
  name: 'Luiz Carvalho',
  title: 'Criando o Futuro da Inovação Digital',
  subtitle: 'Desenvolvedor Fullstack & Inovação',
  bio: 'Desenvolvedor Fullstack focado em criar experiências digitais escaláveis, modernas e de alto impacto. Especialista em ecossistemas React, TypeScript & Node.js.',
  location: 'Belo Horizonte, Brasil',
  githubUrl: 'https://github.com/lancarvalho',
  linkedinUrl: 'https://linkedin.com',
  email: 'luizaugustobhz@gmail.com'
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
    id: 'pautaja',
    name: 'Pauta Já',
    description: 'Engajamento cívico e monitoramento legislativo em tempo real para acompanhar proposições e votações.',
    category: 'Cívico & Dados',
    stack: ['React', 'TypeScript', 'Node.js'],
    year: '2025',
    githubUrl: 'https://github.com/lancarvalho/pautaja',
    deployUrl: 'https://pautaja.vercel.app/',
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https://pautaja.vercel.app/?w=800',
    featured: true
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
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https://shemasage.vercel.app/?w=800',
    featured: true
  },
  {
    id: 'avooz',
    name: 'Avooz',
    description: 'Feedback cidadão e avaliação transparente sobre a atuação de parlamentares brasileiros.',
    category: 'Cívico & Dados',
    stack: ['React', 'TypeScript', 'Dados Públicos'],
    year: '2025',
    githubUrl: 'https://github.com/lancarvalho/avooz',
    deployUrl: 'https://avooz.vercel.app/',
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https://avooz.vercel.app/?w=800'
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
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https://oldbros.vercel.app/?w=800'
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
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https://taqvote.vercel.app/?w=800'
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
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https://espectroquiz.vercel.app/?w=800'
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
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https://euquiz.vercel.app/?w=800'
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
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https://emendacidada.vercel.app/?w=800'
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
    thumbnailUrl: 'https://s0.wp.com/mshots/v1/https://valeapoio.vercel.app/?w=800'
  }
];
