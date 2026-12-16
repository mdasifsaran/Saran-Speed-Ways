-- CreateTable
CREATE TABLE "LoginIdentity" (
    "id" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LoginIdentity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LoginIdentity_userId_idx" ON "LoginIdentity"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "LoginIdentity_provider_subject_key" ON "LoginIdentity"("provider", "subject");

-- AddForeignKey
ALTER TABLE "LoginIdentity" ADD CONSTRAINT "LoginIdentity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
