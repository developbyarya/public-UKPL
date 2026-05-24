import { verifyToken } from "@/lib/auth";
import { errorResponse } from "@/lib/utils";
import { sendVerificationCode } from "@/lib/verifyEmail";
import { cookies } from "next/headers"
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest,) {
    const cookieStore = await cookies();
    const jwt = cookieStore.get("token")
    if (!jwt) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        // Decode jwt
        const payload = await verifyToken(jwt.value);
        const email = payload.email;

        const isSent = await sendVerificationCode(email);
        if (!isSent) {
            return errorResponse("Failed to send verification code", 500)
        }

        return NextResponse.json({ message: "Resend email sent" }, { status: 200 })
    } catch (error) {
        return errorResponse("Failed to resend email", 500)
    }
} 