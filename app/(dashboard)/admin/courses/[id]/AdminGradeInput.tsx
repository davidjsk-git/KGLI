
'use client'

import { useState } from 'react'
import { Check, Loader2, X } from 'lucide-react'
import { updateGrade } from '@/app/actions/admin'

interface AdminGradeInputProps {
    enrollmentId: string
    currentGrade: string | null
}

export default function AdminGradeInput({ enrollmentId, currentGrade }: AdminGradeInputProps) {
    const [grade, setGrade] = useState(currentGrade || '')
    const [isEditing, setIsEditing] = useState(false)
    const [loading, setLoading] = useState(false)

    const handleUpdate = async () => {
        setLoading(true)
        const result = await updateGrade(enrollmentId, grade)
        setLoading(false)

        if (result.success) {
            setIsEditing(false)
        } else {
            alert('Failed to update grade')
        }
    }

    if (!isEditing) {
        return (
            <div
                onClick={() => setIsEditing(true)}
                className="cursor-pointer hover:bg-gray-100 px-2 py-1 rounded text-sm text-gray-900 border border-transparent hover:border-gray-200"
            >
                {grade || <span className="text-gray-400 italic">No Grade</span>}
            </div>
        )
    }

    return (
        <div className="flex items-center gap-2">
            <input
                type="text"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="block w-20 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-xs border p-1"
                placeholder="Grade"
                autoFocus
            />
            <button
                onClick={handleUpdate}
                disabled={loading}
                className="text-green-600 hover:text-green-800"
            >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            </button>
            <button
                onClick={() => {
                    setIsEditing(false)
                    setGrade(currentGrade || '')
                }}
                className="text-gray-400 hover:text-gray-600"
            >
                <X className="h-4 w-4" />
            </button>
        </div>
    )
}
