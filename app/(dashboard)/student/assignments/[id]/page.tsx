'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Loader2, Upload, FileText, CheckCircle, Clock } from 'lucide-react'
import { Database } from '@/types/supabase'

type Assignment = Database['public']['Tables']['assignments']['Row'] & {
    courses: Database['public']['Tables']['courses']['Row'] | null
}
type Submission = Database['public']['Tables']['submissions']['Row']

export default function StudentAssignmentPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params)
    const router = useRouter()
    const supabase = createClient()
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [assignment, setAssignment] = useState<Assignment | null>(null)
    const [submission, setSubmission] = useState<Submission | null>(null)
    const [files, setFiles] = useState<File[]>([])
    const [formData, setFormData] = useState({
        content: '',
    })

    useEffect(() => {
        const fetchData = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            // Fetch assignment
            const { data: assignmentData } = await supabase
                .from('assignments')
                .select('*, courses(title, code)')
                .eq('id', id)
                .single()

            setAssignment(assignmentData as any)

            // Fetch existing submission
            const { data: submissionData } = await supabase
                .from('submissions')
                .select('*')
                .eq('assignment_id', id)
                .eq('student_id', user.id)
                .single()

            setSubmission(submissionData)
            setLoading(false)
        }
        fetchData()
    }, [id])

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files)
            setFiles(prev => [...prev, ...newFiles])
        }
    }

    const removeFile = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (files.length === 0 && !formData.content) {
            alert('Please provide either files or text content.')
            return
        }
        setSubmitting(true)

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('Not authenticated')

            const uploadedFiles: { name: string, path: string }[] = []

            // Upload files to Supabase Storage
            for (const file of files) {
                const fileExt = file.name.split('.').pop()
                const uniqueId = Math.random().toString(36).substring(2, 9)
                const fileName = `${user.id}/${id}/${uniqueId}.${fileExt}`

                const { error: uploadError, data } = await supabase.storage
                    .from('assignments')
                    .upload(fileName, file)

                if (uploadError) throw uploadError

                if (data?.path) {
                    uploadedFiles.push({
                        name: file.name, // Original filename
                        path: data.path
                    })
                }
            }

            const { error } = await supabase.from('submissions').insert({
                assignment_id: id,
                student_id: user.id,
                file_url: JSON.stringify(uploadedFiles), // Store as array of objects
                content: formData.content,
                status: 'submitted'
            })

            if (error) throw error

            router.refresh()
            window.location.reload()
        } catch (error: any) {
            console.error('Error submitting assignment:', error)
            alert(`Failed to submit: ${error.message}`)
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) return <div className="p-8">Loading...</div>
    if (!assignment) return <div className="p-8">Assignment not found</div>

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">{assignment.title}</h1>
                <p className="text-gray-500">{(assignment.courses as any)?.code} - {(assignment.courses as any)?.title}</p>
                <div className="mt-2 text-sm text-gray-500">
                    Due: {assignment.due_date ? new Date(assignment.due_date).toLocaleString() : 'No Due Date'}
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Instructions</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{assignment.description}</p>
            </div>

            {submission ? (
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200 space-y-6">
                    <div className="flex items-center justify-between border-b pb-4">
                        <h2 className="text-xl font-bold text-gray-900">Your Submission</h2>
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${submission.status === 'graded' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                            {submission.status === 'graded' ? <CheckCircle className="mr-2 h-4 w-4" /> : <Clock className="mr-2 h-4 w-4" />}
                            {submission.status === 'graded' ? 'Graded' : 'Submitted'}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="text-sm font-medium text-gray-500">Submitted at</h3>
                            <p className="mt-1 text-gray-900">{new Date(submission.submitted_at).toLocaleString()}</p>
                        </div>
                        {submission.score !== null && (
                            <div>
                                <h3 className="text-sm font-medium text-gray-500">Score</h3>
                                <p className="mt-1 text-3xl font-bold text-indigo-600">{submission.score}</p>
                            </div>
                        )}
                    </div>

                    {submission.content && (
                        <div className="bg-gray-50 p-4 rounded-md">
                            <h3 className="text-sm font-medium text-gray-900 mb-2">Content:</h3>
                            <p className="text-gray-700 whitespace-pre-wrap">{submission.content}</p>
                        </div>
                    )}

                    {submission.file_url && (
                        <div>
                            <h3 className="text-sm font-medium text-gray-500 mb-3">Attachments</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {(() => {
                                    try {
                                        const parsedFiles = JSON.parse(submission.file_url);
                                        if (Array.isArray(parsedFiles)) {
                                            return parsedFiles.map((fileObj: any, idx) => {
                                                const fileName = typeof fileObj === 'string' ? fileObj.split('/').pop() : fileObj.name;
                                                return (
                                                    <div key={idx} className="flex items-center p-3 rounded-lg border border-indigo-50 bg-indigo-50/30 group">
                                                        <FileText className="mr-3 h-5 w-5 text-indigo-500" />
                                                        <span className="text-sm text-gray-700 truncate flex-1 font-medium">{fileName}</span>
                                                    </div>
                                                )
                                            })
                                        }
                                        return <a href={submission.file_url} target="_blank" className="text-indigo-600 hover:underline">{submission.file_url}</a>
                                    } catch {
                                        return <a href={submission.file_url} target="_blank" className="text-indigo-600 hover:underline">{submission.file_url}</a>
                                    }
                                })()}
                            </div>
                        </div>
                    )}

                    {submission.feedback && (
                        <div className="bg-blue-50 p-4 rounded-md border border-blue-100">
                            <h3 className="text-sm font-medium text-blue-900 mb-2">Professor Feedback</h3>
                            <p className="text-blue-800 whitespace-pre-wrap">{submission.feedback}</p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Submit Assignment</h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Attach Files</label>
                            <div className="mt-1 flex justify-center rounded-md border-2 border-dashed border-gray-300 px-6 pt-5 pb-6">
                                <div className="space-y-1 text-center">
                                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                                    <div className="flex text-sm text-gray-600">
                                        <label
                                            htmlFor="file-upload"
                                            className="relative cursor-pointer rounded-md bg-white font-medium text-indigo-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:text-indigo-500"
                                        >
                                            <span>Upload a file</span>
                                            <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple onChange={handleFileChange} />
                                        </label>
                                        <p className="pl-1">or drag and drop</p>
                                    </div>
                                    <p className="text-xs text-gray-500">PDF, DOC, PNG, JPG up to 10MB</p>
                                </div>
                            </div>
                            {files.length > 0 && (
                                <div className="mt-4 space-y-2">
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Selected Files</p>
                                    <ul className="divide-y divide-gray-100 rounded-md border border-gray-200">
                                        {files.map((file, index) => (
                                            <li key={index} className="flex items-center justify-between py-2 pl-3 pr-4 text-sm">
                                                <div className="flex w-0 flex-1 items-center">
                                                    <FileText className="h-5 w-5 flex-shrink-0 text-gray-400" aria-hidden="true" />
                                                    <span className="ml-2 w-0 flex-1 truncate">{file.name}</span>
                                                </div>
                                                <div className="ml-4 flex-shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => removeFile(index)}
                                                        className="font-medium text-red-600 hover:text-red-500"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        <div>
                            <label htmlFor="content" className="block text-sm font-medium text-gray-700">Comments / Text Submission</label>
                            <textarea
                                id="content"
                                rows={5}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                placeholder="Type your submission here..."
                                value={formData.content}
                                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full flex justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
                        >
                            {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Submit Assignment'}
                        </button>
                    </form>
                </div>
            )}
        </div>
    )
}
