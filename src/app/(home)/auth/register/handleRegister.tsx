"use server"
import { baseUrl } from "@/lib/base_url";
import { cookies } from "next/headers";
import * as Sentry from "@sentry/nextjs";
export async function handleRegister(state: { error: string, success: boolean }, formData: FormData) {
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirm-password") as string;
    const full_name = formData.get("fullname") as string;
    const institution = formData.get("institution") as string;

    // validate email
    if (!email || !password || !confirmPassword) {
        return { error: "Tolong isi semua field", success: false };
    }
    if (password.length < 8) {
        return { error: "Password harus lebih dari 8 karakter", success: false };
    }
    if (password !== confirmPassword) {
        return { error: "Password tidak sama", success: false };
    }
    // setNextStep(true);
    try {
        const res = await fetch(`${baseUrl}/api/auth/participant/register`, {
            method: "POST",
            body: JSON.stringify({ email, password, full_name, institution }),
        });

        if (res.status !== 201) {
            const data = await res.json();
            console.error(data);
            Sentry.captureMessage(`Register failed: ${data.error}`, 'error')
            return { error: data.error, success: false };
        }
        const data = await res.json();
        if (data.success) {
            const token = data.data.token;
            const cookieStore = await cookies();
            cookieStore.set("token", token, {
                httpOnly: true,
                secure: false,
                sameSite: "lax", // Changed from "strict" to "lax" for better compatibility
                maxAge: 60 * 60 * 24 * 30, // 30 days
                path: "/",
            });
            cookieStore.set("user", JSON.stringify(data.data.user), {
                httpOnly: false,
                secure: false,
                sameSite: "lax", // Changed from "strict" to "lax" for better compatibility
                maxAge: 60 * 60 * 24 * 30, // 30 days
                path: "/",
            });
            return { error: null, success: true }; // Success
        } else {
            return { error: data.error, success: false };
        }
    } catch (err) {
        return { error: "Terjadi kesalahan", success: false };
    }
}