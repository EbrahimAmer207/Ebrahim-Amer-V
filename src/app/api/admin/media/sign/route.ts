import { NextRequest, NextResponse } from 'next/server';
import { createClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { requireAdminUser } from '@/lib/supabase/auth-guard';
import { validateMediaSignPayload } from '@/lib/security/validation';

/**
 * Issues a short-lived signed upload URL for Supabase Storage (`portfolio-media`)
 * so authenticated admins can upload valid files between 4MB and 8MB directly,
 * bypassing Vercel's 4.5MB serverless function request body limit cleanly.
 */
export async function POST(req: NextRequest) {
  const auth = await requireAdminUser({ write: true });
  if (!auth.authorized) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  try {
    const rawBody = await req.json().catch(() => null);
    const validation = validateMediaSignPayload(rawBody);
    if (!validation.ok) {
      return NextResponse.json(
        { message: validation.message, fields: validation.fields },
        { status: 400 }
      );
    }

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        {
          message:
            'Supabase Storage is not configured. Signed direct uploads require active Supabase Storage.',
        },
        { status: 503 }
      );
    }

    const { cleanName } = validation.data;
    const storagePath = `uploads/${Date.now()}_${cleanName}`;

    const supabase = await createClient();
    const { data, error } = await supabase.storage
      .from('portfolio-media')
      .createSignedUploadUrl(storagePath, { upsert: false });

    if (error || !data?.signedUrl || !data?.token) {
      return NextResponse.json(
        { message: error?.message || 'Failed to issue signed upload URL.' },
        { status: 500 }
      );
    }

    const { data: urlData } = supabase.storage
      .from('portfolio-media')
      .getPublicUrl(storagePath);

    return NextResponse.json({
      data: {
        signedUrl: data.signedUrl,
        token: data.token,
        storagePath,
        publicUrl: urlData.publicUrl,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error creating signed upload URL';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}
