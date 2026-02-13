import { createClient } from '@/lib/supabase/server'
import { AlertCircle, Plus } from 'lucide-react'
import Link from 'next/link'

export default async function ProfessorNoticesPage() {
    const supabase = await createClient()

    // Fetch all notices
    const { data: notices, error } = await supabase
        .from('notices')
        .select('*')
        .order('priority', { ascending: false })
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Professor notices fetch error:', error)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
                    <p className="mt-1 text-sm text-gray-500">View all school-wide announcements.</p>
                </div>
            </div>

            <div className="overflow-hidden bg-white shadow sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                    {notices?.map((notice) => (
                        <li key={notice.id}>
                            <div className="flex items-center px-4 py-4 sm:px-6">
                                <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between">
                                    <div className="truncate">
                                        <div className="flex text-sm items-center">
                                            <p className="font-medium text-indigo-600 truncate">{notice.title}</p>
                                            {notice.priority && (
                                                <span className="ml-2 inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                                                    <AlertCircle className="mr-1 h-3 w-3" />
                                                    Priority
                                                </span>
                                            )}
                                        </div>
                                        <div className="mt-2 flex">
                                            <div className="flex items-center text-sm text-gray-500">
                                                <p>{notice.content}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-4 flex-shrink-0 sm:mt-0 sm:ml-5">
                                        <div className="flex -space-x-1 overflow-hidden">
                                            <span className="text-xs text-gray-500">
                                                {new Date(notice.created_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </li>
                    ))}
                    {(!notices || notices.length === 0) && (
                        <li className="px-4 py-8 text-center text-sm text-gray-500">
                            No announcements available.
                        </li>
                    )}
                </ul>
            </div>
        </div>
    )
}
