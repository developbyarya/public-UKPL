"use client"
import { AuthBox } from "@/components/fragments/Box"
import { AuthInput } from "@/components/elements/Input"
import { AuthButton } from "@/components/elements/Button"
import AuthLayout from "@/components/layouts/AuthLayout"
import Link from "next/link"
import Image from "next/image"
import { useActionState } from "react"
import { handleLogin } from "./handleLogin"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function LoginPage() {
  const [state, formAction] = useActionState(handleLogin, { error: null, success: false });
  const router = useRouter();

  useEffect(() => {
    // Only redirect if login was successful (success flag is true)
    if (state && state.success) {
      // Dispatch custom event to notify auth state change
      window.dispatchEvent(new CustomEvent('auth-state-changed'));
      console.log("Login successful");

      // Small delay to ensure cookies are set
      setTimeout(() => {
        console.log("Redirecting to dashboard/profile");
        router.push('/dashboard/profile');
      }, 100);
    }
  }, [state, router]);

  return (
    <AuthLayout>
      <AuthLayout.Content>
        <h1 className="md:hidden py-8 text-center text-xl font-[Krona_One]">Welcome Back!</h1>

        <AuthBox header="Login" subheader="Please login to your account">
          <form action={formAction}>

            <AuthInput className="mt-3" htmlId="email-input" label="E-mail" placeholder="Enter your email address" name="email" type="email" />

            <AuthInput className="mt-3" htmlId="password-input" label="Password" name="password" type="password" placeholder="Enter your password" />

            <div className="mt-3 flex justify-end">
              <Link href="/" className="text-end text-sm md:text-base underline font-[Amiko]">Forgot password?</Link>
            </div>
            {state.error && <p className="text-red-500">{state.error}</p>}
            <AuthButton className="mt-3" type="submit">Login</AuthButton>
          </form>

          <div className="font-[Amiko] text-center md:text-start mt-3 text-sm md:text-base">
            Dont have an account? <Link className="underline" href="/auth/register">Register</Link>
          </div>

          <div className="font-[Amiko] text-center md:text-start mt-3 text-sm md:text-base text-primary">
            <Link 
              href="/auth/forgot-password"
            >
              Forgot your password?
            </Link>
          </div>

        </AuthBox>
      </AuthLayout.Content>

      <AuthLayout.Hero className="flex flex-col justify-center items-center gap-5">
        <h1 className="hidden md:inline text-2xl font-[Krona_One]">Welcome Back!</h1>

        <Image src="/login.png" width={200} height={100} className="w-[300px] md:w-[350px]" alt="login image"></Image>
      </AuthLayout.Hero>
    </AuthLayout>
  )
}
