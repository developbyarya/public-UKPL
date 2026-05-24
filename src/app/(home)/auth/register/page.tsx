"use client"
import { AuthInput } from "@/components/elements/Input"
import { AuthButton } from "@/components/elements/Button"
import { AuthBox } from "@/components/fragments/Box"
import Link from "next/link"
import AuthLayout from "@/components/layouts/AuthLayout"
import Image from "next/image"
import { useActionState } from "react";
import { handleRegister } from "./handleRegister";
import { useRouter } from "next/navigation"
import { useEffect, useCallback } from "react"

export default function RegisterPage() {
  const [state, formAction] = useActionState(handleRegister, { error: null, success: false });
  const router = useRouter();

  const handleSuccessfulRegistration = useCallback(() => {
    // Dispatch custom event to notify auth state change
    window.dispatchEvent(new CustomEvent('auth-state-changed'));

    // Small delay to ensure cookies are set
    setTimeout(() => {
      router.push('/dashboard/profile');
    }, 100);
  }, [router]);

  useEffect(() => {
    // Only redirect if registration was successful AND we haven't redirected yet
    if (state?.success === true) {
      handleSuccessfulRegistration();
    }
  }, [state?.success, handleSuccessfulRegistration]); // Only depend on success state



  return (
    <AuthLayout isReverse={true}>
      <AuthLayout.Content>
        <h1 className="md:hidden py-8 text-center text-xl font-[Krona_One]">Hello, Veternities!</h1>

        <AuthBox header="Register" subheader="Create account">
          <form action={formAction}>
            <AuthInput className="mt-3" htmlId="email-input" label="E-mail" placeholder="Enter your email address" name="email" type="email" />

            <AuthInput className="mt-3" htmlId="fullname-input" label="Full Name" name="fullname" type="text" placeholder="Masukan nama lengkap Anda" />

            <AuthInput className="mt-3" htmlId="institution-input" label="Institution" name="institution" type="text" placeholder="Masukan institusi Anda" />

            <AuthInput className="mt-3" htmlId="password-input" label="Password" name="password" type="password" placeholder="Enter your password" />

            <AuthInput className="mt-3" htmlId="confirm-password-input" label="Confirm Password" name="confirm-password" type="password" placeholder="Enter your password" />

            {state?.error && (
              <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-600 text-sm font-medium">{state.error}</p>
              </div>
            )}
            <AuthButton type="submit" className="mt-2 text-sm md:text-base">Register</AuthButton>
          </form>

          <div className="font-[Amiko] text-center md:text-start mt-3 text-sm md:text-base">
            Already have an account? <Link className="underline" href="/auth/login">Login</Link>
          </div>
        </AuthBox>
      </AuthLayout.Content>
      <AuthLayout.Hero className="flex flex-col justify-center items-center gap-5">
        <h1 className="text-2xl font-[Krona_One] hidden md:inline">Hello, Veternities!</h1>

        <Image src="/login.png" width={200} height={100} className="w-[300px] md:w-[350px]" alt="login image"></Image>
      </AuthLayout.Hero>
    </AuthLayout>
  )
}
