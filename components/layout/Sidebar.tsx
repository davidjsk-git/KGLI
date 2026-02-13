
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/components/providers/AuthProvider'
import {
    LayoutDashboard,
    BookOpen,
    Users,
    GraduationCap,
    FileText,
    Settings,
    LogOut,
    Bell
} from 'lucide-react'
import { cn } from '@/lib/utils'

const adminLinks = [
    { name: 'Overview', href: '/admin', icon: LayoutDashboard },
    { name: 'Courses', href: '/admin/courses', icon: BookOpen },
    { name: 'Users', href: '/admin/users', icon: Users },
    { name: 'Announcements', href: '/admin/notices', icon: FileText },
]

const professorLinks = [
    { name: 'Dashboard', href: '/professor', icon: LayoutDashboard },
    { name: 'My Courses', href: '/professor/courses', icon: BookOpen },
    { name: 'Assignments', href: '/professor/assignments', icon: FileText },
    { name: 'Announcements', href: '/professor/notices', icon: Bell },
]

const studentLinks = [
    { name: 'Dashboard', href: '/student', icon: LayoutDashboard },
    { name: 'My Courses', href: '/student/courses', icon: BookOpen },
    { name: 'Grades', href: '/student/grades', icon: GraduationCap },
    { name: 'Announcements', href: '/student/notices', icon: Bell },
    { name: 'Profile', href: '/student/profile', icon: Settings },
]

export default function Sidebar() {
    const pathname = usePathname()
    const { profile, signOut } = useAuth()

    if (!profile) return null

    let links = []
    if (profile.role === 'admin') links = adminLinks
    else if (profile.role === 'professor') links = professorLinks
    else links = studentLinks

    return (
        <div className="flex h-full w-64 flex-col bg-gray-900 text-white">
            <div className="flex h-40 items-center justify-center border-b border-gray-800 bg-white overflow-hidden">
                <Link href="/" className="block h-full w-full">
                    <img src="/kgli-logo.png" alt="KGLI Logo" className="h-full w-full object-cover" />
                </Link>
            </div>

            <div className="flex-1 overflow-y-auto py-4">
                <nav className="space-y-1 px-2">
                    {links.map((link) => {
                        const LinkIcon = link.icon
                        const isActive = pathname === link.href

                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                className={cn(
                                    'group flex items-center rounded-md px-2 py-2 text-sm font-medium transition-colors',
                                    isActive
                                        ? 'bg-gray-800 text-white'
                                        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                                )}
                            >
                                <LinkIcon
                                    className={cn(
                                        'mr-3 h-5 w-5 flex-shrink-0',
                                        isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                                    )}
                                />
                                {link.name}
                            </Link>
                        )
                    })}
                </nav>
            </div>

            <div className="border-t border-gray-800 p-4">
                <div className="flex items-center">
                    <div className="ml-3">
                        <p className="text-sm font-medium text-white">{profile.full_name}</p>
                        <p className="text-xs text-gray-400 capitalize">{profile.role}</p>
                    </div>
                </div>
                <button
                    onClick={() => signOut()}
                    className="mt-4 flex w-full items-center rounded-md px-2 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                >
                    <LogOut className="mr-3 h-5 w-5 text-gray-400 group-hover:text-white" />
                    Sign Out
                </button>
            </div>
        </div>
    )
}
