const DB_NAME = 'lanc_studio_files_db';
const STORE_NAME = 'documents';
const RESUME_KEY = 'primary_resume_pdf';

const RESERVED_SLUGS = new Set(['admin', 'login', 'termos', 'privacidade', 'api', 'assets']);

export function sanitizeFriendlySlug(input: string): string {
  const cleaned = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-\s]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (!cleaned || RESERVED_SLUGS.has(cleaned)) {
    return 'curriculo';
  }
  return cleaned;
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function resolveExternalPdfLinks(rawUrl: string): {
  embedUrl: string;
  directUrl: string;
  downloadUrl: string;
  isGoogleDrive: boolean;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { embedUrl: '', directUrl: '', downloadUrl: '', isGoogleDrive: false };
  }

  // Detect Google Drive file links like /file/d/<ID>/view or ?id=<ID>
  const driveMatch =
    trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    trimmed.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);

  if (driveMatch && driveMatch[1]) {
    const fileId = driveMatch[1];
    return {
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      directUrl: `https://drive.google.com/file/d/${fileId}/view`,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
      isGoogleDrive: true,
    };
  }

  // Only allow http(s) or root-relative paths
  const isSafeUrl =
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/');

  if (!isSafeUrl) {
    return { embedUrl: '', directUrl: '', downloadUrl: '', isGoogleDrive: false };
  }

  return {
    embedUrl: trimmed,
    directUrl: trimmed,
    downloadUrl: trimmed,
    isGoogleDrive: false,
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveResumePdfBlob(blob: Blob): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, RESUME_KEY);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function loadResumePdfBlob(): Promise<Blob | null> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(RESUME_KEY);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as Blob) || null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch (err) {
    console.error('Erro ao carregar PDF do IndexedDB:', err);
    return null;
  }
}

export async function deleteResumePdfBlob(): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(RESUME_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch (err) {
    console.error('Erro ao remover PDF do IndexedDB:', err);
  }
}
