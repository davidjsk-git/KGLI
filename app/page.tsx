
'use client'

import { useAuth } from '@/components/providers/AuthProvider'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Loader2 } from 'lucide-react'

export default function Home() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login')
      } else if (profile) {
        switch (profile.role) {
          case 'admin':
            router.push('/admin')
            break
          case 'professor':
            router.push('/professor')
            break
          case 'student':
            router.push('/student')
            break
          default:
            // Fallback for unauthorized or unknown roles
            router.push('/login')
        }
      }
    }
  }, [user, profile, loading, router])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
    </div>
  )
}
