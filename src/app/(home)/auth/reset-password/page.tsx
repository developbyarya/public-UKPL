'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { AuthBox } from "@/components/fragments/Box"
import { AuthInput } from "@/components/elements/Input"
import { AuthButton } from "@/components/elements/Button"
import AuthLayout from "@/components/layouts/AuthLayout"

function ResetPasswordContent() {
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [isValidToken, setIsValidToken] = useState(false)
  const [isChecking, setIsChecking] = useState(true)

  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  useEffect(() => {
    if (!token) {
      setIsChecking(false)
      setMessage('Invalid reset link')
      return
    }

    // Validate token
    const validateToken = async () => {
      try {
        const res = await fetch('/api/auth/participant/validate-reset-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token })
        })

        const data = await res.json()
        if (data.success) {
          setIsValidToken(true)
        } else {
          setMessage('This reset link is invalid or has expired')
        }
      } catch (error) {
        setMessage('Failed to validate reset link')
      } finally {
        setIsChecking(false)
      }
    }

    validateToken()
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (newPassword !== confirmPassword) {
      setMessage('Passwords do not match')
      return
    }

    if (newPassword.length < 8) {
      setMessage('Password must be at least 6 characters')
      return
    }

    setIsLoading(true)
    setMessage('')

    try {
      const res = await fetch('/api/auth/participant/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, new_password: newPassword })
      })

      const data = await res.json()

      if (data.success) {
        setMessage('Password has been reset successfully')
        setTimeout(() => router.push('/auth/login'), 2000)
      } else {
        setMessage(data.message || 'Failed to reset password')
      }
    } catch (error) {
      setMessage('Failed to reset password')
    } finally {
      setIsLoading(false)
    }
  }

  if (isChecking) {
    return (
      <AuthLayout>
        <AuthLayout.Content>
          <div className="flex items-center justify-center h-full">
            <div className="text-white">Validating reset link...</div>
          </div>
        </AuthLayout.Content>
      </AuthLayout>
    )
  }

  if (!isValidToken) {
    return (
      <AuthLayout>
        <AuthLayout.Content>
          <h1 className="md:hidden py-8 text-center text-xl font-[Krona_One]">Invalid Link</h1>
          <AuthBox header="Invalid Link" subheader="This reset link is invalid or has expired">
            <div className="text-center">
              <Link
                href="/auth/forgot-password"
                className="font-[Amiko] text-sm md:text-base underline"
              >
                Request new reset link
              </Link>
            </div>
          </AuthBox>
        </AuthLayout.Content>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <AuthLayout.Content>
        <h1 className="md:hidden py-8 text-center text-xl font-[Krona_One]">Reset Password</h1>

        <AuthBox
          header="Reset Password"
          subheader="Enter your new password"
        >
          <form onSubmit={handleSubmit}>
            <AuthInput
              className="mt-3"
              htmlId="new-password"
              label="New Password"
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={isLoading}
              required
            />

            <AuthInput
              className="mt-3"
              htmlId="confirm-password"
              label="Confirm Password"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isLoading}
              required
            />

            {message && (
              <div className={`mt-3 text-sm text-center ${message.includes('successfully') ? 'text-green-500' : 'text-red-500'
                }`}>
                {message}
              </div>
            )}

            <div className="mt-6">
              <AuthButton
                type="submit"
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? 'Resetting...' : 'Reset Password'}
              </AuthButton>
            </div>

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
          src="/relasi.webp"
          width={200}
          height={100}
          className="w-[300px] md:w-[350px]"
          alt="reset password illustration"
        />
      </AuthLayout.Hero>
    </AuthLayout>
  )
}

function ResetPasswordFallback() {
  return (
    <AuthLayout>
      <AuthLayout.Content>
        <div className="flex items-center justify-center h-full">
          <div className="text-white">Loading...</div>
        </div>
      </AuthLayout.Content>
    </AuthLayout>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordContent />
    </Suspense>
  )
}