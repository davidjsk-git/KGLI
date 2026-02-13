
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'


export default async function ProfessorCoursesPage() {
    const supabase = createClient()
    const { data: { user } } = await (await supabase).auth.getUser()

    if (!user) return <div>Please log in</div>

    const { data: courses } = await (await supabase)
        .from('courses')
        .select('*')
        .eq('professor_id', user.id)
        .order('created_at', { ascending: false })

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">My Courses</h1>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {courses?.map((course) => (
                    <Link
                        key={course.id}
                        href={`/professor/courses/${course.id}`}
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
                                    {course.description || 'No description available'}
                                </p>
                                <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                                    <span>{course.credits} Credits</span>
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
                {(!courses || courses.length === 0) && (
                    <div className="col-span-full rounded-lg bg-gray-50 p-12 text-center">
                        <h3 className="text-sm font-medium text-gray-900">No courses assigned</h3>
                        <p className="mt-1 text-sm text-gray-500">You haven't been assigned to any courses yet.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
