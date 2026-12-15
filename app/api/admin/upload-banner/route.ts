import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import { requireAdmin } from '@/lib/auth';

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, message: 'No image file provided.' }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { success: false, message: 'Unsupported image type. Use JPG, PNG, or WebP.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, message: 'Image must be smaller than 5 MB.' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'banners');
    await fs.mkdir(uploadDir, { recursive: true });

    const filename = `banner_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}.${ext}`;
    await fs.writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json({
      success: true,
      url: `/uploads/banners/${filename}`,
    });
  } catch (err: any) {
    if (err.message === 'FORBIDDEN_ADMIN_ONLY' || err.message === 'UNAUTHORIZED') {
      return NextResponse.json({ success: false, message: 'Admin permission required.' }, { status: 403 });
    }
    console.error('Banner upload error:', err);
    return NextResponse.json({ success: false, message: 'Upload failed.' }, { status: 500 });
  }
}
