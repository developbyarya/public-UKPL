// Example usage of the file upload utility in frontend components

import { uploadFile, validateFile } from './fileUpload'

// Example 1: Basic file upload
export const handleFileUpload = async (file: File) => {
    try {
        // Validate file first
        const validation = validateFile(file, {
            allowedTypes: ['application/pdf'],
            maxSize: 2 * 1024 * 1024 // 2MB
        })

        if (!validation.isValid) {
            alert(validation.error)
            return
        }

        // Upload file
        const result = await uploadFile(file, {
            bucket: 'submissions',
            folder: 'participant-submissions',
            generateUniqueName: true
        })

        if (result.success) {
            return result.url
        } else {
            console.error('Upload failed:', result.error)
            alert(`Upload failed: ${result.error}`)
        }
    } catch (error) {
        console.error('Upload error:', error)
        alert('Upload failed')
    }
}

// Example 2: Form submission with file upload
export const handleFormSubmission = async (formData: FormData) => {
    try {
        const file = formData.get('file') as File
        const participant_requirement_id = formData.get('participant_requirement_id') as string

        if (!file || !participant_requirement_id) {
            alert('Please select a file and requirement')
            return
        }

        // Upload file to Supabase first
        const uploadResult = await uploadFile(file, {
            bucket: 'submissions',
            folder: 'participant-submissions',
            allowedTypes: ['application/pdf'],
            maxSize: 2 * 1024 * 1024,
            generateUniqueName: true
        })

        if (!uploadResult.success) {
            alert(`File upload failed: ${uploadResult.error}`)
            return
        }

        // Now submit to your API with the file URL
        const response = await fetch('/api/participant-submissions', {
            method: 'POST',
            body: formData // The API will handle the file upload again
        })

        if (response.ok) {
            const data = await response.json()
            console.log('Submission created:', data)
            alert('Submission created successfully!')
        } else {
            const error = await response.json()
            alert(`Submission failed: ${error.message}`)
        }
    } catch (error) {
        console.error('Form submission error:', error)
        alert('Submission failed')
    }
} 