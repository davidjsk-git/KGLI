import { createClient } from '@/lib/supabase/server'
import { BookOpen, Users, FileText, Plus } from 'lucide-react'
import Link from 'next/link'

export default async function ProfessorDashboard() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return <div>Please log in</div>

    // Fetch courses taught by professor
    const { data: courses, error } = await supabase
        .from('courses')
        .select('*')
        .eq('professor_id', user.id)

    const courseCount = courses?.length || 0

    // Calculate total students (approximate via enrollment count)
    // Note: This needs a join or separate queries. For MVP, we can iterate or use a view.
    // Let's do a simple count of enrollments in these courses.
    let totalStudents = 0
    let totalAssignments = 0

    if (courseCount > 0) {
        const courseIds = courses!.map(c => c.id)

        const { count: enrollments } = await supabase
            .from('enrollments')
            .select('*', { count: 'exact', head: true })
            .in('course_id', courseIds)
        totalStudents = enrollments || 0

        const { count: assignments } = await supabase
            .from('assignments')
            .select('*', { count: 'exact', head: true })
            .in('course_id', courseIds)
        totalAssignments = assignments || 0
    }

    // Fetch Recent Submissions
    let recentSubmissions: any[] = []
    if (courseCount > 0) {
        const courseIds = courses!.map(c => c.id)
        const { data: submissions } = await supabase
            .from('submissions')
            .select(`
                *,
                profiles (full_name),
                assignments!inner (title, course_id)
            `)
            .in('assignments.course_id', courseIds)
            .order('submitted_at', { ascending: false })
            .limit(5)
        recentSubmissions = submissions || []
    }

    // Fetch Notices (shared with students)
    const { data: notices } = await supabase
        .from('notices')
        .select('*')
        .order('priority', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(5)

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Professor Dashboard</h1>
                    <p className="mt-1 text-sm text-gray-500">Manage your course content and student progress.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {/* Stats Cards */}
                <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6 border border-gray-100">
                    <dt className="truncate text-sm font-medium text-gray-500">Active Courses</dt>
                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">{courseCount}</dd>
                </div>
                <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6 border border-gray-100">
                    <dt className="truncate text-sm font-medium text-gray-500">Total Enrolled Students</dt>
                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">{totalStudents}</dd>
                </div>
                <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6 border border-gray-100">
                    <dt className="truncate text-sm font-medium text-gray-500">Total Assignments</dt>
                    <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">{totalAssignments}</dd>
                </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
                {/* Recent Submissions */}
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                        <FileText className="mr-2 h-5 w-5 text-indigo-600" />
                        Recent Submissions
                    </h2>
                    <div className="overflow-hidden rounded-lg bg-white shadow border border-gray-200">
                        {recentSubmissions.length > 0 ? (
                            <ul className="divide-y divide-gray-200">
                                {recentSubmissions.map((sub) => (
                                    <li key={sub.id} className="p-4 hover:bg-gray-50">
                                        <Link href={`/professor/assignments/${sub.assignment_id}`} className="block">
                                            <div className="flex items-center justify-between">
                                                <div className="truncate">
                                                    <p className="text-sm font-medium text-indigo-600 truncate">{sub.assignments.title}</p>
                                                    <p className="text-xs text-gray-500 mt-1">Submitted by {(sub.profiles as any)?.full_name}</p>
                                                </div>
                                                <div className="ml-2 flex-shrink-0">
                                                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${sub.status === 'graded' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                                        }`}>
                                                        {sub.status}
                                                    </span>
                                                </div>
                                            </div>
                                            <p className="mt-2 text-xs text-gray-400">
                                                {new Date(sub.submitted_at).toLocaleString()}
                                            </p>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="p-6 text-center text-sm text-gray-500 italic">
                                No recent submissions to show.
                            </div>
                        )}
                    </div>
                </div>

                {/* Notices Integration */}
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                        <Plus className="mr-2 h-5 w-5 text-indigo-600" />
                        Announcements
                    </h2>
                    {notices && notices.length > 0 ? (
                        <div className="overflow-hidden rounded-lg bg-white shadow border border-gray-200">
                            <ul className="divide-y divide-gray-200">
                                {notices.map((notice) => (
                                    <li key={notice.id} className="p-4">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <p className="text-sm font-medium text-gray-900">{notice.title}</p>
                                                <p className="text-xs text-gray-600 mt-1 line-clamp-2">{notice.content}</p>
                                            </div>
                                            {notice.priority && (
                                                <span className="ml-2 inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
                                                    Priority
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2">
                                            {new Date(notice.created_at).toLocaleDateString()}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ) : (
                        <div className="rounded-lg bg-white p-6 shadow border border-gray-200 text-center text-sm text-gray-500 italic">
                            No announcements at this time.
                        </div>
                    )}
                </div>
            </div>

            {/* Content Area */}
            {courseCount === 0 ? (
                <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
                    <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-semibold text-gray-900">No courses assigned</h3>
                    <p className="mt-1 text-sm text-gray-500">You haven't been assigned to any courses yet.</p>
                    <div className="mt-6">
                        <p className="text-sm text-indigo-600">Contact the Administrator to get started.</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    <h2 className="text-lg font-medium leading-6 text-gray-900">Your Courses</h2>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {courses?.map((course) => (
                            <Link key={course.id} href={`/professor/courses/${course.id}`} className="block group">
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
                                            View Details <span aria-hidden="true">&rarr;</span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
