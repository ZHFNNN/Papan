import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { invalidatePropertyListCache } from "@/lib/property-list-cache";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const property = await prisma.property.findUnique({
    where: { id },
    select: { ownerId: true, deletedAt: true },
  });

  if (!property) {
    return NextResponse.json(
      { message: "Properti tidak ditemukan." },
      { status: 404 },
    );
  }

  if (property.ownerId !== session.user.id) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  if (!property.deletedAt) {
    return NextResponse.json(
      { message: "Properti tidak sedang dihapus." },
      { status: 409 },
    );
  }

  const restored = await prisma.property.update({
    where: { id },
    data: { deletedAt: null },
  });
  invalidatePropertyListCache();

  return NextResponse.json({
    message: "Properti berhasil dipulihkan.",
    data: restored,
  });
}
