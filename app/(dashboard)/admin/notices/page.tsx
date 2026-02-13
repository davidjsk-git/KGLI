
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, Trash, AlertCircle, Pin } from 'lucide-react'
import { revalidatePath } from 'next/cache'

export default async function AdminNoticesPage() {
    const supabase = await createClient()

    // Fetch notices
    const { data: notices } = await supabase
        .from('notices')
        .select('*')
        .order('created_at', { ascending: false })

    // Server Action for deleting
    async function deleteNotice(formData: FormData) {
        'use server'
        const id = formData.get('id') as string
        const supabase = await createClient()
        await supabase.from('notices').delete().eq('id', id)
        revalidatePath('/admin/notices')
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
                    <p className="mt-1 text-sm text-gray-500">Manage school-wide notices and updates.</p>
                </div>
                <Link
                    href="/admin/notices/create"
                    className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    New Announcement
                </Link>
            </div>

            <div className="overflow-hidden bg-white shadow sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                    {notices?.map((notice) => (
                        <li key={notice.id}>
                            <div className="flex items-center px-4 py-4 sm:px-6">
                                <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between">
                                    <div className="truncate">
                                        <div className="flex text-sm">
                                            <p className="font-medium text-indigo-600 truncate">{notice.title}</p>
                                            {notice.priority && (
                                                <p className="ml-1 flex-shrink-0 font-normal text-gray-500">
                                                    <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                                                        <Pin className="mr-1 h-3 w-3" />
                                                        Priority
                                                    </span>
                                                </p>
                                            )}
                                        </div>
                                        <div className="mt-2 flex">
                                            <div className="flex items-center text-sm text-gray-500">
                                                <AlertCircle className="mr-1.5 h-4 w-4 flex-shrink-0 text-gray-400" />
                                                <p className="truncate">{notice.content}</p>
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
                                <div className="ml-5 flex-shrink-0">
                                    <form action={deleteNotice}>
                                        <input type="hidden" name="id" value={notice.id} />
                                        <button
                                            type="submit"
                                            className="text-gray-400 hover:text-red-500"
                                            title="Delete Notice"
                                        >
                                            <Trash className="h-5 w-5" />
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </li>
                    ))}
                    {(!notices || notices.length === 0) && (
                        <li className="px-4 py-8 text-center text-sm text-gray-500">
                            No announcements created yet.
                        </li>
                    )}
                </ul>
            </div>
        </div>
    )
}
