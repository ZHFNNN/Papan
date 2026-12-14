import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/require-user';

export async function GET() {
  // Otomatis return 401 jika belum login, 403 jika bukan ADMIN
  const auth = await requireAdmin();
  if ('error' in auth) return auth.error;

  const logs = await prisma.propertyAuditLog.findMany({
    orderBy: { createdAt: 'desc' }, // urut dari yang terbaru
    include: {
      actor: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
    take: 100,
  });

  return NextResponse.json({
    message: 'Riwayat aktivitas properti berhasil diambil.',
    data: logs,
  });
}