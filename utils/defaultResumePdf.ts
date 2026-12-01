import { Profile, Project } from '../types';

function escapePdfText(text: string): string {
  // Convert basic accented Portuguese characters to WinAnsi-safe ASCII/octal or clean equivalents for standard Helvetica Type1
  const winAnsiMap: Record<string, string> = {
    'á': '\\341', 'à': '\\340', 'â': '\\342', 'ã': '\\343',
    'Á': '\\301', 'À': '\\300', 'Â': '\\302', 'Ã': '\\303',
    'é': '\\351', 'ê': '\\352', 'É': '\\311', 'Ê': '\\312',
    'í': '\\355', 'Í': '\\315',
    'ó': '\\363', 'ô': '\\364', 'õ': '\\365', 'Ó': '\\323', 'Ô': '\\324', 'Õ': '\\325',
    'ú': '\\372', 'Ú': '\\332',
    'ç': '\\347', 'Ç': '\\307',
    '—': '-', '–': '-', '•': '-', '·': '-',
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
 * Generates a real, standards-compliant PDF 1.4 Blob from the portfolio profile and projects.
 * Used as an immediate, functional embedded PDF preview until a custom PDF is uploaded or linked in Admin.
 */
export function buildDefaultResumePdfBlob(profile: Profile, projects: Project[]): Blob {
  const commands: string[] = [];
  let y = 780;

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

  const drawLine = (x1: number, y1: number, x2: number, y2: number, rgb: [number, number, number] = [0.85, 0.88, 0.92]) => {
    commands.push(`${rgb[0]} ${rgb[1]} ${rgb[2]} RG 0.8 w ${x1} ${y1} m ${x2} ${y2} l S`);
  };

  // Top accent bar
  commands.push(`0.231 0.510 0.965 rg 50 808 495 4 re f`);

  // Header
  drawText(profile.name, 50, y, 24, 'F2', [0.05, 0.08, 0.16]);
  y -= 22;
  drawText(profile.subtitle, 50, y, 12, 'F2', [0.23, 0.51, 0.96]);
  y -= 18;
  const contactLine = [
    profile.email,
    profile.location || 'Brasil',
    profile.githubUrl.replace(/^https?:\/\//, ''),
  ].join('   |   ');
  drawText(contactLine, 50, y, 9.5, 'F1', [0.38, 0.44, 0.54]);

  y -= 16;
  drawLine(50, y, 545, y);

  // Summary
  y -= 26;
  drawText('RESUMO PROFISSIONAL', 50, y, 10, 'F2', [0.23, 0.51, 0.96]);
  y -= 16;
  for (const line of wrapLines(profile.bio, 86)) {
    drawText(line, 50, y, 10.5, 'F1', [0.15, 0.2, 0.28]);
    y -= 15;
  }

  // Core Competencies
  y -= 14;
  drawLine(50, y, 545, y);
  y -= 24;
  drawText('ESPECIALIDADES & TECNOLOGIAS', 50, y, 10, 'F2', [0.23, 0.51, 0.96]);
  y -= 16;
  const skills = [
    'Front-end: React, TypeScript, Next.js, Vite, Tailwind CSS, Design Systems, Acessibilidade',
    'Back-end: Node.js, APIs REST, Arquitetura Escalável, Autenticação, Integrações',
    'Produto & Entrega: UI/UX, Performance Web, SEO / Open Graph, Deploy Contínuo (Vercel)',
  ];
  for (const skill of skills) {
    drawText(`- ${skill}`, 50, y, 10, 'F1', [0.15, 0.2, 0.28]);
    y -= 15;
  }

  // Projects
  y -= 14;
  drawLine(50, y, 545, y);
  y -= 24;
  drawText('PROJETOS EM DESTAQUE', 50, y, 10, 'F2', [0.23, 0.51, 0.96]);
  y -= 18;

  const visibleProjects = projects.slice(0, 7);
  for (const project of visibleProjects) {
    if (y < 95) break;
    const heading = project.year ? `${project.name}  (${project.year})` : project.name;
    drawText(heading, 50, y, 11, 'F2', [0.07, 0.1, 0.18]);
    drawText(project.deployUrl.replace(/^https?:\/\//, ''), 365, y, 9, 'F1', [0.23, 0.51, 0.96]);
    y -= 14;
    for (const line of wrapLines(project.description, 88)) {
      drawText(line, 50, y, 9.5, 'F1', [0.3, 0.36, 0.46]);
      y -= 13;
    }
    y -= 7;
  }

  // Footer note
  drawLine(50, 56, 545, 56);
  drawText(
    'Lanc Studio  |  studiolanc.vercel.app/curriculo  |  Substitua este PDF pelo seu arquivo oficial no Painel Admin',
    50,
    40,
    8.5,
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
