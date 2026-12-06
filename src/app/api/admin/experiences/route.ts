import { NextRequest, NextResponse } from 'next/server';
import { createClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { requireAdminUser } from '@/lib/supabase/auth-guard';
import { fallbackExperiences } from '@/lib/supabase/data';
import { validateDeleteIdPayload, validateExperiencePayload } from '@/lib/security/validation';
import { revalidatePath } from 'next/cache';

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.authorized) return NextResponse.json({ message: auth.message }, { status: auth.status });

  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({ data: fallbackExperiences, source: 'fallback' });
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('experiences')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) return NextResponse.json({ message: error.message }, { status: 500 });
    return NextResponse.json({ data: data || [] });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error fetching experiences';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminUser({ write: true });
  if (!auth.authorized) return NextResponse.json({ message: auth.message }, { status: auth.status });

  try {
    const rawBody = await req.json().catch(() => null);
    const validation = validateExperiencePayload(rawBody);
    if (!validation.ok) {
      return NextResponse.json(
        { message: validation.message, fields: validation.fields },
        { status: 400 }
      );
    }

    const input = validation.data;

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json({ data: { ...input, id: input.id || `exp-${Date.now()}` }, source: 'preview' });
    }

    const supabase = await createClient();
    const payload = {
      type: input.type,
      title: input.title,
      role_or_degree: input.role_or_degree,
      institution: input.institution,
      date_range: input.date_range,
      description: input.description,
      cert_url: input.cert_url,
      display_order: input.display_order,
      is_visible: input.is_visible,
      updated_at: new Date().toISOString(),
    };

    let result;
    if (input.id && !input.id.startsWith('exp-') && !input.id.startsWith('edu-') && !input.id.startsWith('cert-')) {
      result = await supabase.from('experiences').update(payload).eq('id', input.id).select().single();
    } else {
      result = await supabase.from('experiences').insert(payload).select().single();
    }

    if (result.error) return NextResponse.json({ message: result.error.message }, { status: 500 });

    revalidatePath('/');
    return NextResponse.json({ data: result.data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error saving experience';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminUser({ write: true });
  if (!auth.authorized) return NextResponse.json({ message: auth.message }, { status: auth.status });

  try {
    const rawBody = await req.json().catch(() => null);
    const idCheck = validateDeleteIdPayload(rawBody);
    if (!idCheck.ok) return NextResponse.json({ message: idCheck.message }, { status: 400 });
    const id = idCheck.data;

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json({ success: true, id });
    }

    const supabase = await createClient();
    const { error } = await supabase.from('experiences').delete().eq('id', id);
    if (error) return NextResponse.json({ message: error.message }, { status: 500 });

    revalidatePath('/');
    return NextResponse.json({ success: true, id });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error deleting experience';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}
