-- CreateTable
CREATE TABLE "PropertyAuditLog" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "data" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PropertyAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PropertyAuditLog_createdAt_idx" ON "PropertyAuditLog"("createdAt");

-- CreateIndex
CREATE INDEX "PropertyAuditLog_propertyId_idx" ON "PropertyAuditLog"("propertyId");

-- AddForeignKey
ALTER TABLE "PropertyAuditLog" ADD CONSTRAINT "PropertyAuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
