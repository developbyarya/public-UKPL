import { sendGeneralEmail } from '@/lib/email'
import { baseUrl } from '@/lib/base_url'

export async function sendForgotPasswordEmail(
  email: string, 
  name: string, 
  token: string
): Promise<boolean> {
  const resetUrl = `${baseUrl}/auth/reset-password?token=${token}`
  
  const html = `
    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td align="center">
          <table width="600" cellpadding="0" cellspacing="0" border="0">
            <tr style="background-color: #0c083d;">
              <td align="center" style="padding: 40px 0;">
                <h1 style="color: #ffffff;">Reset Password</h1>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 20px 0;">
                <p>Hello ${name},</p>
                <p>We received a request to reset your password.</p>
                <p>Click the button below to reset your password:</p>
                <p style="margin: 30px 0;">
                  <a href="${resetUrl}" 
                     style="background-color: #0c083d; color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 3px;">
                    Reset Password
                  </a>
                </p>
                <p>This link will expire in 1 hour.</p>
                <p>If you did not request this, please ignore this email.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `

  try {
    await sendGeneralEmail(email, 'Reset Your Password', html)
    return true
  } catch (error) {
    console.error('Send forgot password email error:', error)
    return false
  }
}