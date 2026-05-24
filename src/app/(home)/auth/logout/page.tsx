"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LogoutPage() {
    const router = useRouter();

    useEffect(() => {
        const performLogout = async () => {
            try {
                // Call the logout API route
                const response = await fetch("/api/auth/logout", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                });

                if (response.ok) {
                    // Redirect to login page after successful logout
                    router.push("/auth/login");
                } else {
                    // Handle error - still redirect to login
                    console.error("Logout failed");
                    router.push("/auth/login");
                }
            } catch (error) {
                // Handle network error - still redirect to login
                console.error("Logout error:", error);
                router.push("/auth/login");
            }
        };

        // Perform logout immediately when component mounts
        performLogout();
    }, [router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="max-w-md w-full space-y-8">
                <div className="text-center">
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                        Logging out...
                    </h2>
                    <p className="mt-2 text-sm text-gray-600">
                        Please wait while we sign you out.
                    </p>
                </div>
                <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            </div>
        </div>
    );
} 