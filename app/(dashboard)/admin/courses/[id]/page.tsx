
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, Trash, Users } from 'lucide-react'
import { notFound } from 'next/navigation'
import AddStudentForm from './AddStudentForm'
import AdminGradeInput from './AdminGradeInput'

export default async function CourseEnrollmentPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = createClient()

    // Fetch course details
    const { data: course } = await (await supabase)
        .from('courses')
        .select('*, profiles(full_name)')
        .eq('id', id)
        .single()

    if (!course) notFound()

    // Fetch enrollments
    const { data: enrollments } = await (await supabase)
        .from('enrollments')
        .select('*, profiles(id, full_name, student_id)')
        .eq('course_id', id)

    // Fetch all students (for the add form - passed as prop or fetched in client component)
    // For simplicity, let's fetch here and pass to Client Component
    const { data: allStudents } = await (await supabase)
        .from('profiles')
        .select('*')
        .eq('role', 'student')

    // Filter out already enrolled students
    const enrolledStudentIds = new Set(enrollments?.map(e => (e.profiles as any)?.id))
    // Typecasting profile here as 'any' because join types can be tricky
    // Real implementation should define proper Join types

    const availableStudents = allStudents?.filter(s => !enrolledStudentIds.has(s.id)) || []

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Manage Course: {course.code}</h1>
                <p className="text-gray-500">{course.title} • {course.semester} • {(course.profiles as any)?.full_name}</p>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* Left Col: Enrollment List */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                            <Users className="mr-2 h-5 w-5" />
                            Enrolled Students ({enrollments?.length || 0})
                        </h2>
                    </div>

                    <div className="overflow-hidden rounded-lg bg-white shadow border border-gray-200">
                        <ul className="divide-y divide-gray-200">
                            {enrollments?.map((enrollment) => (
                                <li key={enrollment.id} className="px-4 py-4 sm:px-6 flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            {(enrollment.profiles as any)?.full_name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {(enrollment.profiles as any)?.student_id || 'No ID'}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <p className="text-xs text-gray-500 mb-1">Grade</p>
                                            <AdminGradeInput
                                                enrollmentId={enrollment.id}
                                                currentGrade={enrollment.grade}
                                            />
                                        </div>
                                        {/* Delete enrollment button would go here */}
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

                {/* Right Col: Add Student Form */}
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-gray-900">Enroll Student</h2>
                    <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                        <AddStudentForm courseId={id} availableStudents={availableStudents} />
                    </div>
                </div>
            </div>
        </div>
    )
}
