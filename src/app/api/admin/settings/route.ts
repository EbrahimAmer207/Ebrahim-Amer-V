import { NextRequest, NextResponse } from 'next/server';
import { createClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { requireAdminUser } from '@/lib/supabase/auth-guard';
import { fallbackSiteSettings } from '@/lib/supabase/data';
import { validateSettingsPayload } from '@/lib/security/validation';
import { revalidatePath } from 'next/cache';

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.authorized) return NextResponse.json({ message: auth.message }, { status: auth.status });

  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({ data: fallbackSiteSettings, source: 'fallback' });
  }

  try {
    const supabase = await createClient();
    const { data } = await supabase.from('site_settings').select('*').limit(1).maybeSingle();
    return NextResponse.json({ data: data || fallbackSiteSettings });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error fetching site settings';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminUser({ write: true });
  if (!auth.authorized) return NextResponse.json({ message: auth.message }, { status: auth.status });

  try {
    const rawBody = await req.json().catch(() => null);
    const validation = validateSettingsPayload(rawBody);
    if (!validation.ok) {
      return NextResponse.json(
        { message: validation.message, fields: validation.fields },
        { status: 400 }
      );
    }

    const input = validation.data;

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json({ data: input, source: 'preview' });
    }

    const supabase = await createClient();
    const { data: existing } = await supabase.from('site_settings').select('id').limit(1).maybeSingle();

    const payload = {
      email: input.email,
      phone: input.phone,
      location: input.location,
      linkedin_url: input.linkedin_url,
      github_url: input.github_url,
      site_title: input.site_title,
      meta_description: input.meta_description,
      updated_at: new Date().toISOString(),
    };

    let result;
    if (existing?.id) {
      result = await supabase.from('site_settings').update(payload).eq('id', existing.id).select().single();
    } else {
      result = await supabase.from('site_settings').insert(payload).select().single();
    }

    if (result.error) return NextResponse.json({ message: result.error.message }, { status: 500 });

    revalidatePath('/');
    return NextResponse.json({ data: result.data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error updating site settings';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}
