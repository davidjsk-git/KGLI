'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createNotice(formData: FormData) {
    const title = formData.get('title') as string
    const content = formData.get('content') as string
    const priority = formData.get('priority') === 'true'

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Not authenticated' }
    }

    const { error } = await supabase.from('notices').insert({
        title,
        content,
        priority,
        author_id: user.id
    })

    if (error) {
        console.error('Error creating notice:', error)
        return { error: error.message }
    }

    revalidatePath('/admin/notices')
    revalidatePath('/student')
    revalidatePath('/professor')

    redirect('/admin/notices')
}
