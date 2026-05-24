/* eslint-disable react-hooks/exhaustive-deps */
'use client'

import { DashboardSectionTitle } from "@/components/elements/Typography"
import { DashboardGradientBox } from "@/components/fragments/Box"
import { HorizontalLine } from "@/components/elements/Line"
import { GradientButton } from "@/components/elements/Button"
import { useEffect, useState } from "react"
import type React from 'react'
import { useRouter } from "next/navigation"
import * as Sentry from "@sentry/nextjs";
import Link from "next/link"
interface TeamData {
  team: {
    team_id: string
    team_name: string
    join_code: string
    lolos: boolean,
    leader: {
      full_name: string
      institution: string
      email: string
      no_wa: string
      discord_id: string
      jurusan: string
      NIM: string
    }
    competition: {
      competition_id: string
      competition_name: string
    }
    team_members: Array<{
      participant: {
        participant_id: string
        full_name: string
        email: string
        no_wa: string
        discord_id: string
        institution: string
        jurusan: string
        NIM: string
      }
    }>
    transaction_team: Array<{
      transaction_status: string
      payment_link?: string
    }>
  }
}

interface RequiredDocument {
  document_id: string
  document_name: string
  description: string
}

interface SubmittedDocument {
  submission_id: string
  file_path_or_link: string
  google_drive_link: string
  verification_status: string
  required_document: {
    document_id: string
    document_name: string
    description: string
  }
}

interface ApiResponse {
  data: {
    team: TeamData['team']
  }
}

interface DocumentsResponse {
  data: {
    documents: RequiredDocument[]
    pagination: {
      total: number
    }
  }
}

interface SubmissionsResponse {
  data: {
    submissions: SubmittedDocument[]
    pagination: {
      total: number
    }
  }
}

export default function CompetitionDetailPage({ params }: {
  params: Promise<{ id: string }>
}) {
  const [teamData, setTeamData] = useState<TeamData['team'] | null>(null)
  const [requiredDocuments, setRequiredDocuments] = useState<RequiredDocument[]>([])
  const [submittedDocuments, setSubmittedDocuments] = useState<SubmittedDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [teamId, setTeamId] = useState<string>('')
  const router = useRouter()

  const fetchData = async () => {
    try {
      setLoading(true)
      const { id } = await params
      setTeamId(id)

      // Fetch team data
      const teamResponse = await fetch(`/api/teams/${id}`, {
        method: "GET",
        credentials: 'include'
      })

      if (!teamResponse.ok) {
        throw new Error('Failed to fetch team data')
      }

      const teamData: ApiResponse = await teamResponse.json()
      setTeamData(teamData.data.team)

      // Fetch required documents
      const requiredDocumentsResponse = await fetch(`/api/required-documents?competition_id=${teamData.data.team.competition.competition_id}`, {
        method: "GET",
        credentials: 'include'
      })

      if (!requiredDocumentsResponse.ok) {
        throw new Error('Failed to fetch required documents')
      }

      const requiredDocumentsData: DocumentsResponse = await requiredDocumentsResponse.json()
      setRequiredDocuments(requiredDocumentsData.data.documents)

      // Fetch submitted documents
      const submittedDocumentsResponse = await fetch(`/api/submitted-documents?team_id=${teamData.data.team.team_id}`, {
        method: "GET",
        credentials: 'include'
      })

      if (!submittedDocumentsResponse.ok) {
        throw new Error('Failed to fetch submitted documents')
      }

      const submittedDocumentsData: SubmissionsResponse = await submittedDocumentsResponse.json()
      setSubmittedDocuments(submittedDocumentsData.data.submissions)

    } catch (error) {
      console.error('Error fetching data:', error)
      Sentry.captureException(error)
      setError('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleUploadSuccess = () => {
    // Refresh the submitted documents after successful upload
    fetchData()
  }

  const handleUploadError = (error: string) => {
    console.error('Upload error:', error)
    Sentry.captureMessage(`Upload error: ${error}`, 'error')
    setError('Failed to upload document')
    // You can show a toast notification here if needed
  }

  if (loading) {
    return <div className="h-full flex items-center justify-center">Loading...</div>
  }

  if (error || !teamData) {
    return <div className="h-full flex items-center justify-center text-red-600">{error || 'Failed to load data'}</div>
  }

  const team = teamData
  const competition = team.competition
  const transaction = team.transaction_team
  const teamMembers = team.team_members
  const teamLeader = team.leader

  let transactionStatus = "Belum Dibayar"

  if (transaction.length > 0) {
    transactionStatus = transaction[0].transaction_status
  }


  // Create a map of submitted documents for easy lookup
  const submittedDocumentsMap = new Map(
    submittedDocuments.map(doc => [doc.required_document.document_id, doc])
  )

  return (
    <div className="h-full">
      <DashboardSectionTitle className="">My Team</DashboardSectionTitle>
      <div className="flex flex-col md:flex-row items-start gap-10">
        <div className="flex-2">
          <DashboardGradientBox className="font-[Krona_One]">
            <h2 className="font-[Krona_One]">{team.team_name}</h2>
            <h3 className="font-[Krona_One] mt-3">{competition.competition_name}</h3>
            <h4 className="font-[Krona_One] text-sm mt-3">Kode Tim: {team.join_code}</h4>
            <h4 className="font-[Krona_One] text-sm mt-3">Institusi: {team.leader.institution}</h4>
            <h4 className="font-[Krona_One] text-sm mt-3">Ketua: {team.leader.full_name}</h4>
            <HorizontalLine />

            <h3 className="font-[Krona_One] mt-4">Pembayaran</h3>
            <p className="text-xs mt-2 text-start">Periode pembayaran sudah berakhir. Peserta yang belum menyelesaikan pembayaran tidak dapat melanjutkan pendaftaran.</p>

            {(competition.competition_name != "Competitive Programming") && (
              <HorizontalLine />
            )}
            {requiredDocuments.length > 0 && requiredDocuments.map((item) => {
              const submittedDoc = submittedDocumentsMap.get(item.document_id)
              return (
                <div key={item.document_id}>
                  {/* <h3 className="font-[Krona_One] mt-4">{item.document_name}</h3> */}

                  {/* {submittedDoc ? (
                    <div className="text-xs">
                      <a href={submittedDoc.file_path_or_link} className="text-blue-600 hover:text-blue-800 underline" target="_blank" rel="noopener noreferrer">
                        View uploaded {item.document_name}
                      </a>
                    </div>
                  ) : (
                    <div className="text-xs">
                      <p className="text-[#D01F1F] mt-2">Belum Upload {item.document_name}</p>
                    </div>
                  )} */}

                  {/* <div className="mt-3">
                    <DocumentUpload
                      teamId={team.team_id}
                      requiredDocumentId={item.document_id}
                      documentName={item.document_name}
                      existingFileUrl={submittedDoc?.file_path_or_link}
                      existingGoogleDriveLink={submittedDoc?.google_drive_link}
                      onUploadSuccess={handleUploadSuccess}
                      onUploadError={handleUploadError}
                    />
                  </div>
                  <p className="text-xs mt-2 text-start">Pengunggahan proposal telah berakhir. Terima kasih atas partisipasi kamu, sampai jumpa di tahap selanjutnya!</p> */}
                  {/* Info lolos & submission UI moved outside the requiredDocuments map */}
                </div>
              )
            })}

            {/* Final PPT submission (outside the requiredDocuments map) */}
            {team.lolos && (
              <div>
                <div>
                  <h2 className="text-md mt-2 text-start">
                    Selamat! Tim kamu telah lolos ke tahap selanjutnya.
                  </h2>
                  <p className="text-xs my-4 text-start">
                    Silahkan masuk ke grup whatsapp berikut untuk informasi lebih lanjut:
                  </p>
                  <GradientButton href={`https://chat.whatsapp.com/JjCvyCdw7dO0BJVkJKSSma?mode=ems_copy_c`} className="mt-2">
                    Masuk ke Grup Whatsapp
                  </GradientButton>
                </div>
                <HorizontalLine />
                <div>
                  <h2 className="text-md mt-2 text-start">Submission PPT</h2>
                  {(() => {
                    const finalDocId = 'ea8c1744-aec5-49de-9b00-c6f237a4f06f'
                    const submittedFinal = submittedDocumentsMap.get(finalDocId)
                    if (submittedFinal?.google_drive_link) {
                      return (
                        <div className="mt-3 text-xs text-start">
                          <p className="mb-2">Link sudah dikirim. Pengiriman hanya dapat dilakukan sekali.</p>
                          <a
                            href={submittedFinal.google_drive_link}
                            className="text-blue-600 hover:text-blue-800 underline"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Lihat link yang dikirim
                          </a>
                        </div>
                      )
                    }
                    return (
                      <>
                        <p className="text-xs mt-2 text-start">Silahkan upload link presentasi di bawah ini.</p>
                        <p className="text-xs mt-2 text-start text-yellow-200">Warning: Setelah upload tidak dapat diubah lagi!</p>
                        <FinalPPTUpload
                          teamId={team.team_id}
                          requiredDocumentId={finalDocId}
                          onUploadSuccess={handleUploadSuccess}
                          onUploadError={handleUploadError}
                        />
                      </>
                    )
                  })()}
                </div>
              </div>
            )}

          </DashboardGradientBox>
        </div>
        <div className="flex-3">
          <DashboardGradientBox className="">
            <h2 className="font-[Krona_One]">Ketua</h2>

            <table className="font-[Krona_One] text-sm mt-3">
              <tr>
                <td className="pr-7">Email</td>
                <td>{teamLeader.email}</td>
              </tr>
              <tr>
                <td className="pr-7 pt-2">Nama Lengkap</td>
                <td>{teamLeader.full_name}</td>
              </tr>
              <tr>
                <td className="pr-7 pt-2">Nomor Whatsapp</td>
                <td>{teamLeader.no_wa}</td>
              </tr>
              <tr>
                <td className="pr-7 pt-2">ID Discord</td>
                <td>{teamLeader.discord_id}</td>
              </tr>
              <tr>
                <td className="pr-7 pt-2">Institusi</td>
                <td>{teamLeader.institution}</td>
              </tr>
              <tr>
                <td className="pr-7 pt-2">Jurusan</td>
                <td>{teamLeader.jurusan}</td>
              </tr>
              <tr>
                <td className="pr-7 py-2">NIM</td>
                <td>{teamLeader.NIM}</td>
              </tr>
            </table>
            <HorizontalLine />
            <h2 className="font-[Krona_One] mt-5">Anggota</h2>

            {teamMembers.length <= 0 ? (
              <p className="text-sm text-gray-500 mt-5">Belum ada anggota</p>
            ) : (
              teamMembers.map((el, index) => {
                return (
                  <div key={el.participant.participant_id}>
                    <table className="font-[Krona_One] text-sm mt-3">
                      <tr>
                        <td className="pr-7">Email</td>
                        <td>{el.participant.email}</td>
                      </tr>
                      <tr>
                        <td className="pr-7 pt-2">Nama Lengkap</td>
                        <td>{el.participant.full_name}</td>
                      </tr>
                      <tr>
                        <td className="pr-7 pt-2">Nomor Whatsapp</td>
                        <td>{el.participant.no_wa}</td>
                      </tr>
                      <tr>
                        <td className="pr-7 pt-2">ID Discord</td>
                        <td>{el.participant.discord_id}</td>
                      </tr>
                      <tr>
                        <td className="pr-7 pt-2">Institusi</td>
                        <td>{el.participant.institution}</td>
                      </tr>
                      <tr>
                        <td className="pr-7 pt-2">Jurusan</td>
                        <td>{el.participant.jurusan}</td>
                      </tr>
                      <tr>
                        <td className="pr-7 py-2">NIM</td>
                        <td>{el.participant.NIM}</td>
                      </tr>
                    </table>
                    {index < teamMembers.length - 1 && <HorizontalLine />}
                  </div>
                )
              })
            )}
          </DashboardGradientBox>
        </div>
      </div>
    </div>
  )
}

function FinalPPTUpload({ teamId, requiredDocumentId, onUploadSuccess, onUploadError }: {
  teamId: string
  requiredDocumentId: string
  onUploadSuccess?: () => void
  onUploadError?: (error: string) => void
}) {
  const [link, setLink] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string>("")
  const [confirmOpen, setConfirmOpen] = useState(false)

  const isValidUrl = (value: string) => {
    try {
      const url = new URL(value)
      return url.protocol === 'http:' || url.protocol === 'https:'
    } catch {
      return false
    }
  }

  const handleSubmit = async () => {
    if (!link || !isValidUrl(link)) {
      setError("Masukkan URL yang valid (http/https)")
      return
    }
    setIsSubmitting(true)
    setError("")
    try {
      const formData = new FormData()
      formData.append('team_id', teamId)
      formData.append('required_document_id', requiredDocumentId)
      // API currently expects this field name for links
      formData.append('google_drive_link', link)

      // Ensure we hit the correct path: /api/submitted-documents (with two 't')
      const response = await fetch('/api/submitted-documents', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        const message = data?.message || 'Gagal menyimpan link.'
        setError(message)
        onUploadError?.(message)
        return
      }
      setLink("")
      onUploadSuccess?.()
      setConfirmOpen(false)
    } catch (err) {
      const message = 'Gagal menyimpan link.'
      setError(message)
      onUploadError?.(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const openConfirm = () => {
    if (!link || !isValidUrl(link)) {
      setError("Masukkan URL yang valid (http/https)")
      return
    }
    setConfirmOpen(true)
  }

  const closeConfirm = () => setConfirmOpen(false)

  return (
    <div className="mt-3 space-y-2">
      <input
        type="url"
        placeholder="Tempelkan link presentasi (Google Drive/URL)"
        className="w-full px-3 py-2 rounded text-white border-1 border-white text-sm"
        value={link}
        onChange={(e) => setLink(e.target.value)}
      />
      {error && <p className="text-xs text-[#D01F1F]">{error}</p>}
      <div>
        <GradientButton onClick={openConfirm} disabled={isSubmitting}>
          {isSubmitting ? 'Menyimpan...' : 'Simpan Link'}
        </GradientButton>
      </div>
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60" onClick={closeConfirm} />
          <div className="relative bg-[#0B0B0B] border border-white/20 rounded-lg p-5 w-full max-w-md">
            <h3 className="text-md font-[Krona_One] mb-3">Konfirmasi Pengiriman</h3>
            <p className="text-xs mb-3">Anda akan mengirim link berikut dan tidak dapat mengubahnya lagi:</p>
            <p className="text-xs break-all bg-white/5 p-2 rounded mb-4">{link}</p>
            <div className="flex gap-3 justify-end">
              <button className="px-3 py-2 text-xs border border-white/30 rounded" onClick={closeConfirm} disabled={isSubmitting}>Batal</button>
              <GradientButton onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? 'Menyimpan...' : 'Ya, Kirim'}
              </GradientButton>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function PayButton({ cabang_lomba, nama_ketua, nama_tim, institusi }: { cabang_lomba: string, nama_ketua: string, nama_tim: string, institusi: string }) {
  const wa_template = `Haloo kak, saya ingin konfirmasi pembayaran biaya pendaftaran. Berikut data tim saya:

* Cabang Lomba : ${cabang_lomba}
* Nama Ketua Tim : ${nama_ketua}
* Nama Tim : ${nama_tim}
* Institusi : ${institusi}

Bukti transfer terlampir yaa kak, terima kasih 😆🙏`
  return (
    <GradientButton href={`https://wa.me/6281393719125?text=${encodeURIComponent(wa_template)}`}>
      Konfirmasi Pembayaran
    </GradientButton>
  )
}
