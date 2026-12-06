import { NextRequest, NextResponse } from 'next/server';
import { createClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { requireAdminUser } from '@/lib/supabase/auth-guard';
import { fallbackAITools } from '@/lib/supabase/data';
import { validateAIToolPayload, validateDeleteIdPayload } from '@/lib/security/validation';
import { revalidatePath } from 'next/cache';

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.authorized) return NextResponse.json({ message: auth.message }, { status: auth.status });

  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({ data: fallbackAITools, source: 'fallback' });
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('ai_tools')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) return NextResponse.json({ message: error.message }, { status: 500 });
    return NextResponse.json({ data: data || [] });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error fetching AI tools';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminUser({ write: true });
  if (!auth.authorized) return NextResponse.json({ message: auth.message }, { status: auth.status });

  try {
    const rawBody = await req.json().catch(() => null);
    const validation = validateAIToolPayload(rawBody);
    if (!validation.ok) {
      return NextResponse.json(
        { message: validation.message, fields: validation.fields },
        { status: 400 }
      );
    }

    const input = validation.data;

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json({ data: { ...input, id: input.id || `ai-${Date.now()}` }, source: 'preview' });
    }

    const supabase = await createClient();
    const payload = {
      name: input.name,
      tag: input.tag,
      summary: input.summary,
      details: input.details,
      icon_name: input.icon_name,
      display_order: input.display_order,
      is_visible: input.is_visible,
      updated_at: new Date().toISOString(),
    };

    let result;
    if (input.id && !input.id.startsWith('ai-')) {
      result = await supabase.from('ai_tools').update(payload).eq('id', input.id).select().single();
    } else {
      result = await supabase.from('ai_tools').insert(payload).select().single();
    }

    if (result.error) return NextResponse.json({ message: result.error.message }, { status: 500 });

    revalidatePath('/');
    return NextResponse.json({ data: result.data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error saving AI tool';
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
    const { error } = await supabase.from('ai_tools').delete().eq('id', id);
    if (error) return NextResponse.json({ message: error.message }, { status: 500 });

    revalidatePath('/');
    return NextResponse.json({ success: true, id });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error deleting AI tool';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}
