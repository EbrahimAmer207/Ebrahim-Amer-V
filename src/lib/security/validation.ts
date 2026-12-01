export interface ValidationResult<T> {
  ok: true;
  data: T;
}

export interface ValidationFailure {
  ok: false;
  message: string;
  fields?: string[];
}

export type ValidationOutcome<T> = ValidationResult<T> | ValidationFailure;

export const ALLOWED_PROJECT_PATCH_FIELDS = [
  'slug',
  'title',
  'category',
  'demo_url',
  'code_url',
  'is_private_code',
  'brand_name_arabic',
  'description',
  'long_description',
  'tech',
  'metrics',
  'story',
  'challenges',
  'outcomes',
  'screenshots',
  'featured',
  'is_published',
  'display_order',
] as const;

export interface ProjectPatchInput {
  slug?: string;
  title?: string;
  category?: string;
  demo_url?: string;
  code_url?: string;
  is_private_code?: boolean;
  brand_name_arabic?: string | null;
  description?: string;
  long_description?: string;
  tech?: string[];
  metrics?: Array<{ label: string; value: string }>;
  story?: { problem: string; solution: string; result: string };
  challenges?: string[];
  outcomes?: string[];
  screenshots?: Array<{ src: string; caption: string }>;
  featured?: boolean;
  is_published?: boolean;
  display_order?: number;
}

export function isSafePublicUrl(value: string, allowEmpty = true): boolean {
  const trimmed = value.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown, maxItems = 50): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= maxItems &&
    value.every((item) => typeof item === 'string' && item.length <= 2000)
  );
}

/**
 * Validates and builds an explicit allow-listed PATCH payload for project records.
 * Rejects unknown keys to prevent mass assignment against Supabase columns.
 */
export function validateProjectPatchPayload(
  rawBody: unknown
): ValidationOutcome<ProjectPatchInput> {
  if (!isPlainObject(rawBody)) {
    return { ok: false, message: 'Invalid JSON object payload.' };
  }

  const allowedSet = new Set<string>(ALLOWED_PROJECT_PATCH_FIELDS);
  const inputKeys = Object.keys(rawBody);
  const disallowedKeys = inputKeys.filter((k) => !allowedSet.has(k));

  if (disallowedKeys.length > 0) {
    return {
      ok: false,
      message: `Disallowed update field(s): ${disallowedKeys.join(', ')}`,
      fields: disallowedKeys,
    };
  }

  if (inputKeys.length === 0) {
    return { ok: false, message: 'No updatable fields provided.' };
  }

  const cleaned: ProjectPatchInput = {};

  if ('slug' in rawBody) {
    if (typeof rawBody.slug !== 'string' || !sanitizeSlug(rawBody.slug)) {
      return { ok: false, message: 'Invalid slug value.' };
    }
    cleaned.slug = sanitizeSlug(rawBody.slug);
  }

  const requiredStringFields = ['title', 'category', 'description'] as const;
  for (const key of requiredStringFields) {
    if (key in rawBody) {
      const val = rawBody[key];
      if (typeof val !== 'string' || !val.trim() || val.length > 2000) {
        return { ok: false, message: `Invalid value for ${key}.` };
      }
      cleaned[key] = val.trim();
    }
  }

  if ('long_description' in rawBody) {
    if (typeof rawBody.long_description !== 'string' || rawBody.long_description.length > 10000) {
      return { ok: false, message: 'Invalid value for long_description.' };
    }
    cleaned.long_description = rawBody.long_description;
  }

  if ('brand_name_arabic' in rawBody) {
    const val = rawBody.brand_name_arabic;
    if (val !== null && (typeof val !== 'string' || val.length > 200)) {
      return { ok: false, message: 'Invalid value for brand_name_arabic.' };
    }
    cleaned.brand_name_arabic = val;
  }

  for (const urlField of ['demo_url', 'code_url'] as const) {
    if (urlField in rawBody) {
      const val = rawBody[urlField];
      if (typeof val !== 'string' || !isSafePublicUrl(val, true) || val.length > 1000) {
        return { ok: false, message: `Invalid or unsafe URL for ${urlField}.` };
      }
      cleaned[urlField] = val.trim();
    }
  }

  for (const boolField of ['is_private_code', 'featured', 'is_published'] as const) {
    if (boolField in rawBody) {
      if (typeof rawBody[boolField] !== 'boolean') {
        return { ok: false, message: `Expected boolean for ${boolField}.` };
      }
      cleaned[boolField] = rawBody[boolField];
    }
  }

  if ('display_order' in rawBody) {
    const val = rawBody.display_order;
    if (typeof val !== 'number' || !Number.isInteger(val) || val < 0 || val > 10000) {
      return { ok: false, message: 'Invalid display_order integer.' };
    }
    cleaned.display_order = val;
  }

  for (const arrField of ['tech', 'challenges', 'outcomes'] as const) {
    if (arrField in rawBody) {
      if (!isStringArray(rawBody[arrField])) {
        return { ok: false, message: `Invalid string array for ${arrField}.` };
      }
      cleaned[arrField] = rawBody[arrField];
    }
  }

  if ('metrics' in rawBody) {
    const val = rawBody.metrics;
    if (
      !Array.isArray(val) ||
      val.length > 20 ||
      !val.every(
        (m) =>
          isPlainObject(m) &&
          typeof m.label === 'string' &&
          typeof m.value === 'string' &&
          m.label.length <= 200 &&
          m.value.length <= 200
      )
    ) {
      return { ok: false, message: 'Invalid metrics array.' };
    }
    cleaned.metrics = val as Array<{ label: string; value: string }>;
  }

  if ('screenshots' in rawBody) {
    const val = rawBody.screenshots;
    if (
      !Array.isArray(val) ||
      val.length > 20 ||
      !val.every(
        (s) =>
          isPlainObject(s) &&
          typeof s.src === 'string' &&
          isSafePublicUrl(s.src, false) &&
          typeof s.caption === 'string' &&
          s.caption.length <= 500
      )
    ) {
      return { ok: false, message: 'Invalid screenshots array or unsafe screenshot URL.' };
    }
    cleaned.screenshots = val as Array<{ src: string; caption: string }>;
  }

  if ('story' in rawBody) {
    const val = rawBody.story;
    if (
      !isPlainObject(val) ||
      typeof val.problem !== 'string' ||
      typeof val.solution !== 'string' ||
      typeof val.result !== 'string'
    ) {
      return { ok: false, message: 'Invalid story object.' };
    }
    cleaned.story = {
      problem: val.problem,
      solution: val.solution,
      result: val.result,
    };
  }

  return { ok: true, data: cleaned };
}

export type SupportedMediaKind = 'jpeg' | 'png' | 'webp' | 'pdf';

const EXTENSION_TO_MEDIA_KIND: Record<string, SupportedMediaKind> = {
  '.jpg': 'jpeg',
  '.jpeg': 'jpeg',
  '.png': 'png',
  '.webp': 'webp',
  '.pdf': 'pdf',
};

const MIME_TO_MEDIA_KIND: Record<string, SupportedMediaKind> = {
  'image/jpeg': 'jpeg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
};

function matchesMagicBytes(kind: SupportedMediaKind, bytes: Uint8Array): boolean {
  switch (kind) {
    case 'jpeg':
      return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'png':
      return (
        bytes.length >= 8 &&
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47 &&
        bytes[4] === 0x0d &&
        bytes[5] === 0x0a &&
        bytes[6] === 0x1a &&
        bytes[7] === 0x0a
      );
    case 'webp':
      return (
        bytes.length >= 12 &&
        bytes[0] === 0x52 && // R
        bytes[1] === 0x49 && // I
        bytes[2] === 0x46 && // F
        bytes[3] === 0x46 && // F
        bytes[8] === 0x57 && // W
        bytes[9] === 0x45 && // E
        bytes[10] === 0x42 && // B
        bytes[11] === 0x50 // P
      );
    case 'pdf':
      return (
        bytes.length >= 5 &&
        bytes[0] === 0x25 && // %
        bytes[1] === 0x50 && // P
        bytes[2] === 0x44 && // D
        bytes[3] === 0x46 && // F
        bytes[4] === 0x2d // -
      );
  }
}

function containsSvgMarkup(bytes: Uint8Array): boolean {
  const sampleLen = Math.min(bytes.length, 512);
  if (sampleLen === 0) return false;
  const snippet = Buffer.from(bytes.subarray(0, sampleLen))
    .toString('utf8')
    .trimStart()
    .toLowerCase();
  return snippet.includes('<svg');
}

/**
 * Validates uploaded media filename extension, declared MIME type, and leading magic bytes together.
 * Intentionally rejects SVG files and disguised SVG payloads regardless of extension or MIME type.
 */
export function validateMediaUpload(
  fileName: string,
  mimeType: string,
  bytes: Uint8Array
): ValidationOutcome<{ kind: SupportedMediaKind; extension: string }> {
  const lowerName = fileName.trim().toLowerCase();
  const normalizedMime = mimeType.trim().toLowerCase().split(';')[0];

  if (lowerName.endsWith('.svg') || normalizedMime.includes('svg') || containsSvgMarkup(bytes)) {
    return {
      ok: false,
      message: 'SVG uploads are prohibited. Allowed types: JPG, JPEG, PNG, WebP, PDF.',
    };
  }

  const lastDot = lowerName.lastIndexOf('.');
  const extension = lastDot >= 0 ? lowerName.slice(lastDot) : '';
  const extKind = EXTENSION_TO_MEDIA_KIND[extension];
  const mimeKind = MIME_TO_MEDIA_KIND[normalizedMime];

  if (!extKind || !mimeKind) {
    return {
      ok: false,
      message: 'Invalid file format. Allowed formats: JPG, JPEG, PNG, WebP, PDF.',
    };
  }

  if (extKind !== mimeKind) {
    return {
      ok: false,
      message: 'File extension does not match declared MIME type.',
    };
  }

  if (!matchesMagicBytes(extKind, bytes)) {
    return {
      ok: false,
      message: 'File contents do not match the declared file signature.',
    };
  }

  return { ok: true, data: { kind: extKind, extension } };
}

/**
 * Validates optional storage_path for media DELETE requests.
 * Rejects non-string values, null bytes, backslashes, and traversal segments unconditionally.
 */
export function validateMediaDeletePath(
  storagePath: unknown
): ValidationOutcome<string | null> {
  if (storagePath === undefined || storagePath === null || storagePath === '') {
    return { ok: true, data: null };
  }

  if (typeof storagePath !== 'string') {
    return { ok: false, message: 'Invalid storage path type.' };
  }

  if (
    storagePath.includes('..') ||
    storagePath.includes('\\') ||
    storagePath.includes('\0')
  ) {
    return { ok: false, message: 'Invalid storage path.' };
  }

  const isValidUploadsPath =
    storagePath.startsWith('uploads/') && storagePath.length > 'uploads/'.length;
  const isValidLocalPath =
    storagePath.startsWith('local/') && storagePath.length > 'local/'.length;

  if (!isValidUploadsPath && !isValidLocalPath) {
    return { ok: false, message: 'Invalid storage path.' };
  }

  return { ok: true, data: storagePath };
}
