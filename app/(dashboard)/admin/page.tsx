
import { createClient } from '@/lib/supabase/server'
import { Users, BookOpen, GraduationCap, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export default async function AdminDashboard() {
    const supabase = await createClient()

    // Parallel data fetching
    const [
        { count: studentCount },
        { count: professorCount },
        { count: courseCount },
        { data: notices, error: noticesError }
    ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'professor'),
        supabase.from('courses').select('*', { count: 'exact', head: true }),
        supabase.from('notices').select('*').order('priority', { ascending: false }).order('created_at', { ascending: false }).limit(5)
    ])

    // Debug logging
    if (noticesError) {
        console.error('Admin dashboard notices fetch error:', JSON.stringify(noticesError, null, 2))
        console.error('Error details:', {
            code: noticesError.code,
            message: noticesError.message,
            details: noticesError.details,
            hint: noticesError.hint
        })
    }
    console.log('Admin dashboard notices count:', notices?.length || 0)
    console.log('Admin dashboard notices data:', notices)

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="mt-1 text-sm text-gray-500">Manage users, courses, and announcements.</p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <div className="overflow-hidden rounded-lg bg-white p-6 shadow">
                    <div className="flex items-center">
                        <div className="flex-shrink-0 rounded-md bg-indigo-500 p-3">
                            <Users className="h-6 w-6 text-white" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                            <dl>
                                <dt className="truncate text-sm font-medium text-gray-500">Total Students</dt>
                                <dd className="text-3xl font-semibold text-gray-900">{studentCount || 0}</dd>
                            </dl>
                        </div>
                    </div>
                </div>

                <div className="overflow-hidden rounded-lg bg-white p-6 shadow">
                    <div className="flex items-center">
                        <div className="flex-shrink-0 rounded-md bg-green-500 p-3">
                            <GraduationCap className="h-6 w-6 text-white" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                            <dl>
                                <dt className="truncate text-sm font-medium text-gray-500">Active Professors</dt>
                                <dd className="text-3xl font-semibold text-gray-900">{professorCount || 0}</dd>
                            </dl>
                        </div>
                    </div>
                </div>

                <div className="overflow-hidden rounded-lg bg-white p-6 shadow">
                    <div className="flex items-center">
                        <div className="flex-shrink-0 rounded-md bg-yellow-500 p-3">
                            <BookOpen className="h-6 w-6 text-white" />
                        </div>
                        <div className="ml-5 w-0 flex-1">
                            <dl>
                                <dt className="truncate text-sm font-medium text-gray-500">Total Courses</dt>
                                <dd className="text-3xl font-semibold text-gray-900">{courseCount || 0}</dd>
                            </dl>
                        </div>
                    </div>
                </div>
            </div>

            {/* Announcements Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                        <AlertCircle className="mr-2 h-5 w-5 text-indigo-600" />
                        Recent Announcements
                    </h2>
                    <Link href="/admin/notices" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                        View all &rarr;
                    </Link>
                </div>
                {notices && notices.length > 0 ? (
                    <div className="overflow-hidden rounded-lg bg-white shadow">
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
                    <div className="rounded-lg border-2 border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
                        No announcements yet. <Link href="/admin/notices/create" className="text-indigo-600 hover:text-indigo-500">Create one</Link>
                    </div>
                )}
            </div>
        </div>
    )
}
