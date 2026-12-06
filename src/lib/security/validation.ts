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

export const DIRECT_UPLOAD_THRESHOLD_BYTES = 4 * 1024 * 1024;
export const MAX_MEDIA_UPLOAD_BYTES = 8 * 1024 * 1024;

function checkAllowedKeys(
  rawBody: unknown,
  allowedKeys: readonly string[],
  requireNonEmpty = false
): ValidationOutcome<Record<string, unknown>> {
  if (!isPlainObject(rawBody)) {
    return { ok: false, message: 'Invalid JSON object payload.' };
  }

  const allowedSet = new Set(allowedKeys);
  const inputKeys = Object.keys(rawBody);
  const disallowedKeys = inputKeys.filter((k) => !allowedSet.has(k));

  if (disallowedKeys.length > 0) {
    return {
      ok: false,
      message: `Disallowed field(s): ${disallowedKeys.join(', ')}`,
      fields: disallowedKeys,
    };
  }

  if (requireNonEmpty && inputKeys.length === 0) {
    return { ok: false, message: 'No fields provided.' };
  }

  return { ok: true, data: rawBody };
}

function readOptionalId(raw: Record<string, unknown>): ValidationOutcome<string | undefined> {
  if (raw.id === undefined || raw.id === null || raw.id === '') {
    return { ok: true, data: undefined };
  }
  if (typeof raw.id !== 'string' || raw.id.length > 128 || /[\s/\\]/.test(raw.id)) {
    return { ok: false, message: 'Invalid record ID.' };
  }
  return { ok: true, data: raw.id.trim() };
}

function readStringField(
  raw: Record<string, unknown>,
  key: string,
  options: { required?: boolean; maxLength?: number; defaultValue?: string } = {}
): ValidationOutcome<string> {
  const { required = false, maxLength = 2000, defaultValue = '' } = options;
  const val = raw[key];

  if (val === undefined || val === null) {
    if (required) return { ok: false, message: `Field "${key}" is required.` };
    return { ok: true, data: defaultValue };
  }

  if (typeof val !== 'string' || val.length > maxLength) {
    return { ok: false, message: `Invalid value for ${key}.` };
  }

  const trimmed = val.trim();
  if (required && !trimmed) {
    return { ok: false, message: `Field "${key}" cannot be empty.` };
  }

  return { ok: true, data: trimmed };
}

function readBooleanField(
  raw: Record<string, unknown>,
  key: string,
  defaultValue: boolean
): ValidationOutcome<boolean> {
  if (raw[key] === undefined) return { ok: true, data: defaultValue };
  if (typeof raw[key] !== 'boolean') {
    return { ok: false, message: `Expected boolean for ${key}.` };
  }
  return { ok: true, data: raw[key] };
}

function readIntegerField(
  raw: Record<string, unknown>,
  key: string,
  defaultValue = 0,
  min = 0,
  max = 10000
): ValidationOutcome<number> {
  if (raw[key] === undefined) return { ok: true, data: defaultValue };
  const val = raw[key];
  if (typeof val !== 'number' || !Number.isInteger(val) || val < min || val > max) {
    return { ok: false, message: `Invalid integer value for ${key}.` };
  }
  return { ok: true, data: val };
}

function readSafeUrlField(
  raw: Record<string, unknown>,
  key: string,
  defaultValue = '',
  allowEmpty = true,
  maxLength = 1000,
  allowHash = false
): ValidationOutcome<string> {
  if (raw[key] === undefined || raw[key] === null) {
    if (!allowEmpty) return { ok: false, message: `Field "${key}" is required.` };
    return { ok: true, data: defaultValue };
  }
  const val = raw[key];
  if (typeof val !== 'string' || val.length > maxLength) {
    return { ok: false, message: `Invalid or unsafe URL for ${key}.` };
  }
  const trimmed = val.trim();
  if (allowHash && /^#[a-zA-Z][a-zA-Z0-9_-]*$/.test(trimmed)) {
    return { ok: true, data: trimmed };
  }
  if (!isSafePublicUrl(trimmed, allowEmpty)) {
    return { ok: false, message: `Invalid or unsafe URL for ${key}.` };
  }
  return { ok: true, data: trimmed };
}

export interface ProjectUpsertInput extends ProjectPatchInput {
  id?: string;
  slug: string;
  title: string;
  category: string;
  description: string;
}

export function validateProjectUpsertPayload(
  rawBody: unknown
): ValidationOutcome<ProjectUpsertInput> {
  const keyCheck = checkAllowedKeys(rawBody, ['id', ...ALLOWED_PROJECT_PATCH_FIELDS], true);
  if (!keyCheck.ok) return keyCheck;
  const raw = keyCheck.data;

  const idRes = readOptionalId(raw);
  if (!idRes.ok) return idRes;

  const titleRes = readStringField(raw, 'title', { required: true, maxLength: 300 });
  if (!titleRes.ok) return titleRes;

  const rawSlug = readStringField(raw, 'slug', { required: true, maxLength: 200 });
  if (!rawSlug.ok) return rawSlug;
  const cleanSlug = sanitizeSlug(rawSlug.data);
  if (!cleanSlug) return { ok: false, message: 'Invalid project slug.' };

  const descRes = readStringField(raw, 'description', { required: true, maxLength: 2000 });
  if (!descRes.ok) return descRes;

  const patchFields: Record<string, unknown> = { ...raw };
  delete patchFields.id;
  const patchCheck = validateProjectPatchPayload({
    ...patchFields,
    slug: cleanSlug,
    title: titleRes.data,
    description: descRes.data,
    category: typeof raw.category === 'string' && raw.category.trim() ? raw.category : 'Engineering',
    long_description:
      typeof raw.long_description === 'string' && raw.long_description
        ? raw.long_description
        : descRes.data,
  });

  if (!patchCheck.ok) return patchCheck;

  return {
    ok: true,
    data: {
      ...(idRes.data ? { id: idRes.data } : {}),
      ...patchCheck.data,
      slug: cleanSlug,
      title: titleRes.data,
      category: patchCheck.data.category || 'Engineering',
      description: descRes.data,
    },
  };
}

export interface HeroPayloadInput {
  id?: string;
  badge_text: string;
  title_line_1: string;
  title_line_2: string;
  title_line_3: string;
  description: string;
  primary_cta_label: string;
  primary_cta_link: string;
  secondary_cta_label: string;
  secondary_cta_link: string;
  cv_download_url: string;
  cv_download_filename?: string;
  profile_image_url: string;
  proof_metrics: Array<{ value: string; label: string }>;
}

const ALLOWED_HERO_FIELDS = [
  'id',
  'badge_text',
  'title_line_1',
  'title_line_2',
  'title_line_3',
  'description',
  'primary_cta_label',
  'primary_cta_link',
  'secondary_cta_label',
  'secondary_cta_link',
  'cv_download_url',
  'cv_download_filename',
  'profile_image_url',
  'proof_metrics',
] as const;

export function validateHeroPayload(rawBody: unknown): ValidationOutcome<HeroPayloadInput> {
  const keyCheck = checkAllowedKeys(rawBody, ALLOWED_HERO_FIELDS, true);
  if (!keyCheck.ok) return keyCheck;
  const raw = keyCheck.data;

  const idRes = readOptionalId(raw);
  if (!idRes.ok) return idRes;
  const badgeRes = readStringField(raw, 'badge_text', { maxLength: 200 });
  if (!badgeRes.ok) return badgeRes;
  const t1Res = readStringField(raw, 'title_line_1', { required: true, maxLength: 160 });
  if (!t1Res.ok) return t1Res;
  const t2Res = readStringField(raw, 'title_line_2', { maxLength: 160 });
  if (!t2Res.ok) return t2Res;
  const t3Res = readStringField(raw, 'title_line_3', { maxLength: 160 });
  if (!t3Res.ok) return t3Res;
  const descRes = readStringField(raw, 'description', { required: true, maxLength: 2000 });
  if (!descRes.ok) return descRes;
  const pLabel = readStringField(raw, 'primary_cta_label', { maxLength: 120 });
  if (!pLabel.ok) return pLabel;
  const pLink = readSafeUrlField(raw, 'primary_cta_link', '#projects', true, 1000, true);
  if (!pLink.ok) return pLink;
  const sLabel = readStringField(raw, 'secondary_cta_label', { maxLength: 120 });
  if (!sLabel.ok) return sLabel;
  const sLink = readSafeUrlField(raw, 'secondary_cta_link', '#contact', true, 1000, true);
  if (!sLink.ok) return sLink;
  const cvUrl = readSafeUrlField(raw, 'cv_download_url', '/Files/EBRAHIM_ABDELMONEM_CV.pdf', true);
  if (!cvUrl.ok) return cvUrl;
  const cvFilename = readStringField(raw, 'cv_download_filename', { maxLength: 200 });
  if (!cvFilename.ok) return cvFilename;
  const profileImg = readSafeUrlField(raw, 'profile_image_url', '/Img/profile.webp', true);
  if (!profileImg.ok) return profileImg;

  let proofMetrics: Array<{ value: string; label: string }> = [];
  if (raw.proof_metrics !== undefined) {
    if (
      !Array.isArray(raw.proof_metrics) ||
      raw.proof_metrics.length > 10 ||
      !raw.proof_metrics.every(
        (m) =>
          isPlainObject(m) &&
          typeof m.value === 'string' &&
          typeof m.label === 'string' &&
          m.value.length <= 100 &&
          m.label.length <= 160
      )
    ) {
      return { ok: false, message: 'Invalid proof_metrics array.' };
    }
    proofMetrics = raw.proof_metrics.map((m) => ({
      value: (m.value as string).trim(),
      label: (m.label as string).trim(),
    }));
  }

  return {
    ok: true,
    data: {
      ...(idRes.data ? { id: idRes.data } : {}),
      badge_text: badgeRes.data,
      title_line_1: t1Res.data,
      title_line_2: t2Res.data,
      title_line_3: t3Res.data,
      description: descRes.data,
      primary_cta_label: pLabel.data,
      primary_cta_link: pLink.data,
      secondary_cta_label: sLabel.data,
      secondary_cta_link: sLink.data,
      cv_download_url: cvUrl.data,
      ...(cvFilename.data ? { cv_download_filename: cvFilename.data } : {}),
      profile_image_url: profileImg.data,
      proof_metrics: proofMetrics,
    },
  };
}

export interface AboutPayloadInput {
  id?: string;
  tag: string;
  title: string;
  paragraph_1: string;
  paragraph_2: string;
  focus_blocks: Array<{ label: string; text: string }>;
}

const ALLOWED_ABOUT_FIELDS = [
  'id',
  'tag',
  'title',
  'paragraph_1',
  'paragraph_2',
  'focus_blocks',
] as const;

export function validateAboutPayload(rawBody: unknown): ValidationOutcome<AboutPayloadInput> {
  const keyCheck = checkAllowedKeys(rawBody, ALLOWED_ABOUT_FIELDS, true);
  if (!keyCheck.ok) return keyCheck;
  const raw = keyCheck.data;

  const idRes = readOptionalId(raw);
  if (!idRes.ok) return idRes;
  const tagRes = readStringField(raw, 'tag', { maxLength: 160 });
  if (!tagRes.ok) return tagRes;
  const titleRes = readStringField(raw, 'title', { required: true, maxLength: 300 });
  if (!titleRes.ok) return titleRes;
  const p1Res = readStringField(raw, 'paragraph_1', { required: true, maxLength: 4000 });
  if (!p1Res.ok) return p1Res;
  const p2Res = readStringField(raw, 'paragraph_2', { maxLength: 4000 });
  if (!p2Res.ok) return p2Res;

  let focusBlocks: Array<{ label: string; text: string }> = [];
  if (raw.focus_blocks !== undefined) {
    if (
      !Array.isArray(raw.focus_blocks) ||
      raw.focus_blocks.length > 10 ||
      !raw.focus_blocks.every(
        (b) =>
          isPlainObject(b) &&
          typeof b.label === 'string' &&
          typeof b.text === 'string' &&
          b.label.length <= 160 &&
          b.text.length <= 1000
      )
    ) {
      return { ok: false, message: 'Invalid focus_blocks array.' };
    }
    focusBlocks = raw.focus_blocks.map((b) => ({
      label: (b.label as string).trim(),
      text: (b.text as string).trim(),
    }));
  }

  return {
    ok: true,
    data: {
      ...(idRes.data ? { id: idRes.data } : {}),
      tag: tagRes.data,
      title: titleRes.data,
      paragraph_1: p1Res.data,
      paragraph_2: p2Res.data,
      focus_blocks: focusBlocks,
    },
  };
}

export interface SiteSettingsPayloadInput {
  id?: string;
  email: string;
  phone: string;
  location: string;
  linkedin_url: string;
  github_url: string;
  site_title: string;
  meta_description: string;
}

const ALLOWED_SETTINGS_FIELDS = [
  'id',
  'email',
  'phone',
  'location',
  'linkedin_url',
  'github_url',
  'site_title',
  'meta_description',
] as const;

export function validateSettingsPayload(
  rawBody: unknown
): ValidationOutcome<SiteSettingsPayloadInput> {
  const keyCheck = checkAllowedKeys(rawBody, ALLOWED_SETTINGS_FIELDS, true);
  if (!keyCheck.ok) return keyCheck;
  const raw = keyCheck.data;

  const idRes = readOptionalId(raw);
  if (!idRes.ok) return idRes;
  const emailRes = readStringField(raw, 'email', { required: true, maxLength: 160 });
  if (!emailRes.ok) return emailRes;
  const phoneRes = readStringField(raw, 'phone', { maxLength: 60 });
  if (!phoneRes.ok) return phoneRes;
  const locationRes = readStringField(raw, 'location', { maxLength: 200 });
  if (!locationRes.ok) return locationRes;
  const linkedinRes = readSafeUrlField(raw, 'linkedin_url', '', true);
  if (!linkedinRes.ok) return linkedinRes;
  const githubRes = readSafeUrlField(raw, 'github_url', '', true);
  if (!githubRes.ok) return githubRes;
  const titleRes = readStringField(raw, 'site_title', { maxLength: 300 });
  if (!titleRes.ok) return titleRes;
  const metaRes = readStringField(raw, 'meta_description', { maxLength: 500 });
  if (!metaRes.ok) return metaRes;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailRes.data)) {
    return { ok: false, message: 'Invalid contact email format.' };
  }

  return {
    ok: true,
    data: {
      ...(idRes.data ? { id: idRes.data } : {}),
      email: emailRes.data,
      phone: phoneRes.data,
      location: locationRes.data,
      linkedin_url: linkedinRes.data,
      github_url: githubRes.data,
      site_title: titleRes.data,
      meta_description: metaRes.data,
    },
  };
}

export const ALLOWED_SKILL_CATEGORIES = ['languages', 'frontend', 'backend', 'tools', 'ai'] as const;
export const ALLOWED_SKILL_LEVELS = ['Expert', 'Advanced', 'Intermediate'] as const;

export interface SkillPayloadInput {
  id?: string;
  name: string;
  category: (typeof ALLOWED_SKILL_CATEGORIES)[number];
  level: (typeof ALLOWED_SKILL_LEVELS)[number];
  icon: string;
  display_order: number;
  is_visible: boolean;
}

export function validateSkillPayload(rawBody: unknown): ValidationOutcome<SkillPayloadInput> {
  const keyCheck = checkAllowedKeys(
    rawBody,
    ['id', 'name', 'category', 'level', 'icon', 'display_order', 'is_visible'],
    true
  );
  if (!keyCheck.ok) return keyCheck;
  const raw = keyCheck.data;

  const idRes = readOptionalId(raw);
  if (!idRes.ok) return idRes;
  const nameRes = readStringField(raw, 'name', { required: true, maxLength: 120 });
  if (!nameRes.ok) return nameRes;
  const iconRes = readStringField(raw, 'icon', { maxLength: 64 });
  if (!iconRes.ok) return iconRes;
  const orderRes = readIntegerField(raw, 'display_order', 0);
  if (!orderRes.ok) return orderRes;
  const visRes = readBooleanField(raw, 'is_visible', true);
  if (!visRes.ok) return visRes;

  if (
    typeof raw.category !== 'string' ||
    !(ALLOWED_SKILL_CATEGORIES as readonly string[]).includes(raw.category)
  ) {
    return { ok: false, message: 'Invalid skill category.' };
  }

  const levelVal = raw.level === undefined ? 'Advanced' : raw.level;
  if (
    typeof levelVal !== 'string' ||
    !(ALLOWED_SKILL_LEVELS as readonly string[]).includes(levelVal)
  ) {
    return { ok: false, message: 'Invalid skill proficiency level.' };
  }

  return {
    ok: true,
    data: {
      ...(idRes.data ? { id: idRes.data } : {}),
      name: nameRes.data,
      category: raw.category as SkillPayloadInput['category'],
      level: levelVal as SkillPayloadInput['level'],
      icon: iconRes.data,
      display_order: orderRes.data,
      is_visible: visRes.data,
    },
  };
}

export interface AIToolPayloadInput {
  id?: string;
  name: string;
  tag: string;
  summary: string;
  details: string;
  icon_name: string;
  display_order: number;
  is_visible: boolean;
}

export function validateAIToolPayload(rawBody: unknown): ValidationOutcome<AIToolPayloadInput> {
  const keyCheck = checkAllowedKeys(
    rawBody,
    ['id', 'name', 'tag', 'summary', 'details', 'icon_name', 'display_order', 'is_visible'],
    true
  );
  if (!keyCheck.ok) return keyCheck;
  const raw = keyCheck.data;

  const idRes = readOptionalId(raw);
  if (!idRes.ok) return idRes;
  const nameRes = readStringField(raw, 'name', { required: true, maxLength: 160 });
  if (!nameRes.ok) return nameRes;
  const tagRes = readStringField(raw, 'tag', { defaultValue: 'AI Workflow', maxLength: 120 });
  if (!tagRes.ok) return tagRes;
  const summaryRes = readStringField(raw, 'summary', { required: true, maxLength: 1000 });
  if (!summaryRes.ok) return summaryRes;
  const detailsRes = readStringField(raw, 'details', { maxLength: 2000 });
  if (!detailsRes.ok) return detailsRes;
  const iconRes = readStringField(raw, 'icon_name', { defaultValue: 'Terminal', maxLength: 64 });
  if (!iconRes.ok) return iconRes;
  const orderRes = readIntegerField(raw, 'display_order', 0);
  if (!orderRes.ok) return orderRes;
  const visRes = readBooleanField(raw, 'is_visible', true);
  if (!visRes.ok) return visRes;

  if (iconRes.data && !/^[a-zA-Z0-9_-]+$/.test(iconRes.data)) {
    return { ok: false, message: 'Invalid icon_name identifier.' };
  }

  return {
    ok: true,
    data: {
      ...(idRes.data ? { id: idRes.data } : {}),
      name: nameRes.data,
      tag: tagRes.data || 'AI Workflow',
      summary: summaryRes.data,
      details: detailsRes.data || summaryRes.data,
      icon_name: iconRes.data || 'Terminal',
      display_order: orderRes.data,
      is_visible: visRes.data,
    },
  };
}

export const ALLOWED_EXPERIENCE_TYPES = ['experience', 'education', 'certification'] as const;

export interface ExperiencePayloadInput {
  id?: string;
  type: (typeof ALLOWED_EXPERIENCE_TYPES)[number];
  title: string;
  role_or_degree: string;
  institution: string;
  date_range: string;
  description: string;
  cert_url: string;
  display_order: number;
  is_visible: boolean;
}

export function validateExperiencePayload(
  rawBody: unknown
): ValidationOutcome<ExperiencePayloadInput> {
  const keyCheck = checkAllowedKeys(
    rawBody,
    [
      'id',
      'type',
      'title',
      'role_or_degree',
      'institution',
      'date_range',
      'description',
      'cert_url',
      'display_order',
      'is_visible',
    ],
    true
  );
  if (!keyCheck.ok) return keyCheck;
  const raw = keyCheck.data;

  const typeVal = raw.type === undefined ? 'experience' : raw.type;
  if (
    typeof typeVal !== 'string' ||
    !(ALLOWED_EXPERIENCE_TYPES as readonly string[]).includes(typeVal)
  ) {
    return { ok: false, message: 'Invalid experience type.' };
  }

  const idRes = readOptionalId(raw);
  if (!idRes.ok) return idRes;
  const titleRes = readStringField(raw, 'title', { required: true, maxLength: 240 });
  if (!titleRes.ok) return titleRes;
  const roleRes = readStringField(raw, 'role_or_degree', { maxLength: 240 });
  if (!roleRes.ok) return roleRes;
  const instRes = readStringField(raw, 'institution', { maxLength: 240 });
  if (!instRes.ok) return instRes;
  const dateRes = readStringField(raw, 'date_range', { required: true, maxLength: 120 });
  if (!dateRes.ok) return dateRes;
  const descRes = readStringField(raw, 'description', { maxLength: 4000 });
  if (!descRes.ok) return descRes;
  const certRes = readSafeUrlField(raw, 'cert_url', '', true);
  if (!certRes.ok) return certRes;
  const orderRes = readIntegerField(raw, 'display_order', 0);
  if (!orderRes.ok) return orderRes;
  const visRes = readBooleanField(raw, 'is_visible', true);
  if (!visRes.ok) return visRes;

  return {
    ok: true,
    data: {
      ...(idRes.data ? { id: idRes.data } : {}),
      type: typeVal as ExperiencePayloadInput['type'],
      title: titleRes.data,
      role_or_degree: roleRes.data,
      institution: instRes.data,
      date_range: dateRes.data,
      description: descRes.data,
      cert_url: certRes.data,
      display_order: orderRes.data,
      is_visible: visRes.data,
    },
  };
}

export function validateDeleteIdPayload(rawBody: unknown): ValidationOutcome<string> {
  const keyCheck = checkAllowedKeys(rawBody, ['id'], true);
  if (!keyCheck.ok) return keyCheck;
  const rawId = keyCheck.data.id;
  if (typeof rawId === 'number' && Number.isInteger(rawId) && rawId > 0) {
    return { ok: true, data: String(rawId) };
  }
  if (typeof rawId !== 'string' || !rawId.trim() || rawId.length > 128 || /[\s/\\]/.test(rawId)) {
    return { ok: false, message: 'Invalid or missing record ID.' };
  }
  return { ok: true, data: rawId.trim() };
}

export interface MediaSignInput {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  kind: SupportedMediaKind;
  cleanName: string;
}

export function validateMediaSignPayload(rawBody: unknown): ValidationOutcome<MediaSignInput> {
  const keyCheck = checkAllowedKeys(
    rawBody,
    ['fileName', 'mimeType', 'sizeBytes'],
    true
  );
  if (!keyCheck.ok) return keyCheck;
  const raw = keyCheck.data;

  const fileNameRes = readStringField(raw, 'fileName', { required: true, maxLength: 255 });
  const mimeRes = readStringField(raw, 'mimeType', { required: true, maxLength: 120 });
  if (!fileNameRes.ok) return fileNameRes;
  if (!mimeRes.ok) return mimeRes;

  const sizeBytes = raw.sizeBytes;
  if (
    typeof sizeBytes !== 'number' ||
    !Number.isFinite(sizeBytes) ||
    !Number.isInteger(sizeBytes) ||
    sizeBytes <= 0
  ) {
    return { ok: false, message: 'Invalid file size.' };
  }

  if (sizeBytes > MAX_MEDIA_UPLOAD_BYTES) {
    return { ok: false, message: 'File size exceeds maximum 8MB limit.' };
  }

  const lowerName = fileNameRes.data.toLowerCase();
  const normalizedMime = mimeRes.data.toLowerCase().split(';')[0];

  if (lowerName.endsWith('.svg') || normalizedMime.includes('svg')) {
    return {
      ok: false,
      message: 'SVG uploads are prohibited. Allowed types: JPG, JPEG, PNG, WebP, PDF.',
    };
  }

  const lastDot = lowerName.lastIndexOf('.');
  const extension = lastDot >= 0 ? lowerName.slice(lastDot) : '';
  const extKind = EXTENSION_TO_MEDIA_KIND[extension];
  const mimeKind = MIME_TO_MEDIA_KIND[normalizedMime];

  if (!extKind || !mimeKind || extKind !== mimeKind) {
    return {
      ok: false,
      message: 'Invalid or mismatched file extension and MIME type.',
    };
  }

  const cleanName = fileNameRes.data.replace(/[^a-zA-Z0-9.-]/g, '_');
  if (!cleanName || cleanName.includes('..')) {
    return { ok: false, message: 'Invalid filename.' };
  }

  return {
    ok: true,
    data: {
      fileName: fileNameRes.data,
      mimeType: normalizedMime,
      sizeBytes,
      kind: extKind,
      cleanName,
    },
  };
}

export interface MediaCompleteInput {
  storagePath: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export function validateMediaCompletePayload(
  rawBody: unknown
): ValidationOutcome<MediaCompleteInput> {
  const keyCheck = checkAllowedKeys(
    rawBody,
    ['storagePath', 'fileName', 'mimeType', 'sizeBytes'],
    true
  );
  if (!keyCheck.ok) return keyCheck;
  const raw = keyCheck.data;

  const signCheck = validateMediaSignPayload({
    fileName: raw.fileName,
    mimeType: raw.mimeType,
    sizeBytes: raw.sizeBytes,
  });
  if (!signCheck.ok) return signCheck;

  if (
    typeof raw.storagePath !== 'string' ||
    !raw.storagePath.startsWith('uploads/') ||
    raw.storagePath.length <= 'uploads/'.length ||
    raw.storagePath.includes('..') ||
    raw.storagePath.includes('\\') ||
    raw.storagePath.includes('\0')
  ) {
    return { ok: false, message: 'Invalid storage path for uploaded asset.' };
  }

  return {
    ok: true,
    data: {
      storagePath: raw.storagePath,
      fileName: signCheck.data.fileName,
      mimeType: signCheck.data.mimeType,
      sizeBytes: signCheck.data.sizeBytes,
    },
  };
}
