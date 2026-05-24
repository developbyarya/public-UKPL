import { supabaseServer } from './supabase-server'

export interface FileUploadOptions {
    bucket?: string
    folder?: string
    allowedTypes?: string[]
    maxSize?: number // in bytes
    generateUniqueName?: boolean
    customFileName?: string
}

export interface FileUploadResult {
    success: boolean
    url?: string
    path?: string
    error?: string
}

export class FileUploadError extends Error {
    constructor(message: string) {
        super(message)
        this.name = 'FileUploadError'
    }
}

export const uploadFile = async (
    file: File,
    options: FileUploadOptions = {}
): Promise<FileUploadResult> => {
    try {
        const {
            bucket = 'participant-requirements',
            folder = 'default',
            allowedTypes = ['application/pdf'],
            maxSize = 10 * 1024 * 1024, // 10MB default
            generateUniqueName = true,
            customFileName
        } = options

        // Validate file type
        if (!allowedTypes.includes(file.type)) {
            throw new FileUploadError(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`)
        }

        // Validate file size
        if (file.size > maxSize) {
            const maxSizeMB = Math.round(maxSize / (1024 * 1024))
            throw new FileUploadError(`File size too large. Maximum size is ${maxSizeMB}MB`)
        }

        // Determine filename
        let fileName = customFileName || file.name
        if (generateUniqueName && !customFileName) {
            const timestamp = Date.now()
            const fileExtension = file.name.split('.').pop()
            const originalName = file.name.replace(/\.[^/.]+$/, '') // Remove extension
            fileName = `${originalName}_${timestamp}.${fileExtension}`
        }

        // Create file path
        const filePath = folder ? `${folder}/${fileName}` : fileName

        // Convert file to buffer
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)

        // Upload to Supabase Storage using server-side client
        const { data, error } = await supabaseServer.storage
            .from(bucket)
            .upload(filePath, buffer, {
                contentType: file.type,
                upsert: false // Don't overwrite existing files
            })

        if (error) {
            console.error('Supabase upload error:', error)
            throw new FileUploadError(`Upload failed: ${error.message}`)
        }

        // Get public URL
        const { data: urlData } = supabaseServer.storage
            .from(bucket)
            .getPublicUrl(filePath)

        return {
            success: true,
            url: urlData.publicUrl,
            path: filePath
        }

    } catch (error) {
        console.error('File upload error:', error)
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown upload error'
        }
    }
}

export const deleteFile = async (
    filePath: string,
    bucket: string = 'participant-requirements'
): Promise<{ success: boolean; error?: string }> => {
    try {
        const { error } = await supabaseServer.storage
            .from(bucket)
            .remove([filePath])

        if (error) {
            console.error('Supabase delete error:', error)
            return {
                success: false,
                error: error.message
            }
        }

        return { success: true }
    } catch (error) {
        console.error('File deletion error:', error)
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown deletion error'
        }
    }
}

export const validateFile = (
    file: File,
    options: Pick<FileUploadOptions, 'allowedTypes' | 'maxSize'> = {}
): { isValid: boolean; error?: string } => {
    const {
        allowedTypes = ['application/pdf'],
        maxSize = 10 * 1024 * 1024 // 10MB default
    } = options

    // Check file type
    if (!allowedTypes.includes(file.type)) {
        return {
            isValid: false,
            error: `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
        }
    }

    // Check file size
    if (file.size > maxSize) {
        const maxSizeMB = Math.round(maxSize / (1024 * 1024))
        return {
            isValid: false,
            error: `File size too large. Maximum size is ${maxSizeMB}MB`
        }
    }

    return { isValid: true }
}

// Utility function to get file extension from MIME type
export const getFileExtension = (mimeType: string): string => {
    const extensions: Record<string, string> = {
        'application/pdf': 'pdf',
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/png': 'png',
        'image/gif': 'gif',
        'text/plain': 'txt',
        'application/msword': 'doc',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx'
    }
    return extensions[mimeType] || 'bin'
} 