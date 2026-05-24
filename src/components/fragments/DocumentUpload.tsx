'use client'

import { useState } from 'react'
import { GradientButton, GradientRealButton } from '@/components/elements/Button'
import { ProfileInput } from '@/components/elements/Input'

interface DocumentUploadProps {
    teamId: string
    requiredDocumentId: string
    documentName: string
    existingFileUrl?: string
    existingGoogleDriveLink?: string
    onUploadSuccess?: () => void
    onUploadError?: (error: string) => void
}

export default function DocumentUpload({
    teamId,
    requiredDocumentId,
    documentName,
    existingFileUrl,
    existingGoogleDriveLink,
    onUploadSuccess,
    onUploadError
}: DocumentUploadProps) {
    const [isUploading, setIsUploading] = useState(false)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [error, setError] = useState<string>('')
    const [googleDriveLink, setGoogleDriveLink] = useState(existingGoogleDriveLink || '')

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            // Validate file type
            if (file.type !== 'application/pdf') {
                setError('Only PDF files are allowed')
                setSelectedFile(null)
                return
            }

            // Validate file size (4.5MB)
            if (file.size > 4.5 * 1024 * 1024) {
                setError('File lebih dari 4.5MB, silakan gunakan Google Drive link di bawah')
                setSelectedFile(null)
                return
            }

            setSelectedFile(file)
            setError('')
            setGoogleDriveLink('')
        }
    }

    const handleGoogleDriveChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setGoogleDriveLink(e.target.value)
        setSelectedFile(null)
        setError('')
    }

    const handleUpload = async () => {
        if (!selectedFile && !googleDriveLink) {
            setError('Silakan pilih file PDF (maks 4.5MB) atau isi link Google Drive')
            return
        }
        if (googleDriveLink && !/^https:\/\/drive\.google\.com/.test(googleDriveLink)) {
            setError('Link Google Drive tidak valid')
            return
        }

        setIsUploading(true)
        setError('')

        try {
            const formData = new FormData()
            formData.append('team_id', teamId)
            formData.append('required_document_id', requiredDocumentId)
            if (selectedFile) formData.append('file', selectedFile)
            if (googleDriveLink) formData.append('google_drive_link', googleDriveLink)

            const response = await fetch('/api/submitted-documents', {
                method: 'POST',
                body: formData
            })

            const data = await response.json()

            if (response.ok) {
                setSelectedFile(null)
                setGoogleDriveLink('')
                // Reset file input
                const fileInput = document.getElementById(`file-${requiredDocumentId}`) as HTMLInputElement
                if (fileInput) {
                    fileInput.value = ''
                }
                onUploadSuccess?.()
            } else {
                setError(data.message || 'Upload failed')
                onUploadError?.(data.message || 'Upload failed')
                console.error('Upload failed', data.massage)

            }
        } catch (error) {
            const errorMessage = 'Upload failed. Please try again.'
            setError(errorMessage)
            onUploadError?.(errorMessage)
            console.error('Upload failed', error)
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <div className="space-y-3">
            {existingFileUrl && (
                <div className="text-xs">
                    <a
                        href={existingFileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 underline"
                    >
                        View uploaded {documentName}
                    </a>
                </div>
            )}

            {existingGoogleDriveLink && (
                <div className="text-xs">
                    <a
                        href={existingGoogleDriveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 underline"
                    >
                        View Google Drive link
                    </a>
                </div>
            )}
        </div>
    )
}
