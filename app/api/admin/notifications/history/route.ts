import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/require-user';

export async function GET() {
  const admin = await requireAdmin();
  if ('error' in admin) return admin.error;

  // Ambil notif tipe ADMIN_BROADCAST dan PROMO_SUGGESTION
  const raw = await prisma.notification.findMany({
    where: {
      type: { in: ['ADMIN_BROADCAST', 'PROMO_SUGGESTION'] },
    },
    select: {
      id: true,
      title: true,
      message: true,
      imageUrl: true,
      type: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
    distinct: ['title', 'message'],
    take: 50,
  });

  // Untuk setiap broadcast / saran promo, hitung jumlah penerima
  const withCount = await Promise.all(
    raw.map(async (n) => {
      const count = await prisma.notification.count({
        where: {
          type: n.type,
          title: n.title,
          message: n.message,
          createdAt: {
            gte: new Date(n.createdAt.getTime() - 5000),
            lte: new Date(n.createdAt.getTime() + 5000),
          },
        },
      });
      return { ...n, recipientCount: count };
    })
  );

  return Response.json(withCount);
}