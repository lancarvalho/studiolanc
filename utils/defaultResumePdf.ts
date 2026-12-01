import { Experience, Language, Profile, Project } from '../types';
import {
  getLocalizedExperience,
  getLocalizedProfile,
  getLocalizedProject,
} from './i18n';

function escapePdfText(text: string): string {
  const winAnsiMap: Record<string, string> = {
    á: '\\341',
    à: '\\340',
    â: '\\342',
    ã: '\\343',
    Á: '\\301',
    À: '\\300',
    Â: '\\302',
    Ã: '\\303',
    é: '\\351',
    ê: '\\352',
    É: '\\311',
    Ê: '\\312',
    í: '\\355',
    Í: '\\315',
    ó: '\\363',
    ô: '\\364',
    õ: '\\365',
    Ó: '\\323',
    Ô: '\\324',
    Õ: '\\325',
    ú: '\\372',
    Ú: '\\332',
    ç: '\\347',
    Ç: '\\307',
    '—': '-',
    '–': '-',
    '•': '-',
    '·': '-',
  };

  let out = '';
  for (const ch of text) {
    if (ch === '\\') out += '\\\\';
    else if (ch === '(') out += '\\(';
    else if (ch === ')') out += '\\)';
    else if (winAnsiMap[ch]) out += winAnsiMap[ch];
    else if (ch.charCodeAt(0) >= 32 && ch.charCodeAt(0) <= 126) out += ch;
    else out += ' ';
  }
  return out;
}

function wrapLines(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a real, standards-compliant PDF 1.4 Blob from the portfolio profile,
 * experiences, and projects in the active language (PT or EN).
 */
export function buildDefaultResumePdfBlob(
  rawProfile: Profile,
  rawProjects: Project[],
  rawExperiences: Experience[] = [],
  language: Language = 'pt'
): Blob {
  const profile = getLocalizedProfile(rawProfile, language);
  const projects = rawProjects.map((p) => getLocalizedProject(p, language));
  const experiences = rawExperiences.map((e) => getLocalizedExperience(e, language));
  const isEn = language === 'en';

  const commands: string[] = [];
  let y = 784;

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    size: number,
    font: 'F1' | 'F2' = 'F1',
    rgb: [number, number, number] = [0.09, 0.12, 0.18]
  ) => {
    commands.push(
      `BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg 1 0 0 1 ${x} ${yPos} Tm (${escapePdfText(text)}) Tj ET`
    );
  };

  const drawLine = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    rgb: [number, number, number] = [0.85, 0.88, 0.92]
  ) => {
    commands.push(`${rgb[0]} ${rgb[1]} ${rgb[2]} RG 0.8 w ${x1} ${y1} m ${x2} ${y2} l S`);
  };

  // Top accent bar
  commands.push(`0.231 0.510 0.965 rg 50 810 495 4 re f`);

  // Header
  drawText(profile.name, 50, y, 22, 'F2', [0.05, 0.08, 0.16]);
  y -= 20;
  drawText(profile.subtitle, 50, y, 11.5, 'F2', [0.23, 0.51, 0.96]);
  y -= 16;
  const contactLine = [
    profile.email,
    profile.location || (isEn ? 'Brazil' : 'Brasil'),
    profile.githubUrl.replace(/^https?:\/\//, ''),
  ].join('   |   ');
  drawText(contactLine, 50, y, 9, 'F1', [0.38, 0.44, 0.54]);

  y -= 14;
  drawLine(50, y, 545, y);

  // Summary
  y -= 22;
  drawText(isEn ? 'PROFESSIONAL SUMMARY' : 'RESUMO PROFISSIONAL', 50, y, 9.5, 'F2', [0.23, 0.51, 0.96]);
  y -= 15;
  for (const line of wrapLines(profile.bio, 88)) {
    drawText(line, 50, y, 10, 'F1', [0.15, 0.2, 0.28]);
    y -= 14;
  }

  // Experience & Education
  if (experiences.length > 0) {
    y -= 10;
    drawLine(50, y, 545, y);
    y -= 20;
    drawText(
      isEn ? 'EXPERIENCE & EDUCATION' : 'EXPERIÊNCIA & FORMAÇÃO',
      50,
      y,
      9.5,
      'F2',
      [0.23, 0.51, 0.96]
    );
    y -= 16;

    for (const exp of experiences.slice(0, 3)) {
      if (y < 220) break;
      drawText(`${exp.role}  -  ${exp.organization}`, 50, y, 10.5, 'F2', [0.07, 0.1, 0.18]);
      drawText(exp.period, 430, y, 8.8, 'F1', [0.23, 0.51, 0.96]);
      y -= 13;
      for (const line of wrapLines(exp.description, 90).slice(0, 2)) {
        drawText(line, 50, y, 9.2, 'F1', [0.3, 0.36, 0.46]);
        y -= 12.5;
      }
      y -= 5;
    }
  }

  // Core Competencies
  y -= 8;
  drawLine(50, y, 545, y);
  y -= 20;
  drawText(
    isEn ? 'CORE TECHNOLOGIES' : 'ESPECIALIDADES & TECNOLOGIAS',
    50,
    y,
    9.5,
    'F2',
    [0.23, 0.51, 0.96]
  );
  y -= 15;
  const skills = isEn
    ? [
        'Front-end: React, TypeScript, Next.js, Vite, Tailwind CSS, Design Systems, Accessibility',
        'Back-end: Node.js, PostgreSQL, Supabase, REST APIs, Row Level Security (RLS)',
        'Delivery: UI/UX, Technical SEO, Core Web Vitals, Continuous Cloud Deployment (Vercel)',
      ]
    : [
        'Front-end: React, TypeScript, Next.js, Vite, Tailwind CSS, Design Systems, Acessibilidade',
        'Back-end: Node.js, PostgreSQL, Supabase, APIs REST, Row Level Security (RLS)',
        'Produto & Entrega: UI/UX, SEO Técnico, Performance Web, Deploy Contínuo (Vercel)',
      ];
  for (const skill of skills) {
    drawText(`- ${skill}`, 50, y, 9.5, 'F1', [0.15, 0.2, 0.28]);
    y -= 13.5;
  }

  // Projects
  y -= 10;
  drawLine(50, y, 545, y);
  y -= 20;
  drawText(
    isEn ? 'SELECTED PROJECTS' : 'PROJETOS EM DESTAQUE',
    50,
    y,
    9.5,
    'F2',
    [0.23, 0.51, 0.96]
  );
  y -= 16;

  for (const project of projects.slice(0, 5)) {
    if (y < 85) break;
    const heading = project.year ? `${project.name}  (${project.year})` : project.name;
    drawText(heading, 50, y, 10.5, 'F2', [0.07, 0.1, 0.18]);
    drawText(project.deployUrl.replace(/^https?:\/\//, ''), 365, y, 8.8, 'F1', [0.23, 0.51, 0.96]);
    y -= 13;
    for (const line of wrapLines(project.description, 90).slice(0, 2)) {
      drawText(line, 50, y, 9.2, 'F1', [0.3, 0.36, 0.46]);
      y -= 12.5;
    }
    y -= 5;
  }

  // Footer note
  drawLine(50, 54, 545, 54);
  drawText(
    isEn
      ? 'Lanc Studio  |  studiolanc.vercel.app/curriculo  |  Replace this auto-generated PDF in the Admin Panel'
      : 'Lanc Studio  |  studiolanc.vercel.app/curriculo  |  Substitua este PDF pelo seu arquivo oficial no Painel Admin',
    50,
    38,
    8.2,
    'F1',
    [0.45, 0.52, 0.62]
  );

  const streamContent = commands.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}
