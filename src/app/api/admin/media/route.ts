import { NextRequest, NextResponse } from 'next/server';
import { createClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { requireAdminUser } from '@/lib/supabase/auth-guard';
import { validateMediaDeletePath, validateMediaUpload } from '@/lib/security/validation';

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.authorized) return NextResponse.json({ message: auth.message }, { status: auth.status });

  // List existing built-in assets as base media library
  const builtInAssets = [
    { id: 'm-1', filename: 'profile.jpg', public_url: '/Img/profile.jpg', storage_path: 'local/profile.jpg' },
    { id: 'm-2', filename: 'image copy.png', public_url: '/Img/image copy.png', storage_path: 'local/growfet.png' },
    { id: 'm-3', filename: 'image.png', public_url: '/Img/image.png', storage_path: 'local/rashet-etr.png' },
    { id: 'm-4', filename: 'image copy 2.png', public_url: '/Img/image copy 2.png', storage_path: 'local/growfet-tech.png' },
    { id: 'm-5', filename: 'luxe-ecommerce.png', public_url: '/Img/luxe-ecommerce.png', storage_path: 'local/luxe.png' },
    { id: 'm-6', filename: '4.png', public_url: '/Img/4.png', storage_path: 'local/aetheria.png' },
    { id: 'm-7', filename: 'fake.png', public_url: '/Img/fake.png', storage_path: 'local/apex.png' },
    { id: 'm-8', filename: 'Dash.png', public_url: '/Img/Dash.png', storage_path: 'local/nexus.png' },
    { id: 'm-9', filename: 'we.png', public_url: '/Img/we.png', storage_path: 'local/nimbus.png' },
  ];

  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({ data: builtInAssets });
  }

  try {
    const supabase = await createClient();
    const { data: dbAssets, error } = await supabase
      .from('media_assets')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ data: builtInAssets });
    }

    return NextResponse.json({ data: [...(dbAssets || []), ...builtInAssets] });
  } catch {
    return NextResponse.json({ data: builtInAssets });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.authorized) return NextResponse.json({ message: auth.message }, { status: auth.status });

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ message: 'No file uploaded' }, { status: 400 });
    }

    // Validate size (max 8MB)
    const MAX_SIZE = 8 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ message: 'File size exceeds maximum 8MB limit' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Enforce combined extension allow-list, MIME allow-list, and magic-byte signature verification
    const mediaCheck = validateMediaUpload(file.name, file.type, buffer);
    if (!mediaCheck.ok) {
      return NextResponse.json({ message: mediaCheck.message }, { status: 400 });
    }

    const timestamp = Date.now();
    const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const storagePath = `uploads/${timestamp}_${cleanName}`;

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json({
        data: {
          id: `local-${timestamp}`,
          filename: file.name,
          storage_path: storagePath,
          public_url: `/Img/${cleanName}`,
          size_bytes: file.size,
          mime_type: file.type,
        },
        message: 'Uploaded in preview mode. Configure Supabase Storage bucket for permanent cloud CDN hosting.',
      });
    }

    const supabase = await createClient();

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('portfolio-media')
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json({ message: uploadError.message }, { status: 500 });
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('portfolio-media')
      .getPublicUrl(storagePath);

    const publicUrl = urlData.publicUrl;

    // Record in media_assets table
    const { data: assetRecord, error: dbError } = await supabase
      .from('media_assets')
      .insert({
        filename: file.name,
        storage_path: storagePath,
        public_url: publicUrl,
        size_bytes: file.size,
        mime_type: file.type,
      })
      .select()
      .single();

    if (dbError) {
      return NextResponse.json({
        data: {
          filename: file.name,
          public_url: publicUrl,
          storage_path: storagePath,
        },
      });
    }

    return NextResponse.json({ data: assetRecord });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Upload processing error';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.authorized) return NextResponse.json({ message: auth.message }, { status: auth.status });

  try {
    const rawBody = await req.json().catch(() => null);
    const id = rawBody && typeof rawBody === 'object' ? (rawBody as { id?: unknown }).id : undefined;
    if (!id || (typeof id !== 'string' && typeof id !== 'number')) {
      return NextResponse.json({ message: 'Missing media asset ID' }, { status: 400 });
    }

    const pathValidation = validateMediaDeletePath(
      (rawBody as { storage_path?: unknown }).storage_path
    );
    if (!pathValidation.ok) {
      return NextResponse.json({ message: pathValidation.message }, { status: 400 });
    }

    const storagePath = pathValidation.data;

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json({ success: true, id });
    }

    const supabase = await createClient();

    if (storagePath && !storagePath.startsWith('local/')) {
      await supabase.storage.from('portfolio-media').remove([storagePath]);
    }

    await supabase.from('media_assets').delete().eq('id', id);

    return NextResponse.json({ success: true, id });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error deleting media asset';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}
