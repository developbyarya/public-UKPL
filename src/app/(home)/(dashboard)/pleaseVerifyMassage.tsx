"use client";
import React, { useCallback, useEffect, useState } from "react";
import { useUser } from "@/hooks/context/dashboardContext";
import { AuthButton } from "@/components/elements/Button";
import { baseUrl } from "@/lib/base_url";
import { useSearchParams } from "next/navigation";

const RESEND_KEY = "verify_email_resend_time";
const COOLDOWN = 5 * 60; // 5 minutes in seconds

function getCooldownLeft() {
  const last = localStorage.getItem(RESEND_KEY);
  if (!last) return 0;
  const diff = Math.floor(Date.now() / 1000) - parseInt(last, 10);
  return Math.max(0, COOLDOWN - diff);
}

export default function PleaseVerifyMassage() {
  const { user } = useUser();
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const searchParams = useSearchParams();

  // On mount, check cooldown and URL parameters for errors
  useEffect(() => {
    setCooldown(getCooldownLeft());
    const interval = setInterval(() => {
      setCooldown(getCooldownLeft());
    }, 1000);

    // Check for error in URL parameters
    const errorParam = searchParams.get('error');
    if (errorParam === 'invalid_code') {
      setError("Invalid verification code. Please check your email and try again.");
    }

    return () => clearInterval(interval);
  }, [searchParams]);

  const handleResend = useCallback(async () => {
    if (!user?.email) return;
    setLoading(true);
    setMessage("");
    setError(""); // Clear any existing errors when resending
    try {
      // TODO: Implement resend verification
      const res = await fetch(baseUrl + "/api/auth/participant/register/resend", {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        setMessage("Verification email sent!");
        localStorage.setItem(RESEND_KEY, Math.floor(Date.now() / 1000).toString());
        setCooldown(COOLDOWN);
      } else {
        setMessage(data.message || "Failed to send email.");
      }
    } catch (e) {
      setMessage("Failed to send email.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  if (!user?.email) return null;

  return (
    <div className="flex flex-col items-center justify-center h-full gap-6">
      <h1 className="text-2xl font-bold">Please verify your email</h1>
      <p className="text-center text-lg">
        We have sent a verification link to <span className="font-semibold">{user.email}</span>.<br />
        Please check your inbox and follow the instructions.
      </p>

      {/* Error message display */}
      {error && (
        <div className="w-1/2">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-center">
            {error}
          </div>
        </div>
      )}

      <div className="w-1/2">
        <AuthButton
          onClick={handleResend}
          disabled={cooldown > 0 || loading}
          className="w-1/2"
        >
          {cooldown > 0 ? `Resend in ${Math.floor(cooldown / 60)}:${(cooldown % 60).toString().padStart(2, "0")}` : loading ? "Sending..." : "Resend Email"}
        </AuthButton>
        {message && <div className="text-green-600 font-medium">{message}</div>}
      </div>
    </div>
  );
}
