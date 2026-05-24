-- CreateEnum
CREATE TYPE "PermissionLevel" AS ENUM ('ADMIN', 'SUPERADMIN');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('UNVERIFIED', 'PENDING', 'VERIFIED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED', 'EXPIRED');

-- CreateTable
CREATE TABLE "Admin" (
    "admin_id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_has" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "permission_level" "PermissionLevel" NOT NULL DEFAULT 'ADMIN',

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("admin_id")
);

-- CreateTable
CREATE TABLE "Participant" (
    "participant_id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "full_name" VARCHAR(255) NOT NULL,
    "institution" TEXT NOT NULL,
    "verification_status" "VerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',

    CONSTRAINT "Participant_pkey" PRIMARY KEY ("participant_id")
);

-- CreateTable
CREATE TABLE "CompetitionType" (
    "type_id" TEXT NOT NULL,
    "type_name" TEXT NOT NULL,

    CONSTRAINT "CompetitionType_pkey" PRIMARY KEY ("type_id")
);

-- CreateTable
CREATE TABLE "Competition" (
    "competition_id" TEXT NOT NULL,
    "competition_type_id" TEXT NOT NULL,
    "competition_name" TEXT NOT NULL,
    "description" TEXT,
    "registration_fee" DECIMAL(65,30) NOT NULL,
    "team_capacity" INTEGER NOT NULL,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Competition_pkey" PRIMARY KEY ("competition_id")
);

-- CreateTable
CREATE TABLE "Team" (
    "team_id" TEXT NOT NULL,
    "team_name" TEXT NOT NULL,
    "competition_id" TEXT NOT NULL,
    "leader_id" TEXT NOT NULL,
    "join_code" TEXT NOT NULL,
    "team_status" "VerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',

    CONSTRAINT "Team_pkey" PRIMARY KEY ("team_id")
);

-- CreateTable
CREATE TABLE "TeamMember" (
    "team_member_id" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
    "participant_id" TEXT NOT NULL,

    CONSTRAINT "TeamMember_pkey" PRIMARY KEY ("team_member_id")
);

-- CreateTable
CREATE TABLE "RequiredDocument" (
    "document_id" TEXT NOT NULL,
    "competition_id" TEXT NOT NULL,
    "document_name" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "RequiredDocument_pkey" PRIMARY KEY ("document_id")
);

-- CreateTable
CREATE TABLE "SubmittedDocument" (
    "submission_id" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
    "required_document_id" TEXT NOT NULL,
    "file_path_or_link" TEXT NOT NULL,
    "verification_status" "VerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "admin_notes" TEXT NOT NULL,
    "verified_by_id" TEXT,

    CONSTRAINT "SubmittedDocument_pkey" PRIMARY KEY ("submission_id")
);

-- CreateTable
CREATE TABLE "Transaction" (
    "transaction_id" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
    "midtrans_order_id" TEXT NOT NULL,
    "payment_proof" TEXT NOT NULL,
    "amount" DECIMAL(65,30) NOT NULL,
    "transaction_status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "payment_type" TEXT NOT NULL,

    CONSTRAINT "Transaction_pkey" PRIMARY KEY ("transaction_id")
);

-- CreateTable
CREATE TABLE "ParticipantRequirement" (
    "participant_requirement_id" TEXT NOT NULL,
    "requirement_name" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "ParticipantRequirement_pkey" PRIMARY KEY ("participant_requirement_id")
);

-- CreateTable
CREATE TABLE "ParticipantSubmission" (
    "submission_participant_id" TEXT NOT NULL,
    "participant_id" TEXT NOT NULL,
    "participant_requirement_id" TEXT NOT NULL,
    "participant_submission_file_path" TEXT NOT NULL,
    "status_participant_submission" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "admin_notes_participant_submission" TEXT NOT NULL,
    "verified_by_id" TEXT,

    CONSTRAINT "ParticipantSubmission_pkey" PRIMARY KEY ("submission_participant_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Admin_email_key" ON "Admin"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Participant_email_key" ON "Participant"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Team_join_code_key" ON "Team"("join_code");

-- CreateIndex
CREATE UNIQUE INDEX "TeamMember_team_id_participant_id_key" ON "TeamMember"("team_id", "participant_id");

-- CreateIndex
CREATE UNIQUE INDEX "SubmittedDocument_team_id_required_document_id_key" ON "SubmittedDocument"("team_id", "required_document_id");

-- CreateIndex
CREATE UNIQUE INDEX "ParticipantSubmission_participant_id_participant_requiremen_key" ON "ParticipantSubmission"("participant_id", "participant_requirement_id");

-- AddForeignKey
ALTER TABLE "Competition" ADD CONSTRAINT "Competition_competition_type_id_fkey" FOREIGN KEY ("competition_type_id") REFERENCES "CompetitionType"("type_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_leader_id_fkey" FOREIGN KEY ("leader_id") REFERENCES "Participant"("participant_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_competition_id_fkey" FOREIGN KEY ("competition_id") REFERENCES "Competition"("competition_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "Participant"("participant_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "Team"("team_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RequiredDocument" ADD CONSTRAINT "RequiredDocument_competition_id_fkey" FOREIGN KEY ("competition_id") REFERENCES "Competition"("competition_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubmittedDocument" ADD CONSTRAINT "SubmittedDocument_verified_by_id_fkey" FOREIGN KEY ("verified_by_id") REFERENCES "Admin"("admin_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubmittedDocument" ADD CONSTRAINT "SubmittedDocument_required_document_id_fkey" FOREIGN KEY ("required_document_id") REFERENCES "RequiredDocument"("document_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubmittedDocument" ADD CONSTRAINT "SubmittedDocument_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "Team"("team_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "Team"("team_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParticipantSubmission" ADD CONSTRAINT "ParticipantSubmission_verified_by_id_fkey" FOREIGN KEY ("verified_by_id") REFERENCES "Admin"("admin_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParticipantSubmission" ADD CONSTRAINT "ParticipantSubmission_participant_requirement_id_fkey" FOREIGN KEY ("participant_requirement_id") REFERENCES "ParticipantRequirement"("participant_requirement_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParticipantSubmission" ADD CONSTRAINT "ParticipantSubmission_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "Participant"("participant_id") ON DELETE RESTRICT ON UPDATE CASCADE;
