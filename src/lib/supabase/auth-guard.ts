import { createClient, isSupabaseServerConfigured } from './server';
import type { User } from '@supabase/supabase-js';

export interface AdminAuthResult {
  authorized: boolean;
  status: 200 | 401 | 403 | 503;
  user: User | null;
  message?: string;
}

export interface AdminAuthOptions {
  write?: boolean;
}

/**
 * Prevents untrusted Vercel Preview deployments from mutating production Supabase
 * tables or Storage unless ALLOW_PREVIEW_CMS_WRITES=true is explicitly set.
 */
export function isPreviewWriteBlocked(
  vercelEnv = process.env.VERCEL_ENV,
  allowPreviewWrites = process.env.ALLOW_PREVIEW_CMS_WRITES
): boolean {
  return vercelEnv === 'preview' && allowPreviewWrites !== 'true';
}

export function isUserAdmin(
  user: User | null,
  configuredAdminEmail = process.env.ADMIN_EMAIL
): boolean {
  if (!user) return false;

  // Trust server-controlled app_metadata only (never user-editable user_metadata).
  if (user.app_metadata?.role === 'admin') {
    return true;
  }

  const adminEmail = (configuredAdminEmail || '').trim().toLowerCase();
  const userEmail = (user.email || '').trim().toLowerCase();

  return Boolean(adminEmail && userEmail && userEmail === adminEmail);
}

/**
 * Fail-closed admin verifier for dashboard API handlers.
 * Rejects unconfigured runtimes (503), blocked preview writes (403),
 * unauthenticated requests (401), and non-admins (403).
 */
export async function requireAdminUser(
  options: AdminAuthOptions = {}
): Promise<AdminAuthResult> {
  if (options.write && isPreviewWriteBlocked()) {
    return {
      authorized: false,
      status: 403,
      user: null,
      message: 'Forbidden: CMS write operations are disabled in Preview deployments.',
    };
  }

  if (!isSupabaseServerConfigured()) {
    return {
      authorized: false,
      status: 503,
      user: null,
      message: 'Service unavailable: Admin authentication is not configured.',
    };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return {
        authorized: false,
        status: 401,
        user: null,
        message: 'Unauthorized: Admin authentication required.',
      };
    }

    if (!isUserAdmin(user)) {
      return {
        authorized: false,
        status: 403,
        user,
        message: 'Forbidden: Authenticated user lacks administrator privileges.',
      };
    }

    return { authorized: true, status: 200, user };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Auth verification error';
    return { authorized: false, status: 401, user: null, message: errorMessage };
  }
}
