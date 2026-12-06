import { NextRequest, NextResponse } from 'next/server';
import { createClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { requireAdminUser } from '@/lib/supabase/auth-guard';
import {
  DIRECT_UPLOAD_THRESHOLD_BYTES,
  MAX_MEDIA_UPLOAD_BYTES,
  validateMediaDeletePath,
  validateMediaUpload,
} from '@/lib/security/validation';

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.authorized) return NextResponse.json({ message: auth.message }, { status: auth.status });

  // List existing built-in assets as base media library
  const builtInAssets = [
    { id: 'm-1', filename: 'profile.webp', public_url: '/Img/profile.webp', storage_path: 'local/profile.webp' },
    { id: 'm-2', filename: 'growfet.webp', public_url: '/Img/growfet.webp', storage_path: 'local/growfet.webp' },
    { id: 'm-3', filename: 'rashet-etr.webp', public_url: '/Img/rashet-etr.webp', storage_path: 'local/rashet-etr.webp' },
    { id: 'm-4', filename: 'growtech.webp', public_url: '/Img/growtech.webp', storage_path: 'local/growtech.webp' },
    { id: 'm-5', filename: 'luxe-ecommerce.webp', public_url: '/Img/luxe-ecommerce.webp', storage_path: 'local/luxe-ecommerce.webp' },
    { id: 'm-6', filename: 'aetheria-estate.webp', public_url: '/Img/aetheria-estate.webp', storage_path: 'local/aetheria-estate.webp' },
    { id: 'm-7', filename: 'apex-ecommerce.webp', public_url: '/Img/apex-ecommerce.webp', storage_path: 'local/apex-ecommerce.webp' },
    { id: 'm-8', filename: 'nexus-dashboard.webp', public_url: '/Img/nexus-dashboard.webp', storage_path: 'local/nexus-dashboard.webp' },
    { id: 'm-9', filename: 'nimbus-weather.webp', public_url: '/Img/nimbus-weather.webp', storage_path: 'local/nimbus-weather.webp' },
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
  const auth = await requireAdminUser({ write: true });
  if (!auth.authorized) return NextResponse.json({ message: auth.message }, { status: auth.status });

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ message: 'No file uploaded' }, { status: 400 });
    }

    if (file.size > MAX_MEDIA_UPLOAD_BYTES) {
      return NextResponse.json({ message: 'File size exceeds maximum 8MB limit' }, { status: 400 });
    }

    if (file.size > DIRECT_UPLOAD_THRESHOLD_BYTES) {
      return NextResponse.json(
        {
          message: 'Files over 4MB must use signed direct upload via /api/admin/media/sign.',
          useSignedUpload: true,
        },
        { status: 413 }
      );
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
  const auth = await requireAdminUser({ write: true });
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
