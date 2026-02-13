
'use client'

import { Download, FileText, ExternalLink } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

// Helper component to async fetch signed URLs
export default function AttachmentList({
    supabase,
    fileUrl
}: {
    supabase: any,
    fileUrl: string
}) {
    const [files, setFiles] = useState<{ name: string, url: string }[]>([])

    useEffect(() => {
        const processFiles = async () => {
            let paths: string[] = []
            try {
                // Try parsing as JSON array first
                const parsed = JSON.parse(fileUrl)
                if (Array.isArray(parsed)) {
                    paths = parsed
                } else {
                    paths = [fileUrl]
                }
            } catch {
                // Not JSON, treat as single string (legacy URL)
                paths = [fileUrl]
            }

            const resolvedFiles = await Promise.all(paths.map(async (path) => {
                // Check if it's already a full URL (legacy or external link)
                if (path.startsWith('http')) {
                    return { name: 'External Link', url: path }
                }

                // Otherwise it is a storage path, get signed URL
                const { data, error } = await supabase.storage
                    .from('assignments')
                    .createSignedUrl(path, 3600) // 1 hour expiry

                if (error || !data) {
                    console.error('Error signing URL:', error)
                    return { name: 'Error loading file', url: '#' }
                }

                // Extract filename from path
                const name = path.split('/').pop() || 'File'
                return { name: name, url: data.signedUrl }
            }))

            setFiles(resolvedFiles)
        }

        processFiles()
    }, [fileUrl, supabase])

    return (
        <div className="space-y-2">
            {files.map((file, idx) => (
                <a
                    key={idx}
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center p-2 rounded-md border border-gray-200 hover:bg-gray-50 bg-white"
                >
                    {file.url.startsWith('http') && !file.url.includes('supabase') ? (
                        <ExternalLink className="mr-3 h-5 w-5 text-gray-400" />
                    ) : (
                        <Download className="mr-3 h-5 w-5 text-indigo-500" />
                    )}
                    <span className="text-sm font-medium text-gray-700 truncate max-w-xs">{file.name}</span>
                </a>
            ))}
        </div>
    )
}
