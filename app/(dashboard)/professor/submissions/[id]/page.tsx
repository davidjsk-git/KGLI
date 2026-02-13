
'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Loader2, Download, ExternalLink, ChevronLeft } from 'lucide-react'
import { Database } from '@/types/supabase'
import AttachmentList from './AttachmentList'

type SubmissionWithProfile = Database['public']['Tables']['submissions']['Row'] & {
    profiles: Database['public']['Tables']['profiles']['Row'] | null
    assignments: Database['public']['Tables']['assignments']['Row'] | null
}

export default function GradeSubmissionPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params)
    const router = useRouter()
    const supabase = createClient()
    const [loading, setLoading] = useState(false)
    const [submission, setSubmission] = useState<SubmissionWithProfile | null>(null)
    const [gradeData, setGradeData] = useState({
        score: '',
        feedback: '',
    })

    useEffect(() => {
        const fetchSubmission = async () => {
            const { data } = await supabase
                .from('submissions')
                .select('*, profiles(*), assignments(*)')
                .eq('id', id)
                .single()

            if (data) {
                setSubmission(data as any) // Type assertion due to join complexity
                setGradeData({
                    score: data.score?.toString() || '',
                    feedback: data.feedback || '',
                })
            }
        }
        fetchSubmission()
    }, [id])

    const getGrade = (score: number) => {
        if (score >= 97) return 'A'
        if (score >= 94) return 'A-'
        if (score >= 91) return 'B+'
        if (score >= 88) return 'B'
        if (score >= 85) return 'B-'
        if (score >= 80) return 'C+'
        if (score >= 70) return 'C'
        return 'F'
    }

    const handleGrade = async (e: React.FormEvent) => {
        e.preventDefault()
        const score = parseFloat(gradeData.score)

        if (isNaN(score)) {
            alert('Please enter a valid numeric score.')
            return
        }

        if (!submission?.assignment_id) {
            alert('Error: Assignment ID not found.')
            return
        }

        const grade = getGrade(score)
        // Combine category feedback with the grade for the "총평" (Total Feedback)
        const totalFeedback = `[총평] 등급: ${grade}\n${gradeData.feedback}`

        setLoading(true)

        try {
            console.log('Sending update to Supabase...')
            const { error } = await supabase
                .from('submissions')
                .update({
                    score: score,
                    feedback: totalFeedback,
                    status: 'graded',
                    graded_at: new Date().toISOString(),
                })
                .eq('id', id)

            if (error) {
                console.error('Supabase update error:', error)
                throw error
            }

            console.log('Update successful, redirecting...')
            // Use window.location for a hard refresh to ensure the hang doesn't happen in Next.js router
            window.location.href = `/professor/assignments/${submission.assignment_id}`
        } catch (error: any) {
            console.error('Error grading submission:', error)
            alert(`Failed to submit grade: ${error.message || 'Unknown error'}`)
            setLoading(false)
        }
    }

    if (!submission) return <div className="p-8">Loading...</div>

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <button
                onClick={() => router.back()}
                className="flex items-center text-sm text-gray-500 hover:text-gray-900"
            >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Back to Assignment
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Submission Details */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                        <h1 className="text-xl font-bold text-gray-900 mb-2">
                            Submission by {(submission.profiles as any)?.full_name}
                        </h1>
                        <p className="text-sm text-gray-500 mb-4">
                            Submitted on {new Date(submission.submitted_at).toLocaleString()}
                        </p>

                        <div className="prose max-w-none bg-gray-50 p-4 rounded-md">
                            <h3 className="text-sm font-medium text-gray-900 mb-2">Student Comment/Content:</h3>
                            <p className="text-gray-700 whitespace-pre-wrap">{submission.content || 'No text content.'}</p>
                        </div>

                        {/* File Attachments Logic */}
                        <div className="mt-4">
                            <h3 className="text-sm font-medium text-gray-900 mb-2">Attachments:</h3>
                            {submission.file_url ? (
                                <div className="space-y-2">
                                    <AttachmentList supabase={supabase} fileUrl={submission.file_url} />
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500">No files attached.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Grading Form */}
                <div className="space-y-6">
                    <form onSubmit={handleGrade} className="bg-white p-6 rounded-lg shadow border border-gray-200 sticky top-6">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">Grade Submission</h2>

                        <div className="space-y-4">
                            <div>
                                <label htmlFor="score" className="block text-sm font-medium text-gray-700">Score</label>
                                <input
                                    type="number"
                                    id="score"
                                    required
                                    step="0.1"
                                    min="0"
                                    max="100"
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                    value={gradeData.score}
                                    onChange={(e) => setGradeData({ ...gradeData, score: e.target.value })}
                                    placeholder="0-100"
                                />
                            </div>

                            <div>
                                <label htmlFor="feedback" className="block text-sm font-medium text-gray-700">Feedback</label>
                                <textarea
                                    id="feedback"
                                    rows={6}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                                    value={gradeData.feedback}
                                    onChange={(e) => setGradeData({ ...gradeData, feedback: e.target.value })}
                                    placeholder="Enter detailed feedback here..."
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
                            >
                                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Submit Grade'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}
