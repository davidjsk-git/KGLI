
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Download, CheckCircle, XCircle, Clock } from 'lucide-react'

export default async function AssignmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = createClient()

    // Fetch assignment details
    const { data: assignment } = await (await supabase)
        .from('assignments')
        .select('*, courses(title, code)')
        .eq('id', id)
        .single()

    if (!assignment) notFound()

    // Fetch submissions with student profiles
    // Note: We need a left join to see all students, but for now let's just show submitted ones.
    // In a real LMS, we'd want to query all enrollments and then join submissions to show who hasn't submitted too.
    // For this MVP, we will query submissions.
    const { data: submissions } = await (await supabase)
        .from('submissions')
        .select('*, profiles(full_name, student_id)')
        .eq('assignment_id', id)
        .order('submitted_at', { ascending: false })

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{assignment.title}</h1>
                    <p className="text-gray-500">{(assignment.courses as any)?.code} - {(assignment.courses as any)?.title}</p>
                </div>
                <div className="text-sm text-gray-500">
                    Due: {assignment.due_date ? new Date(assignment.due_date).toLocaleDateString() : 'No Due Date'}
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Description</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{assignment.description}</p>
            </div>

            <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900">Submissions ({submissions?.length || 0})</h2>

                <div className="overflow-hidden rounded-lg bg-white shadow border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Grade</span></th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {submissions?.map((submission) => (
                                <tr key={submission.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">{(submission.profiles as any)?.full_name}</div>
                                        <div className="text-xs text-gray-500">{(submission.profiles as any)?.student_id}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {new Date(submission.submitted_at).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${submission.status === 'graded' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {submission.status === 'graded' ? <CheckCircle className="mr-1 h-3 w-3" /> : <Clock className="mr-1 h-3 w-3" />}
                                            {submission.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {submission.score !== null ? submission.score : '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <Link
                                            href={`/professor/submissions/${submission.id}`}
                                            className="text-indigo-600 hover:text-indigo-900 font-semibold"
                                        >
                                            Grade
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {(!submissions || submissions.length === 0) && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-10 text-center text-sm text-gray-500">
                                        No submissions found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
