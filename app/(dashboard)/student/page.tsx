import { createClient } from '@/lib/supabase/server'
import { BookOpen, AlertCircle, CheckCircle, Circle, Clock, Calendar } from 'lucide-react'
import Link from 'next/link'

export default async function StudentDashboard() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return <div>Please log in</div>

    // Fetch all courses
    const { data: allCourses } = await supabase
        .from('courses')
        .select('*')
        .order('code', { ascending: true })

    // Fetch student enrollments
    const { data: enrollments } = await supabase
        .from('enrollments')
        .select('*')
        .eq('student_id', user.id)

    // Categorize courses
    const enrollmentMap = new Map(enrollments?.map(e => [e.course_id, e]))

    const inProgressCourses = []
    const completedCourses = []
    const notCompletedCourses = []

    if (allCourses) {
        for (const course of allCourses) {
            const enrollment = enrollmentMap.get(course.id)
            if (enrollment) {
                if (enrollment.grade) {
                    completedCourses.push({ ...course, grade: enrollment.grade })
                } else {
                    inProgressCourses.push(course)
                }
            } else {
                notCompletedCourses.push(course)
            }
        }
    }

    // Fetch upcoming assignments (existing logic)
    const now = new Date().toISOString()
    const { data: upcomingAssignments } = await supabase
        .from('assignments')
        .select('*, courses!inner(enrollments!inner(student_id))')
        .eq('courses.enrollments.student_id', user.id)
        .gt('due_date', now)
        .order('due_date', { ascending: true })
        .limit(5)

    // Fetch notices from database
    const { data: notices } = await supabase
        .from('notices')
        .select('*')
        .order('priority', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(5)

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Student Dashboard</h1>
                <p className="mt-1 text-sm text-gray-500">Track your academic progress and manage your courses.</p>
            </div>

            {/* In Progress Courses */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                        <Clock className="mr-2 h-5 w-5 text-indigo-600" />
                        In Progress ({inProgressCourses.length})
                    </h2>
                </div>
                {inProgressCourses.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {inProgressCourses.map((course) => (
                            <Link key={course.id} href={`/student/courses/${course.id}`} className="block group">
                                <div className="rounded-lg bg-white shadow ring-1 ring-gray-900/5 transition duration-200 hover:ring-indigo-500/50 hover:shadow-md">
                                    <div className="p-6">
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex rounded-full bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/10">
                                                {course.code}
                                            </span>
                                            <span className="text-xs text-gray-500">{course.semester}</span>
                                        </div>
                                        <h3 className="mt-4 text-lg font-semibold leading-7 tracking-tight text-gray-900 group-hover:text-indigo-600">
                                            {course.title}
                                        </h3>
                                        <p className="mt-2 text-sm text-gray-500 line-clamp-2">
                                            {course.description || 'No description provided.'}
                                        </p>
                                    </div>
                                    <div className="bg-gray-50 px-6 py-4 rounded-b-lg border-t border-gray-100">
                                        <div className="text-sm font-medium text-indigo-600 group-hover:text-indigo-500">
                                            Go to Course <span aria-hidden="true">&rarr;</span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-lg border-2 border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
                        No courses currently in progress.
                    </div>
                )}
            </div>

            {/* Completed Courses */}
            <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <CheckCircle className="mr-2 h-5 w-5 text-green-600" />
                    Completed ({completedCourses.length})
                </h2>
                {completedCourses.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {completedCourses.map((course) => (
                            <div key={course.id} className="rounded-lg bg-gray-50 shadow ring-1 ring-gray-900/5 opacity-75">
                                <div className="p-6">
                                    <div className="flex items-center justify-between">
                                        <span className="inline-flex rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/10">
                                            {course.code}
                                        </span>
                                        <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                                            Grade: {course.grade}
                                        </span>
                                    </div>
                                    <h3 className="mt-4 text-lg font-semibold leading-7 tracking-tight text-gray-900">
                                        {course.title}
                                    </h3>
                                    <p className="mt-2 text-sm text-gray-500">
                                        {course.semester} • {course.credits} Credits
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-gray-500 pl-2">No completed courses yet.</p>
                )}
            </div>

            {/* Not Completed / Available Courses */}
            <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Circle className="mr-2 h-5 w-5 text-gray-400" />
                    Available / Not Taken ({notCompletedCourses.length})
                </h2>
                <div className="overflow-hidden bg-white shadow ring-1 ring-gray-900/5 sm:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-300">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Code</th>
                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Title</th>
                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Credits</th>
                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Semester</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                            {notCompletedCourses.map((course) => (
                                <tr key={course.id}>
                                    <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">{course.code}</td>
                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{course.title}</td>
                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{course.credits}</td>
                                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{course.semester}</td>
                                </tr>
                            ))}
                            {notCompletedCourses.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="py-4 text-center text-sm text-gray-500">
                                        You are enrolled in all available courses.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Announcements & Deadlines (Retained) */}
            <div className="grid gap-8 lg:grid-cols-2 pt-4 border-t border-gray-200">
                {/* Announcements Section */}
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                        <AlertCircle className="mr-2 h-5 w-5 text-indigo-600" />
                        Announcements
                    </h2>
                    <div className="overflow-hidden rounded-lg bg-white shadow">
                        <div className="p-6">
                            {notices && notices.length > 0 ? (
                                <ul className="space-y-4">
                                    {notices.map((notice) => (
                                        <li key={notice.id} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-gray-900">{notice.title}</p>
                                                    <p className="text-xs text-gray-600 mt-1">{notice.content}</p>
                                                </div>
                                                {notice.priority && (
                                                    <span className="ml-2 inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
                                                        Priority
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {new Date(notice.created_at).toLocaleDateString()}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-gray-500">No announcements at this time.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Upcoming Deadlines */}
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                        <Calendar className="mr-2 h-5 w-5 text-orange-600" />
                        Upcoming Deadlines
                    </h2>
                    <div className="overflow-hidden rounded-lg bg-white shadow">
                        {upcomingAssignments && upcomingAssignments.length > 0 ? (
                            <ul className="divide-y divide-gray-200">
                                {upcomingAssignments.map((assignment: any) => (
                                    <li key={assignment.id} className="p-4 hover:bg-gray-50">
                                        <div className="flex justify-between">
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">{assignment.title}</p>
                                            </div>
                                            <p className="text-sm text-gray-500">
                                                {new Date(assignment.due_date).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="p-6 text-center text-gray-500 text-sm">
                                <p>No immediate deadlines.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
