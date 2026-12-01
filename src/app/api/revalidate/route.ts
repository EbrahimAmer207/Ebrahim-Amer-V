import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: NextRequest) {
  const expectedSecret = process.env.REVALIDATION_SECRET?.trim();
  if (!expectedSecret) {
    return NextResponse.json(
      { message: 'Revalidation service is not configured.' },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      path?: unknown;
      secret?: unknown;
    };

    const providedSecret =
      request.headers.get('x-revalidation-secret') ||
      (typeof body.secret === 'string' ? body.secret : '');

    if (!providedSecret || !constantTimeEquals(providedSecret, expectedSecret)) {
      return NextResponse.json({ message: 'Unauthorized secret token' }, { status: 401 });
    }

    if (typeof body.path !== 'string' || !body.path.startsWith('/')) {
      return NextResponse.json({ message: 'Invalid path argument' }, { status: 400 });
    }

    revalidatePath(body.path);

    return NextResponse.json({
      revalidated: true,
      path: body.path,
      now: Date.now(),
    });
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown revalidation error';
    return NextResponse.json({ message: errorMessage }, { status: 500 });
  }
}
