'use client'

import { Trash2, Loader2 } from 'lucide-react'
import { deleteUser } from '@/app/actions/admin'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function DeleteUserButton({ userId }: { userId: string }) {
    const [isDeleting, setIsDeleting] = useState(false)
    const router = useRouter()

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this user? This cannot be undone.')) return

        setIsDeleting(true)
        const res = await deleteUser(userId)

        if (res.error) {
            alert(res.error)
        } else {
            router.refresh()
        }
        setIsDeleting(false)
    }

    return (
        <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-red-600 hover:text-red-900 ml-4 disabled:opacity-50"
            title="Delete User"
        >
            {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
        </button>
    )
}
