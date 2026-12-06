import { NextRequest, NextResponse } from 'next/server';
import { createClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { requireAdminUser } from '@/lib/supabase/auth-guard';
import {
  MAX_MEDIA_UPLOAD_BYTES,
  validateMediaCompletePayload,
  validateMediaUpload,
} from '@/lib/security/validation';

/**
 * Verifies a directly uploaded Supabase Storage object on the server before
 * registering it in `media_assets`: fetches leading header bytes, validates
 * extension + MIME + magic bytes (blocking disguised SVG payloads), and removes
 * invalid objects immediately.
 */
export async function POST(req: NextRequest) {
  const auth = await requireAdminUser({ write: true });
  if (!auth.authorized) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  try {
    const rawBody = await req.json().catch(() => null);
    const validation = validateMediaCompletePayload(rawBody);
    if (!validation.ok) {
      return NextResponse.json(
        { message: validation.message, fields: validation.fields },
        { status: 400 }
      );
    }

    if (!isSupabaseServerConfigured()) {
      return NextResponse.json(
        { message: 'Supabase Storage is not configured.' },
        { status: 503 }
      );
    }

    const { storagePath, fileName, mimeType, sizeBytes } = validation.data;
    const supabase = await createClient();

    const { data: readSignData, error: readSignErr } = await supabase.storage
      .from('portfolio-media')
      .createSignedUrl(storagePath, 60);

    if (readSignErr || !readSignData?.signedUrl) {
      return NextResponse.json(
        { message: readSignErr?.message || 'Uploaded object could not be located for verification.' },
        { status: 400 }
      );
    }

    const headRes = await fetch(readSignData.signedUrl, {
      headers: { Range: 'bytes=0-511' },
      cache: 'no-store',
    });

    if (!headRes.ok) {
      return NextResponse.json(
        { message: 'Uploaded object could not be read for signature verification.' },
        { status: 400 }
      );
    }

    const remoteContentType = (headRes.headers.get('content-type') || '').toLowerCase();
    if (
      remoteContentType &&
      (remoteContentType.includes('svg') ||
        remoteContentType.includes('html') ||
        remoteContentType.includes('javascript'))
    ) {
      await supabase.storage.from('portfolio-media').remove([storagePath]);
      return NextResponse.json(
        { message: 'Disallowed remote MIME type detected and uploaded object was removed.' },
        { status: 400 }
      );
    }

    const contentRange = headRes.headers.get('content-range');
    const contentLengthHeader = headRes.headers.get('content-length');
    const totalMatch = contentRange?.match(/\/(\d+)$/);
    const reportedTotal = totalMatch
      ? Number(totalMatch[1])
      : contentLengthHeader
        ? Number(contentLengthHeader)
        : sizeBytes;
    if (!Number.isFinite(reportedTotal) || reportedTotal <= 0 || reportedTotal > MAX_MEDIA_UPLOAD_BYTES) {
      await supabase.storage.from('portfolio-media').remove([storagePath]);
      return NextResponse.json(
        { message: 'Uploaded object size violates policy limits and was removed.' },
        { status: 400 }
      );
    }

    const headerBytes = new Uint8Array(await headRes.arrayBuffer()).subarray(0, 512);
    const mediaCheck = validateMediaUpload(fileName, mimeType, headerBytes);
    if (!mediaCheck.ok) {
      await supabase.storage.from('portfolio-media').remove([storagePath]);
      return NextResponse.json(
        { message: `${mediaCheck.message} Uploaded object was removed.` },
        { status: 400 }
      );
    }

    const { data: urlData } = supabase.storage
      .from('portfolio-media')
      .getPublicUrl(storagePath);

    const publicUrl = urlData.publicUrl;

    const { data: assetRecord, error: dbError } = await supabase
      .from('media_assets')
      .insert({
        filename: fileName,
        storage_path: storagePath,
        public_url: publicUrl,
        size_bytes: reportedTotal,
        mime_type: mimeType,
      })
      .select()
      .single();

    if (dbError) {
      return NextResponse.json({
        data: {
          filename: fileName,
          public_url: publicUrl,
          storage_path: storagePath,
          size_bytes: reportedTotal,
          mime_type: mimeType,
        },
      });
    }

    return NextResponse.json({ data: assetRecord });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error completing signed upload verification';
    return NextResponse.json({ message: msg }, { status: 500 });
  }
}
