import { baseUrl } from "@/lib/base_url";
import { verifyVerificationCode } from "@/lib/email_verification";
import { prisma } from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/utils";
import { NextRequest, NextResponse } from "next/server";
import { redirect } from "next/navigation";
import * as Sentry from "@sentry/nextjs";
export async function GET(request: NextRequest) {
    //  Get code from queries
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const email = searchParams.get('email');

    if (!email || !code) {
        return errorResponse('Email and code are required', 400);
    }

    try {
        const isVerified = await verifyVerificationCode(email, code);

        if (!isVerified) {
            return NextResponse.redirect(baseUrl + "/dashboard/profile?error=invalid_code");
        }

        // Update participant email status
        await prisma.participant.update({
            where: { email },
            data: { email_verification_status: "VERIFIED" }
        });
        return NextResponse.redirect(baseUrl + "/dashboard/profile");
    } catch (error) {
        console.error(error);
        Sentry.captureException(error)
        return NextResponse.redirect(baseUrl + "/dashboard/profile?error=invalid_code");
    }
}