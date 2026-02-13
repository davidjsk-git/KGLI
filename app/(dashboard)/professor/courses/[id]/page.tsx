
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, Users, FileText } from 'lucide-react'
import { notFound } from 'next/navigation'

export default async function CourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = createClient()
    const { data: { user } } = await (await supabase).auth.getUser()

    if (!user) return <div>Please log in</div>

    // Fetch course details
    const { data: course } = await (await supabase)
        .from('courses')
        .select('*')
        .eq('id', id)
        .single()

    if (!course) notFound()

    // Verify ownership
    if (course.professor_id !== user.id) {
        return <div>Unauthorized</div>
    }

    // Fetch enrollments (Roster)
    const { data: enrollments } = await (await supabase)
        .from('enrollments')
        .select('*, profiles:student_id(full_name, email, student_id)')
        .eq('course_id', id)

    // Fetch assignments
    const { data: assignments } = await (await supabase)
        .from('assignments')
        .select('*')
        .eq('course_id', id)
        .order('due_date', { ascending: true })

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">{course.code}: {course.title}</h1>
                <p className="text-gray-500">{course.semester}</p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
                {/* Assignments Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                            <FileText className="mr-2 h-5 w-5" />
                            Assignments
                        </h2>
                        <Link
                            href={`/professor/courses/${id}/assignments/create`}
                            className="flex items-center rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
                        >
                            <Plus className="mr-1.5 h-4 w-4" />
                            Add
                        </Link>
                    </div>

                    <div className="overflow-hidden rounded-lg bg-white shadow border border-gray-200">
                        <ul className="divide-y divide-gray-200">
                            {assignments?.map((assignment) => (
                                <li key={assignment.id}>
                                    <Link
                                        href={`/professor/assignments/${assignment.id}`}
                                        className="block hover:bg-gray-50"
                                    >
                                        <div className="px-4 py-4 sm:px-6">
                                            <div className="flex items-center justify-between">
                                                <p className="truncate text-sm font-medium text-indigo-600">{assignment.title}</p>
                                                <div className="ml-2 flex flex-shrink-0">
                                                    <p className="inline-flex rounded-full bg-green-100 px-2 text-xs font-semibold leading-5 text-green-800">
                                                        {assignment.due_date ? new Date(assignment.due_date).toLocaleDateString() : 'No Due Date'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="mt-2 sm:flex sm:justify-between">
                                                <div className="sm:flex">
                                                    <p className="text-xs text-gray-500 line-clamp-1">{assignment.description}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                </li>
                            ))}
                            {(!assignments || assignments.length === 0) && (
                                <li className="px-4 py-6 text-center text-sm text-gray-500">
                                    No assignments yet.
                                </li>
                            )}
                        </ul>
                    </div>
                </div>

                {/* Roster Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                            <Users className="mr-2 h-5 w-5" />
                            Student Roster
                        </h2>
                        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">
                            {enrollments?.length || 0} Students
                        </span>
                    </div>

                    <div className="overflow-hidden rounded-lg bg-white shadow border border-gray-200">
                        <ul className="divide-y divide-gray-200">
                            {enrollments?.map((enrollment) => (
                                <li key={enrollment.id} className="px-4 py-4 sm:px-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">
                                                {(enrollment.profiles as any)?.full_name || 'Unknown User'}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {(enrollment.profiles as any)?.student_id || 'No ID'}
                                            </p>
                                        </div>
                                        <div>
                                            {enrollment.grade ? (
                                                <span className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10">
                                                    Grade: {enrollment.grade}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-gray-400">Not Graded</span>
                                            )}
                                        </div>
                                    </div>
                                </li>
                            ))}
                            {(!enrollments || enrollments.length === 0) && (
                                <li className="px-4 py-6 text-center text-sm text-gray-500">
                                    No students enrolled yet.
                                </li>
                            )}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}
