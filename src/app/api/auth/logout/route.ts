import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
    const cookieStore = await cookies();

    // Delete token cookie by setting it with expired date
    cookieStore.set("token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        expires: new Date(0), // This expires the cookie immediately
    });

    // Delete user cookie by setting it with expired date
    cookieStore.set("user", "", {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        expires: new Date(0), // This expires the cookie immediately
    });
    console.log("Logout successful");

    return NextResponse.json({ success: true });
} 