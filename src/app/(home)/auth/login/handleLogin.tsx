"use server"
import { baseUrl } from "@/lib/base_url";
import { cookies } from "next/headers";

export async function handleLogin(state: { error: string | null, success: boolean }, formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    const res = await fetch(`${baseUrl}/api/auth/participant/login`, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (data.success) {
      // Http-only cookie
      const cookieStore = await cookies();

      // Set cookies without domain specification to use current domain
      cookieStore.set("token", data.data.token, {
        httpOnly: true,
        secure: false,
        sameSite: "lax", // Changed from "strict" to "lax" for better compatibility
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
      cookieStore.set("user", JSON.stringify(data.data.user), {
        httpOnly: false,
        secure: false,
        sameSite: "lax", // Changed from "strict" to "lax" for better compatibility
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
      return { error: null, success: true }; // Success
    } else {
      return { error: data.message || "Login failed", success: false };
    }
  } catch (e: unknown) {
    let errorMsg = "Unknown error";
    if (e instanceof Error) {
      errorMsg = e.message;
    }
    return { error: errorMsg, success: false };
  }
}
