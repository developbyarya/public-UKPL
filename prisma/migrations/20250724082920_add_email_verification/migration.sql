-- AlterTable
ALTER TABLE "Participant" ADD COLUMN     "email_verification_status" "VerificationStatus" NOT NULL DEFAULT 'UNVERIFIED';
