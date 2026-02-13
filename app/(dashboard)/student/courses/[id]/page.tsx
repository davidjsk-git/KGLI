
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { FileText, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { notFound } from 'next/navigation'

export default async function CourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = createClient()
    const { data: { user } } = await (await supabase).auth.getUser()

    if (!user) return <div>Please log in</div>

    // Fetch enrollment to verify access and get grade
    const { data: enrollment } = await (await supabase)
        .from('enrollments')
        .select('*, courses(*, profiles(full_name))')
        .eq('course_id', id)
        .eq('student_id', user.id)
        .single()

    if (!enrollment) notFound()

    const course = enrollment.courses as any

    // Fetch assignments with my submissions
    const { data: assignments } = await (await supabase)
        .from('assignments')
        .select('*')
        .eq('course_id', id)
        .order('due_date', { ascending: true })

    // Fetch my submissions
    const { data: mySubmissions } = await (await supabase)
        .from('submissions')
        .select('*')
        .in('assignment_id', assignments?.map(a => a.id) || [])
        .eq('student_id', user.id)

    // Merge
    const assignmentsWithStatus = assignments?.map(assignment => {
        const submission = mySubmissions?.find(s => s.assignment_id === assignment.id)
        return { ...assignment, submission }
    })

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">{course.code}: {course.title}</h1>
                <p className="text-gray-500">Professor {course.profiles?.full_name} • {course.semester}</p>

                {enrollment.grade && (
                    <div className="mt-4 inline-flex items-center rounded-md bg-green-50 px-4 py-2 text-sm font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                        Final Grade: {enrollment.grade}
                    </div>
                )}
            </div>

            <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <FileText className="mr-2 h-5 w-5" />
                    Assignments
                </h2>

                <div className="overflow-hidden rounded-lg bg-white shadow border border-gray-200">
                    <ul className="divide-y divide-gray-200">
                        {assignmentsWithStatus?.map((item) => {
                            const info = item
                            const sub = item.submission
                            const isSubmitted = !!sub
                            const isGraded = sub?.status === 'graded'

                            return (
                                <li key={info.id}>
                                    <Link
                                        href={`/student/assignments/${info.id}`}
                                        className="block hover:bg-gray-50"
                                    >
                                        <div className="px-4 py-4 sm:px-6">
                                            <div className="flex items-center justify-between">
                                                <p className="truncate text-sm font-medium text-indigo-600">{info.title}</p>
                                                <div className="ml-2 flex flex-shrink-0">
                                                    {isGraded ? (
                                                        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                                                            <CheckCircle className="mr-1 h-3 w-3" />
                                                            Score: {sub.score}
                                                        </span>
                                                    ) : isSubmitted ? (
                                                        <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">
                                                            <Clock className="mr-1 h-3 w-3" />
                                                            Submitted
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
                                                            <AlertCircle className="mr-1 h-3 w-3" />
                                                            Pending
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="mt-2 sm:flex sm:justify-between">
                                                <div className="sm:flex">
                                                    <p className="text-xs text-gray-500">
                                                        Due: {info.due_date ? new Date(info.due_date).toLocaleDateString() : 'No Due Date'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                </li>
                            )
                        })}
                        {(!assignmentsWithStatus || assignmentsWithStatus.length === 0) && (
                            <li className="px-4 py-6 text-center text-sm text-gray-500">
                                No assignments for this course.
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    )
}
