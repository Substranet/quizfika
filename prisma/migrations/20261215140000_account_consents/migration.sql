-- AlterTable
ALTER TABLE "User" ADD COLUMN "ageConfirmedAt" DATETIME;
ALTER TABLE "User" ADD COLUMN "termsAcceptedAt" DATETIME;
ALTER TABLE "User" ADD COLUMN "termsVersion" TEXT;
ALTER TABLE "User" ADD COLUMN "privacyAckAt" DATETIME;
ALTER TABLE "User" ADD COLUMN "privacyVersion" TEXT;
