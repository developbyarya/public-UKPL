'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AuthBox } from "@/components/fragments/Box"
import { AuthInput } from "@/components/elements/Input"
import { AuthButton } from "@/components/elements/Button"
import AuthLayout from "@/components/layouts/AuthLayout"
import Image from "next/image"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage('')

    try {
      const res = await fetch('/api/auth/participant/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      const data = await res.json()
      
      if (data.success) {
        setMessage('Check your email for password reset instructions')
      } else {
        setMessage(data.message || 'Something went wrong')
      }
    } catch (error) {
      setMessage('Failed to send reset instructions')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout>
      <AuthLayout.Content>
        <h1 className="md:hidden py-8 text-center text-xl font-[Krona_One]">Reset Password</h1>

        <AuthBox 
          header="Forgot Password" 
          subheader="Enter your email to reset password"
        >
          <form onSubmit={handleSubmit}>
            <AuthInput 
              className="mt-3"
              htmlId="email-input"
              label="E-mail"
              placeholder="Enter your email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
            />

            {message && (
              <div className={`mt-3 text-sm text-center ${
                message.includes('Check your email') ? 'text-green-500' : 'text-red-500'
              }`}>
                {message}
              </div>
            )}

            <AuthButton 
              type="submit"
              disabled={isLoading}
              className="w-full mt-6" // Added className prop
            >
              {isLoading ? 'Sending...' : 'Send Reset Instructions'}
            </AuthButton>

            <div className="font-[Amiko] text-center md:text-start mt-3 text-sm md:text-base">
              Remember your password? {' '}
              <Link className="underline" href="/auth/login">
                Login
              </Link>
            </div>
          </form>
        </AuthBox>
      </AuthLayout.Content>

      <AuthLayout.Hero className="flex flex-col justify-center items-center gap-5">
        <h1 className="hidden md:inline text-2xl font-[Krona_One]">Reset Password</h1>
        <Image 
          src="/error.webp" 
          width={200} 
          height={100} 
          className="w-[300px] md:w-[350px]" 
          alt="forgot password illustration"
        />
      </AuthLayout.Hero>
    </AuthLayout>
  )
}