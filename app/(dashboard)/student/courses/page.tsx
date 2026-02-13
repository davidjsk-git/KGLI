
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function StudentCoursesPage() {
    const supabase = createClient()
    const { data: { user } } = await (await supabase).auth.getUser()

    if (!user) return <div>Please log in</div>

    const { data: enrollments } = await (await supabase)
        .from('enrollments')
        .select('*, courses(*, profiles(full_name))')
        .eq('student_id', user.id)
        .order('enrolled_at', { ascending: false })

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">My Courses</h1>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {enrollments?.map((enrollment) => {
                    const course = enrollment.courses as any
                    return (
                        <Link
                            key={course.id}
                            href={`/student/courses/${course.id}`}
                            className="block group"
                        >
                            <div className="overflow-hidden rounded-lg bg-white shadow transition-shadow hover:shadow-md border border-gray-200">
                                <div className="p-6">
                                    <div className="flex items-center justify-between">
                                        <span className="inline-flex rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-800">
                                            {course.code}
                                        </span>
                                        <span className="text-sm text-gray-500">{course.semester}</span>
                                    </div>
                                    <h3 className="mt-4 text-lg font-medium text-gray-900 group-hover:text-indigo-600">
                                        {course.title}
                                    </h3>
                                    <p className="mt-2 text-sm text-gray-500 line-clamp-2">
                                        Professor: {course.profiles?.full_name}
                                    </p>
                                    <div className="mt-4 flex items-center justify-between text-sm">
                                        <span className="text-gray-500">{course.credits} Credits</span>
                                        {enrollment.grade ? (
                                            <span className="font-semibold text-green-600">Grade: {enrollment.grade}</span>
                                        ) : (
                                            <span className="text-gray-400">In Progress</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Link>
                    )
                })}
                {(!enrollments || enrollments.length === 0) && (
                    <div className="col-span-full rounded-lg bg-gray-50 p-12 text-center">
                        <h3 className="text-sm font-medium text-gray-900">No courses enrolled</h3>
                        <p className="mt-1 text-sm text-gray-500">You are not enrolled in any courses yet.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
