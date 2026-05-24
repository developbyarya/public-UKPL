import { baseUrl } from "../base_url";

export function renderVerificationEmail(code: string, email: string) {
  // Create URL with proper encoding
  const url = new URL('/api/auth/participant/verifyEmail', baseUrl);
  url.searchParams.set('code', code);
  url.searchParams.set('email', email);

  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-family: Arial, sans-serif;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="20" cellspacing="0" border="0"  style="margin: 0;">
          <tr style="width: 100%;background-color: #0c083d;">
            <td align="center" valign="middle" cellpadding="10">
              <h1 style="color: #fff;">Verifikasi Email</h1>
            </td>
          </tr>
          <tr>
            <td align="center" valign="middle" cellpadding="10">
              <p>Silahkan Klik Link dibawah untuk verifikasi</p>
            </td>
          </tr>
          <tr>
            <td align="center" valign="middle" cellpadding="10">
                <p>Kode verifikasi berlaku selama 10 menit</p>
          </tr>
          <!-- Quick action button -->
          <tr>
            <td align="center" valign="middle" cellpadding="10">
              <a href="${url.toString()}" style="background-color: #0c083d; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Verifikasi Email</a>
            </td>
          </tr>
          <tr>
            <td align="center" valign="middle" cellpadding="10">
              <p>Terima kasih</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
  `
}