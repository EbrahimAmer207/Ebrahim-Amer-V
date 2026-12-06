import { NextRequest, NextResponse } from 'next/server';
import { createClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { requireAdminUser } from '@/lib/supabase/auth-guard';
import { fallbackProjects } from '@/lib/supabase/data';
import { validateProjectUpsertPayload } from '@/lib/security/validation';
import { revalidatePath } from 'next/cache';

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.authorized) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({
      data: fallbackProjects,
      source: 'fallback',
      message: 'Running in local verified data mode (configure .env.local to persist directly to Supabase).',
    });
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('display_order', { ascending: true });

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    return NextResponse.json({ data: data || [] });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to fetch projects';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminUser({ write: true });
  if (!auth.authorized) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  try {
    const rawBody = await req.json().catch(() => null);
    const validation = validateProjectUpsertPayload(rawBody);
    if (!validation.ok) {
      return NextResponse.json(
        { message: validation.message, fields: validation.fields },
        { status: 400 }
      );
    }

    const input = validation.data;
    const cleanSlug = input.slug;

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json({
        data: { ...input, slug: cleanSlug, id: input.id || `proj-${Date.now()}` },
        source: 'preview',
        message: 'Saved in preview mode. To persist permanently, connect your Supabase PostgreSQL project.',
      });
    }

    const supabase = await createClient();

    // Check slug uniqueness if creating new or changing slug
    const { data: existing } = await supabase
      .from('projects')
      .select('id, slug')
      .eq('slug', cleanSlug)
      .maybeSingle();

    if (existing && existing.id !== input.id) {
      return NextResponse.json(
        { message: `A project with slug "${cleanSlug}" already exists. Please choose a unique slug.` },
        { status: 400 }
      );
    }

    const payload = {
      slug: cleanSlug,
      title: input.title,
      category: input.category,
      demo_url: input.demo_url ?? '',
      code_url: input.code_url ?? '',
      is_private_code: input.is_private_code ?? false,
      brand_name_arabic: input.brand_name_arabic ?? '',
      description: input.description,
      long_description: input.long_description ?? input.description,
      tech: input.tech ?? [],
      metrics: input.metrics ?? [],
      story: input.story ?? {},
      challenges: input.challenges ?? [],
      outcomes: input.outcomes ?? [],
      screenshots: input.screenshots ?? [],
      featured: input.featured ?? false,
      is_published: input.is_published ?? true,
      display_order: input.display_order ?? 0,
      updated_at: new Date().toISOString(),
    };

    let result;
    if (input.id && !input.id.startsWith('proj-') && !input.id.startsWith('project-')) {
      // Update existing record
      result = await supabase
        .from('projects')
        .update(payload)
        .eq('id', input.id)
        .select()
        .single();
    } else {
      // Insert new record
      result = await supabase
        .from('projects')
        .insert(payload)
        .select()
        .single();
    }

    if (result.error) {
      return NextResponse.json({ message: result.error.message }, { status: 500 });
    }

    // Revalidate public portfolio pages
    revalidatePath('/');
    revalidatePath(`/projects/${cleanSlug}`);

    return NextResponse.json({ data: result.data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Server error saving project';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}
