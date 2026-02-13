import { createClient } from '@/lib/supabase/server'
import { Pencil, UserPlus } from 'lucide-react'
import Link from 'next/link'
import DeleteUserButton from './DeleteUserButton'

export default async function UsersPage() {
    const supabase = createClient()
    const { data: profiles } = await (await supabase).from('profiles').select('*').order('created_at', { ascending: false })

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Users</h1>
                <Link
                    href="/admin/users/create"
                    className="flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
                >
                    <UserPlus className="mr-2 h-4 w-4" />
                    Create User
                </Link>
            </div>

            <div className="overflow-hidden rounded-lg bg-white shadow">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                            <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {profiles?.map((profile) => (
                            <tr key={profile.id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="h-10 w-10 flex-shrink-0">
                                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gray-500">
                                                <span className="font-medium leading-none text-white">
                                                    {profile.full_name?.[0] || '?'}
                                                </span>
                                            </span>
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-gray-900">{profile.full_name}</div>
                                            {/* Email not easily available in profile unless we sync it. 
                                                If it was important, we'd need a different query or store email in profile.
                                             */}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${profile.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                                        profile.role === 'professor' ? 'bg-blue-100 text-blue-800' :
                                            'bg-green-100 text-green-800'
                                        }`}>
                                        {profile.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{profile.student_id || '-'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {new Date(profile.created_at).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end items-center">
                                    <Link href={`/admin/users/${profile.id}/edit`} className="text-indigo-600 hover:text-indigo-900">
                                        <Pencil className="h-4 w-4" />
                                    </Link>
                                    <DeleteUserButton userId={profile.id} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
