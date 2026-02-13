
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Loader2, Plus } from 'lucide-react'
import { Database } from '@/types/supabase'

type Profile = Database['public']['Tables']['profiles']['Row']

export default function AddStudentForm({
    courseId,
    availableStudents
}: {
    courseId: string,
    availableStudents: Profile[]
}) {
    const router = useRouter()
    const supabase = createClient()
    const [loading, setLoading] = useState(false)
    const [selectedStudentId, setSelectedStudentId] = useState('')

    const handleEnroll = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedStudentId) return
        setLoading(true)

        try {
            const { enrollStudent } = await import('@/app/actions/admin')
            const result = await enrollStudent(courseId, selectedStudentId)

            if (result.error) {
                throw new Error(result.error)
            }

            setSelectedStudentId('')
            router.refresh()
            window.location.reload() // Force reload to show updated list
        } catch (error: any) {
            console.error('Error enrolling student:', error)
            alert(`Failed to enroll student: ${error.message}`)
        } finally {
            setLoading(false)
        }
    }

    if (availableStudents.length === 0) {
        return <p className="text-sm text-gray-500">All available students are already enrolled.</p>
    }

    return (
        <form onSubmit={handleEnroll} className="space-y-4">
            <div>
                <label htmlFor="student" className="block text-sm font-medium text-gray-700">Select Student</label>
                <select
                    id="student"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2 bg-white"
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    required
                >
                    <option value="">Select a student...</option>
                    {availableStudents.map((student) => (
                        <option key={student.id} value={student.id}>
                            {student.full_name} ({student.student_id || 'No ID'})
                        </option>
                    ))}
                </select>
            </div>

            <button
                type="submit"
                disabled={loading || !selectedStudentId}
                className="w-full flex justify-center items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
            >
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                Enroll Student
            </button>
        </form>
    )
}
