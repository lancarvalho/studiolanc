interface RuntimeEnv {
  VITE_SUPABASE_URL?: string;
  SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  SUPABASE_ANON_KEY?: string;
}

interface ResumeSettingsRow {
  slug?: string;
  source_type?: string;
  storage_path?: string;
  file_name?: string;
}

function getRuntimeEnv(): RuntimeEnv {
  const g = globalThis as unknown as { process?: { env?: RuntimeEnv } };
  return g.process?.env ?? {};
}

function sanitizePdfFilename(raw?: string): string {
  const cleaned = (raw || 'Curriculo.pdf')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 80);

  if (!cleaned) return 'Curriculo.pdf';
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

function isValidStoragePath(path: string): boolean {
  if (!path || path.includes('..') || path.includes('\\')) return false;
  return /^curriculo\/[a-zA-Z0-9._-]+\.pdf$/i.test(path);
}

export async function GET(request: Request): Promise<Response> {
  const env = getRuntimeEnv();
  const rawSupabaseUrl = (env.VITE_SUPABASE_URL || env.SUPABASE_URL || '').trim();
  const supabaseAnonKey = (env.VITE_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || '').trim();

  if (!rawSupabaseUrl || !supabaseAnonKey) {
    return new Response('Configuração do Supabase ausente no servidor.', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  let supabaseOrigin: string;
  try {
    const parsed = new URL(rawSupabaseUrl);
    if (parsed.protocol !== 'https:') {
      return new Response('Configuração inválida do Supabase.', { status: 500 });
    }
    supabaseOrigin = parsed.origin;
  } catch {
    return new Response('Configuração inválida do Supabase.', { status: 500 });
  }

  const reqUrl = new URL(request.url);
  const requestedSlug = (reqUrl.searchParams.get('slug') || '').trim().toLowerCase();
  const forceDownload = reqUrl.searchParams.get('download') === '1';

  // Fetch active resume metadata from Supabase REST API
  const metaResponse = await fetch(
    `${supabaseOrigin}/rest/v1/resume_settings?id=eq.main&select=slug,source_type,storage_path,file_name`,
    {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        Accept: 'application/json',
      },
    }
  );

  if (!metaResponse.ok) {
    return new Response('Não foi possível localizar o currículo.', { status: 502 });
  }

  const rows = (await metaResponse.json()) as ResumeSettingsRow[];
  const record = Array.isArray(rows) ? rows[0] : undefined;

  if (!record) {
    return new Response('Currículo não encontrado.', { status: 404 });
  }

  const activeSlug = (record.slug || 'curriculo').trim().toLowerCase();
  if (requestedSlug && requestedSlug !== activeSlug && requestedSlug !== 'curriculo' && requestedSlug !== 'cv') {
    return new Response('Documento não encontrado.', { status: 404 });
  }

  const storagePath = (record.storage_path || '').trim();
  if (!isValidStoragePath(storagePath)) {
    return new Response('Nenhum arquivo PDF hospedado no momento.', { status: 404 });
  }

  // Strictly fetch only from the configured Supabase Storage public bucket
  const storageUrl = `${supabaseOrigin}/storage/v1/object/public/resumes/${storagePath}`;
  const pdfResponse = await fetch(storageUrl);

  if (!pdfResponse.ok) {
    return new Response('Arquivo PDF indisponível no armazenamento.', { status: 404 });
  }

  const pdfBytes = await pdfResponse.arrayBuffer();
  const safeFileName = sanitizePdfFilename(record.file_name);
  const disposition = forceDownload ? 'attachment' : 'inline';

  return new Response(pdfBytes, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${disposition}; filename="${safeFileName}"`,
      'Cache-Control': 'public, max-age=60, s-maxage=300',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
