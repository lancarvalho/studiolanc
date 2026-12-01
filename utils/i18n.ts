import { Experience, Language, Profile, Project, ResumeConfig } from '../types';

export const UI_COPY = {
  pt: {
    nav: {
      home: 'Início',
      projects: 'Projetos',
      capabilities: 'Especialidades',
      experience: 'Trajetória',
      contact: 'Contato',
      admin: 'Admin',
      adminPanel: 'Painel Admin',
      resume: 'Currículo',
      portfolio: 'Portfólio',
      backToPortfolio: 'Voltar ao Portfólio',
      openResumePdf: 'Abrir Currículo (PDF)',
      openMenu: 'Abrir menu',
      closeMenu: 'Fechar menu',
    },
    hero: {
      exploreProjects: 'Explorar Projetos',
      openResume: 'Abrir Currículo',
      spotlight: 'Destaque',
      prevProject: 'Projeto anterior',
      nextProject: 'Próximo projeto',
      viewCaseStudy: 'Ver estudo de caso',
      openProject: 'Abrir projeto',
      publishedProjects: 'Projetos publicados',
      resumeInSite: 'Currículo em PDF no site',
      webArchitecture: 'Arquitetura web & produto',
      previewAlt: 'Prévia do projeto',
    },
    projects: {
      eyebrow: 'Portfólio',
      singular: 'projeto',
      plural: 'projetos',
      heading: 'Projetos Selecionados',
      allCategory: 'Todos',
      searchPlaceholder: 'Buscar projeto...',
      searchAria: 'Buscar projetos',
      clearSearch: 'Limpar busca',
      filterAria: 'Filtrar projetos por categoria',
      emptyTitle: 'Nenhum projeto encontrado',
      emptyDesc: 'Tente outro termo de busca ou volte para todas as categorias.',
      showAll: 'Mostrar todos os projetos',
      caseStudyBadge: 'Estudo de caso',
      details: 'Detalhes',
      code: 'Código',
      visit: 'Acessar',
      defaultCategory: 'Projeto Web',
    },
    projectDetail: {
      notFoundTitle: 'Estudo de caso não encontrado',
      notFoundDesc: 'Este projeto pode ter sido renomeado ou removido do catálogo.',
      backToProjects: 'Voltar aos projetos',
      copyLink: 'Copiar link',
      linkCopied: 'Link copiado',
      code: 'Código',
      openApp: 'Abrir Aplicação',
      roleLabel: 'Papel',
      categoryYearLabel: 'Categoria · Ano',
      stackLabel: 'Stack Principal',
      addressLabel: 'Endereço',
      defaultRole: 'Desenvolvimento Fullstack',
      privateProject: 'Projeto privado',
      sectionChallenge: 'O Desafio',
      sectionSolution: 'Decisões Técnicas & Solução',
      sectionArchitecture: 'Arquitetura & Stack',
      sectionResults: 'Resultados & Impacto',
      fallbackChallenge:
        'Estruturar uma experiência web rápida, clara e confiável, traduzindo requisitos reais de produto em uma interface limpa e acessível.',
      fallbackArchitecturePrefix: 'Desenvolvido com',
      fallbackArchitectureSuffix:
        'priorizando componentização modular, tipagem previsível e carregamento otimizado.',
      fallbackResults:
        'Aplicação publicada com navegação fluida em desktop e mobile, código organizado e base preparada para evolução contínua.',
      ctaTitlePrefix: 'Precisa de uma solução parecida com',
      ctaDesc:
        'Conte o contexto do seu produto ou desafio técnico para desenharmos juntos a melhor arquitetura.',
      startConversation: 'Iniciar conversa',
      prevProject: 'Projeto anterior',
      nextProject: 'Próximo projeto',
    },
    capabilities: {
      eyebrow: 'Especialidades',
      heading: 'Engenharia de software com atenção ao detalhe visual',
      disciplines: [
        {
          index: '01.',
          title: 'Arquitetura Front-end',
          description:
            'Interfaces rápidas, responsivas e com alto rigor tipográfico, construídas com componentes modulares e foco em usabilidade real.',
          stack: 'React · TypeScript · Next.js · Vite · Tailwind CSS',
        },
        {
          index: '02.',
          title: 'Engenharia Back-end & APIs',
          description:
            'Integrações confiáveis, modelagem de dados clara e arquiteturas preparadas para escalar com segurança e baixa latência.',
          stack: 'Node.js · PostgreSQL · Supabase · APIs REST · RLS',
        },
        {
          index: '03.',
          title: 'Produto, UX & Deploy',
          description:
            'Do protótipo à produção contínua na nuvem, unindo performance web, SEO técnico e entregas enxutas orientadas a resultado.',
          stack: 'Design Systems · Vercel · SEO Técnico · Performance Web',
        },
      ],
    },
    experience: {
      eyebrow: 'Trajetória',
      heading: 'Experiência & Formação',
      subtitle:
        'Principais experiências profissionais, entregas de engenharia e base acadêmica alinhadas ao meu currículo.',
      filterAll: 'Tudo',
      filterWork: 'Experiência',
      filterEducation: 'Formação & Certificações',
      typeWork: 'Experiência',
      typeEducation: 'Formação',
      typeCertification: 'Certificação',
      currentLabel: 'Atual',
      openFullResume: 'Ver currículo completo em PDF',
      empty: 'Nenhum item nesta categoria no momento.',
    },
    contact: {
      eyebrow: 'Contato',
      heading: 'Vamos tirar sua próxima ideia do papel',
      subtitle:
        'Envie os detalhes do seu projeto, proposta técnica ou oportunidade pelo formulário — as mensagens chegam diretamente no meu painel.',
      directEmail: 'E-mail direto',
      copy: 'Copiar',
      copied: 'Copiado',
      whatsapp: 'WhatsApp',
      chatNow: 'Conversar',
      resumePdf: 'Currículo em PDF',
      openPdf: 'Abrir PDF',
      basedIn: 'Baseado em',
      remoteNote: 'Atendimento remoto para todo o Brasil e exterior.',
      whatsappPrefill: (firstName: string) =>
        `Olá ${firstName}, vim pelo seu portfólio Lanc Studio e gostaria de conversar sobre um projeto.`,
      successTitle: 'Mensagem recebida',
      successDesc:
        'Obrigado pelo contato! Sua mensagem foi registrada com segurança e responderei o mais breve possível pelo seu e-mail.',
      sendAnother: 'Enviar nova mensagem',
      chatWhatsapp: 'Chamar no WhatsApp',
      nameLabel: 'Seu nome',
      namePlaceholder: 'Como devo te chamar?',
      emailLabel: 'Seu e-mail',
      emailPlaceholder: 'voce@empresa.com',
      subjectLabel: 'Assunto',
      projectTypes: ['Novo Projeto', 'Consultoria', 'Vaga / Parceria', 'Outro'],
      messageLabel: 'Detalhes da mensagem',
      messagePlaceholder: 'Conte sobre o escopo, objetivo, prazo ou oportunidade...',
      openMailApp: 'Ou abrir no seu app de e-mail',
      submit: 'Enviar Mensagem',
      sending: 'Enviando...',
      genericError: 'Não foi possível enviar sua mensagem. Tente novamente.',
    },
    resumeViewer: {
      backToPortfolio: 'Voltar ao Portfólio',
      updatedOn: 'Atualizado em',
      recent: 'Recente',
      copyLink: 'Copiar link',
      linkCopied: 'Link copiado',
      online: 'Online',
      downloadPdf: 'Baixar PDF',
      autoVersion: 'Versão automática do perfil',
      enFallbackNote: 'Exibindo versão em Português (PDF em inglês não enviado)',
      expand: 'Expandir',
      reduce: 'Reduzir',
      manage: 'Gerenciar',
      loadingPdf: 'Carregando documento PDF...',
      noPdfTitle: 'Nenhum PDF configurado',
      noPdfDesc:
        'Envie seu arquivo PDF ou informe um link público na seção Currículo do painel administrativo.',
      configureAdmin: 'Configurar no Admin',
      mobileFallbackBefore:
        'Caso seu navegador móvel não exiba o PDF diretamente acima, utilize os botões',
      mobileFallbackOr: 'ou',
      hiddenTitle: 'Currículo temporariamente indisponível',
      hiddenDesc:
        'O documento de currículo não está público no momento. Caso precise de informações profissionais, entre em contato diretamente.',
      hiddenAdminBanner:
        'Modo Admin: o currículo está oculto em todo o site para visitantes. Você pode reativá-lo em Admin → Currículo.',
    },
    footer: {
      resume: 'Currículo',
      terms: 'Termos de Uso',
      privacy: 'Privacidade',
      admin: 'Admin',
      whatsappPrefill: (firstName: string) =>
        `Olá ${firstName}, vim pelo seu portfólio Lanc Studio.`,
    },
    seo: {
      defaultTitle: (name: string) =>
        `Lanc Studio — ${name} | Desenvolvedor Fullstack`,
      defaultDesc:
        'Portfólio de Luiz Carvalho (Lanc Studio), Desenvolvedor Fullstack especialista em React, TypeScript e Node.js. Explore estudos de caso, trajetória, currículo em PDF e contato.',
      caseStudyTitle: (projectName: string) =>
        `${projectName} — Estudo de Caso | Lanc Studio`,
      caseStudyDesc: (desc: string, author: string) =>
        `${desc} Estudo de caso completo desenvolvido por ${author}.`,
      notFoundTitle: 'Projeto não encontrado | Lanc Studio',
      resumeDesc: (name: string) =>
        `Consulte ou baixe o currículo profissional em PDF de ${name} diretamente no Lanc Studio.`,
      adminTitle: 'Painel Admin | Lanc Studio',
      termsTitle: 'Termos de Uso | Lanc Studio',
      privacyTitle: 'Privacidade | Lanc Studio',
    },
  },
  en: {
    nav: {
      home: 'Home',
      projects: 'Projects',
      capabilities: 'Capabilities',
      experience: 'Experience',
      contact: 'Contact',
      admin: 'Admin',
      adminPanel: 'Admin Panel',
      resume: 'Resume',
      portfolio: 'Portfolio',
      backToPortfolio: 'Back to Portfolio',
      openResumePdf: 'Open Resume (PDF)',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
    },
    hero: {
      exploreProjects: 'Explore Projects',
      openResume: 'Open Resume',
      spotlight: 'Featured',
      prevProject: 'Previous project',
      nextProject: 'Next project',
      viewCaseStudy: 'View case study',
      openProject: 'Open live app',
      publishedProjects: 'Shipped projects',
      resumeInSite: 'Embedded PDF resume',
      webArchitecture: 'Web architecture & product',
      previewAlt: 'Preview of project',
    },
    projects: {
      eyebrow: 'Portfolio',
      singular: 'project',
      plural: 'projects',
      heading: 'Selected Projects',
      allCategory: 'All',
      searchPlaceholder: 'Search projects...',
      searchAria: 'Search projects',
      clearSearch: 'Clear search',
      filterAria: 'Filter projects by category',
      emptyTitle: 'No projects found',
      emptyDesc: 'Try another search term or switch back to all categories.',
      showAll: 'Show all projects',
      caseStudyBadge: 'Case study',
      details: 'Case study',
      code: 'Code',
      visit: 'Live',
      defaultCategory: 'Web Project',
    },
    projectDetail: {
      notFoundTitle: 'Case study not found',
      notFoundDesc: 'This project may have been renamed or removed from the catalog.',
      backToProjects: 'Back to projects',
      copyLink: 'Copy link',
      linkCopied: 'Link copied',
      code: 'Code',
      openApp: 'Open Live App',
      roleLabel: 'Role',
      categoryYearLabel: 'Category · Year',
      stackLabel: 'Core Stack',
      addressLabel: 'Live URL',
      defaultRole: 'Fullstack Engineering',
      privateProject: 'Private project',
      sectionChallenge: 'The Challenge',
      sectionSolution: 'Technical Decisions & Solution',
      sectionArchitecture: 'Architecture & Stack',
      sectionResults: 'Results & Impact',
      fallbackChallenge:
        'Deliver a fast, clear, and dependable web experience translating real product requirements into a clean, accessible interface.',
      fallbackArchitecturePrefix: 'Built with',
      fallbackArchitectureSuffix:
        'focusing on modular components, predictable typing, and optimized delivery.',
      fallbackResults:
        'Shipped to production with smooth desktop and mobile responsiveness, clean architecture, and room for continuous iteration.',
      ctaTitlePrefix: 'Need a solution similar to',
      ctaDesc:
        'Share the context of your product or engineering challenge so we can architect the right solution together.',
      startConversation: 'Start a conversation',
      prevProject: 'Previous project',
      nextProject: 'Next project',
    },
    capabilities: {
      eyebrow: 'Capabilities',
      heading: 'Software engineering with visual craft and precision',
      disciplines: [
        {
          index: '01.',
          title: 'Front-end Architecture',
          description:
            'Fast, responsive interfaces with strong typographic discipline, built with modular components and real-world usability.',
          stack: 'React · TypeScript · Next.js · Vite · Tailwind CSS',
        },
        {
          index: '02.',
          title: 'Back-end & API Engineering',
          description:
            'Reliable integrations, clean data modeling, and scalable architectures built for security and low latency.',
          stack: 'Node.js · PostgreSQL · Supabase · REST APIs · RLS',
        },
        {
          index: '03.',
          title: 'Product, UX & Delivery',
          description:
            'From prototype to continuous cloud deployment, combining web performance, technical SEO, and outcome-driven execution.',
          stack: 'Design Systems · Vercel · Technical SEO · Web Performance',
        },
      ],
    },
    experience: {
      eyebrow: 'Background',
      heading: 'Experience & Education',
      subtitle:
        'Key engineering roles, product deliveries, and academic credentials aligned with my resume.',
      filterAll: 'All',
      filterWork: 'Experience',
      filterEducation: 'Education & Certifications',
      typeWork: 'Experience',
      typeEducation: 'Education',
      typeCertification: 'Certification',
      currentLabel: 'Present',
      openFullResume: 'View full PDF resume',
      empty: 'No entries in this category yet.',
    },
    contact: {
      eyebrow: 'Contact',
      heading: "Let's build something solid together",
      subtitle:
        'Send the details of your project, technical consulting request, or role opportunity — messages go straight to my inbox.',
      directEmail: 'Direct email',
      copy: 'Copy',
      copied: 'Copied',
      whatsapp: 'WhatsApp',
      chatNow: 'Message',
      resumePdf: 'PDF Resume',
      openPdf: 'Open PDF',
      basedIn: 'Based in',
      remoteNote: 'Available for remote work across Brazil and worldwide.',
      whatsappPrefill: (firstName: string) =>
        `Hi ${firstName}, I came across your Lanc Studio portfolio and would like to discuss a project.`,
      successTitle: 'Message received',
      successDesc:
        'Thanks for reaching out! Your message has been safely logged and I will reply to your email shortly.',
      sendAnother: 'Send another message',
      chatWhatsapp: 'Message on WhatsApp',
      nameLabel: 'Your name',
      namePlaceholder: 'How should I address you?',
      emailLabel: 'Your email',
      emailPlaceholder: 'you@company.com',
      subjectLabel: 'Topic',
      projectTypes: ['New Project', 'Consulting', 'Job / Partnership', 'Other'],
      messageLabel: 'Message details',
      messagePlaceholder: 'Share scope, goals, timeline, or role details...',
      openMailApp: 'Or open in your email client',
      submit: 'Send Message',
      sending: 'Sending...',
      genericError: 'Could not send your message right now. Please try again.',
    },
    resumeViewer: {
      backToPortfolio: 'Back to Portfolio',
      updatedOn: 'Updated',
      recent: 'Recently',
      copyLink: 'Copy link',
      linkCopied: 'Link copied',
      online: 'Open PDF',
      downloadPdf: 'Download PDF',
      autoVersion: 'Auto-generated profile version',
      enFallbackNote: 'Showing Portuguese PDF (English PDF not uploaded yet)',
      expand: 'Expand',
      reduce: 'Compact',
      manage: 'Manage',
      loadingPdf: 'Loading PDF document...',
      noPdfTitle: 'No PDF configured',
      noPdfDesc:
        'Upload your PDF file or provide a public link inside the Resume section of the Admin panel.',
      configureAdmin: 'Configure in Admin',
      mobileFallbackBefore:
        'If your mobile browser does not render the embedded PDF above, use',
      mobileFallbackOr: 'or',
      hiddenTitle: 'Resume temporarily unavailable',
      hiddenDesc:
        'The resume document is currently hidden from public view. Please reach out directly if you need professional details.',
      hiddenAdminBanner:
        'Admin Preview: resume is currently hidden across the public site. Re-enable it anytime in Admin → Resume.',
    },
    footer: {
      resume: 'Resume',
      terms: 'Terms of Use',
      privacy: 'Privacy',
      admin: 'Admin',
      whatsappPrefill: (firstName: string) =>
        `Hi ${firstName}, I saw your Lanc Studio portfolio.`,
    },
    seo: {
      defaultTitle: (name: string) =>
        `Lanc Studio — ${name} | Fullstack Developer`,
      defaultDesc:
        'Portfolio of Luiz Carvalho (Lanc Studio), Fullstack Developer specializing in React, TypeScript, and Node.js. Explore case studies, experience, PDF resume, and contact.',
      caseStudyTitle: (projectName: string) =>
        `${projectName} — Case Study | Lanc Studio`,
      caseStudyDesc: (desc: string, author: string) =>
        `${desc} Full engineering case study built by ${author}.`,
      notFoundTitle: 'Project not found | Lanc Studio',
      resumeDesc: (name: string) =>
        `View or download the professional PDF resume of ${name} directly on Lanc Studio.`,
      adminTitle: 'Admin Panel | Lanc Studio',
      termsTitle: 'Terms of Use | Lanc Studio',
      privacyTitle: 'Privacy Policy | Lanc Studio',
    },
  },
} as const;

export function getLocalizedProfile(profile: Profile, lang: Language) {
  if (lang === 'en') {
    return {
      ...profile,
      title: profile.titleEn?.trim() || profile.title,
      subtitle: profile.subtitleEn?.trim() || profile.subtitle,
      bio: profile.bioEn?.trim() || profile.bio,
      footerNote: profile.footerNoteEn?.trim() || profile.footerNote || '',
    };
  }
  return {
    ...profile,
    footerNote: profile.footerNote?.trim() || '',
  };
}

export function getLocalizedProject(project: Project, lang: Language) {
  if (lang === 'en') {
    return {
      ...project,
      description: project.descriptionEn?.trim() || project.description,
      category: project.categoryEn?.trim() || project.category,
      role: project.roleEn?.trim() || project.role,
      challenge: project.challengeEn?.trim() || project.challenge,
      solution: project.solutionEn?.trim() || project.solution,
      architecture: project.architectureEn?.trim() || project.architecture,
      results: project.resultsEn?.trim() || project.results,
    };
  }
  return project;
}

export function getLocalizedExperience(exp: Experience, lang: Language) {
  if (lang === 'en') {
    return {
      ...exp,
      role: exp.roleEn?.trim() || exp.role,
      period: exp.periodEn?.trim() || exp.period,
      description: exp.descriptionEn?.trim() || exp.description,
      highlights:
        exp.highlightsEn && exp.highlightsEn.length > 0
          ? exp.highlightsEn
          : exp.highlights || [],
    };
  }
  return {
    ...exp,
    highlights: exp.highlights || [],
  };
}

export function getLocalizedResumeMeta(resume: ResumeConfig, lang: Language) {
  if (lang === 'en') {
    return {
      title: resume.titleEn?.trim() || resume.title,
      subtitle: resume.subtitleEn?.trim() || resume.subtitle,
    };
  }
  return {
    title: resume.title,
    subtitle: resume.subtitle,
  };
}
