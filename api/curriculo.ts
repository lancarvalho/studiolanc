interface RuntimeEnv {
  VITE_SUPABASE_URL?: string;
  SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  SUPABASE_ANON_KEY?: string;
}

interface NodeLikeRequest {
  method?: string;
  url?: string;
  headers?: Record<string, string | string[] | undefined>;
}

interface NodeLikeResponse {
  statusCode: number;
  setHeader: (name: string, value: string) => void;
  end: (chunk?: string | Uint8Array) => void;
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

function sendText(res: NodeLikeResponse, status: number, message: string): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(message);
}

export default async function handler(
  req: NodeLikeRequest,
  res: NodeLikeResponse
): Promise<void> {
  try {
    const method = (req.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      sendText(res, 405, 'Método não permitido.');
      return;
    }

    const env = getRuntimeEnv();
    const rawSupabaseUrl = (env.VITE_SUPABASE_URL || env.SUPABASE_URL || '').trim();
    const supabaseAnonKey = (env.VITE_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || '').trim();

    if (!rawSupabaseUrl || !supabaseAnonKey) {
      sendText(res, 500, 'Configuração do Supabase ausente no servidor.');
      return;
    }

    let supabaseOrigin: string;
    try {
      const parsed = new URL(rawSupabaseUrl);
      if (parsed.protocol !== 'https:') {
        sendText(res, 500, 'Configuração inválida do Supabase.');
        return;
      }
      supabaseOrigin = parsed.origin;
    } catch {
      sendText(res, 500, 'Configuração inválida do Supabase.');
      return;
    }

    const rawHost = req.headers?.host;
    const host = Array.isArray(rawHost) ? rawHost[0] : rawHost || 'studiolanc.vercel.app';
    const reqUrl = new URL(req.url || '/api/curriculo', `https://${host}`);
    const requestedSlug = (reqUrl.searchParams.get('slug') || '').trim().toLowerCase();
    const forceDownload = reqUrl.searchParams.get('download') === '1';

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
      sendText(res, 502, 'Não foi possível localizar o currículo no banco.');
      return;
    }

    const rows = (await metaResponse.json()) as ResumeSettingsRow[];
    const record = Array.isArray(rows) ? rows[0] : undefined;

    if (!record) {
      sendText(res, 404, 'Currículo não encontrado.');
      return;
    }

    const activeSlug = (record.slug || 'curriculo').trim().toLowerCase();
    if (
      requestedSlug &&
      requestedSlug !== activeSlug &&
      requestedSlug !== 'curriculo' &&
      requestedSlug !== 'cv'
    ) {
      sendText(res, 404, 'Documento não encontrado.');
      return;
    }

    const storagePath = (record.storage_path || '').trim();
    if (!isValidStoragePath(storagePath)) {
      sendText(res, 404, 'Nenhum arquivo PDF hospedado no momento.');
      return;
    }

    const storageUrl = `${supabaseOrigin}/storage/v1/object/public/resumes/${storagePath}`;
    const pdfResponse = await fetch(storageUrl);

    if (!pdfResponse.ok) {
      sendText(res, 404, 'Arquivo PDF indisponível no armazenamento.');
      return;
    }

    const pdfBytes = new Uint8Array(await pdfResponse.arrayBuffer());
    const safeFileName = sanitizePdfFilename(record.file_name);
    const disposition = forceDownload ? 'attachment' : 'inline';

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `${disposition}; filename="${safeFileName}"`);
    res.setHeader('Content-Length', String(pdfBytes.byteLength));
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    if (method === 'HEAD') {
      res.end();
      return;
    }

    res.end(pdfBytes);
  } catch (err) {
    console.error('Erro ao servir currículo PDF:', err);
    sendText(res, 500, 'Erro temporário ao carregar o arquivo PDF.');
  }
}
