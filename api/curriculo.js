'use strict';

function sanitizePdfFilename(raw) {
  const cleaned = String(raw || 'Curriculo.pdf')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 80);

  if (!cleaned) return 'Curriculo.pdf';
  return cleaned.toLowerCase().endsWith('.pdf') ? cleaned : `${cleaned}.pdf`;
}

function isValidStoragePath(path) {
  if (!path || path.includes('..') || path.includes('\\')) return false;
  return /^curriculo\/[a-zA-Z0-9._-]+\.pdf$/i.test(path);
}

function sendText(res, status, message) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(message);
}

module.exports = async function handler(req, res) {
  try {
    const method = String(req.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      sendText(res, 405, 'Método não permitido.');
      return;
    }

    const rawSupabaseUrl = String(
      process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || ''
    ).trim();
    const supabaseAnonKey = String(
      process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || ''
    ).trim();

    if (!rawSupabaseUrl || !supabaseAnonKey) {
      sendText(res, 500, 'Configuração do Supabase ausente no servidor.');
      return;
    }

    let supabaseOrigin;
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

    const rawHost = req.headers && req.headers.host;
    const host = Array.isArray(rawHost) ? rawHost[0] : rawHost || 'studiolanc.vercel.app';
    const reqUrl = new URL(req.url || '/api/curriculo', `https://${host}`);
    const requestedSlug = String(reqUrl.searchParams.get('slug') || '')
      .trim()
      .toLowerCase();
    const requestedLang = String(reqUrl.searchParams.get('lang') || '')
      .trim()
      .toLowerCase();
    const forceDownload = reqUrl.searchParams.get('download') === '1';

    const metaResponse = await fetch(
      `${supabaseOrigin}/rest/v1/resume_settings?id=eq.main&select=*`,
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

    const rows = await metaResponse.json();
    const record = Array.isArray(rows) ? rows[0] : null;

    if (!record) {
      sendText(res, 404, 'Currículo não encontrado.');
      return;
    }

    const activeSlug = String(record.slug || 'curriculo').trim().toLowerCase();
    if (
      requestedSlug &&
      requestedSlug !== activeSlug &&
      requestedSlug !== 'curriculo' &&
      requestedSlug !== 'cv' &&
      requestedSlug !== 'resume'
    ) {
      sendText(res, 404, 'Documento não encontrado.');
      return;
    }

    const enPath = String(record.storage_path_en || '').trim();
    const ptPath = String(record.storage_path || '').trim();
    const useEnFile = requestedLang === 'en' && isValidStoragePath(enPath);
    const storagePath = useEnFile ? enPath : ptPath;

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

    const pdfBuffer = Buffer.from(await pdfResponse.arrayBuffer());
    const safeFileName = sanitizePdfFilename(
      useEnFile ? record.file_name_en || record.file_name : record.file_name
    );
    const disposition = forceDownload ? 'attachment' : 'inline';

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `${disposition}; filename="${safeFileName}"`);
    res.setHeader('Content-Length', String(pdfBuffer.length));
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    if (method === 'HEAD') {
      res.end();
      return;
    }

    res.end(pdfBuffer);
  } catch (err) {
    console.error('Erro ao servir currículo PDF:', err);
    sendText(res, 500, 'Erro temporário ao carregar o arquivo PDF.');
  }
};
