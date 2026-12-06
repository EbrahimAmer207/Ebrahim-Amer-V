import { NextRequest, NextResponse } from 'next/server';
import { createClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { requireAdminUser } from '@/lib/supabase/auth-guard';
import { fallbackSkills } from '@/lib/supabase/data';
import { validateDeleteIdPayload, validateSkillPayload } from '@/lib/security/validation';
import { revalidatePath } from 'next/cache';

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.authorized) return NextResponse.json({ message: auth.message }, { status: auth.status });

  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({ data: fallbackSkills, source: 'fallback' });
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('skills')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) return NextResponse.json({ message: error.message }, { status: 500 });
    return NextResponse.json({ data: data || [] });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error fetching skills';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminUser({ write: true });
  if (!auth.authorized) return NextResponse.json({ message: auth.message }, { status: auth.status });

  try {
    const rawBody = await req.json().catch(() => null);
    const validation = validateSkillPayload(rawBody);
    if (!validation.ok) {
      return NextResponse.json(
        { message: validation.message, fields: validation.fields },
        { status: 400 }
      );
    }

    const input = validation.data;

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json({ data: { ...input, id: input.id || `sk-${Date.now()}` }, source: 'preview' });
    }

    const supabase = await createClient();
    const payload = {
      name: input.name,
      category: input.category,
      level: input.level,
      icon: input.icon,
      display_order: input.display_order,
      is_visible: input.is_visible,
      updated_at: new Date().toISOString(),
    };

    let result;
    if (input.id && !input.id.startsWith('sk-')) {
      result = await supabase.from('skills').update(payload).eq('id', input.id).select().single();
    } else {
      result = await supabase.from('skills').insert(payload).select().single();
    }

    if (result.error) return NextResponse.json({ message: result.error.message }, { status: 500 });

    revalidatePath('/');
    return NextResponse.json({ data: result.data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error saving skill';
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
    const { error } = await supabase.from('skills').delete().eq('id', id);
    if (error) return NextResponse.json({ message: error.message }, { status: 500 });

    revalidatePath('/');
    return NextResponse.json({ success: true, id });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error deleting skill';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}
