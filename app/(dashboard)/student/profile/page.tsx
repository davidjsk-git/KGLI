import { createClient } from '@/lib/supabase/server'
import { User, Mail, GraduationCap, Calendar, Shield } from 'lucide-react'

export default async function StudentProfilePage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return <div>Please log in</div>

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Your Profile</h1>
                <p className="mt-1 text-sm text-gray-500">Manage your personal information and account settings.</p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {/* Profile Card */}
                <div className="md:col-span-1 border rounded-xl overflow-hidden shadow-sm bg-white">
                    <div className="bg-indigo-600 h-24"></div>
                    <div className="px-6 pb-6 relative">
                        <div className="flex justify-center -mt-12 mb-4">
                            <div className="h-24 w-24 rounded-full border-4 border-white bg-indigo-100 flex items-center justify-center overflow-hidden">
                                {profile?.avatar_url ? (
                                    <img src={profile.avatar_url} alt={profile.full_name || ''} className="h-full w-full object-cover" />
                                ) : (
                                    <User className="h-12 w-12 text-indigo-400" />
                                )}
                            </div>
                        </div>
                        <div className="text-center">
                            <h2 className="text-xl font-bold text-gray-900">{profile?.full_name || 'No Name Set'}</h2>
                            <p className="text-sm text-gray-500 capitalize">{profile?.role}</p>
                            <div className="mt-4 flex justify-center">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    Active Student
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Account Details */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white shadow rounded-xl border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100">
                            <h3 className="text-lg font-medium text-gray-900">Personal Information</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-gray-500 flex items-center">
                                        <User className="mr-1.5 h-3.5 w-3.5" /> Full Name
                                    </p>
                                    <p className="text-sm text-gray-900">{profile?.full_name || 'Not provided'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-gray-500 flex items-center">
                                        <Mail className="mr-1.5 h-3.5 w-3.5" /> Email Address
                                    </p>
                                    <p className="text-sm text-gray-900">{user.email}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-gray-500 flex items-center">
                                        <GraduationCap className="mr-1.5 h-3.5 w-3.5" /> Student ID
                                    </p>
                                    <p className="text-sm text-gray-900">{profile?.student_id || 'Not assigned'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs font-medium text-gray-500 flex items-center">
                                        <Calendar className="mr-1.5 h-3.5 w-3.5" /> Member Since
                                    </p>
                                    <p className="text-sm text-gray-900">
                                        {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : 'N/A'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white shadow rounded-xl border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100">
                            <h3 className="text-lg font-medium text-gray-900">Account Security</h3>
                        </div>
                        <div className="p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <Shield className="h-5 w-5 text-indigo-500 mr-3" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">Role-Based Access</p>
                                        <p className="text-xs text-gray-500">Your account has {profile?.role} permissions.</p>
                                    </div>
                                </div>
                                <button
                                    disabled
                                    className="text-xs font-medium text-gray-400 cursor-not-allowed italic"
                                >
                                    Managed by Admin
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
