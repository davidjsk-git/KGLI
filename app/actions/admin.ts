'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'

export async function createUser(formData: FormData) {
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const fullName = formData.get('fullName') as string
    const role = formData.get('role') as string

    if (!email || !password || !fullName || !role) {
        return { error: 'Missing required fields' }
    }

    const supabase = createAdminClient()

    // 1. Create user in Supabase Auth
    const { data: user, error: authError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true, // Auto-confirm email
        user_metadata: {
            full_name: fullName,
            role: role
        }
    })

    if (authError) {
        console.error('Auth error:', authError)
        return { error: authError.message }
    }

    if (!user.user) {
        return { error: 'Failed to create user' }
    }

    // 2. Explicitly set the role in profiles to ensure it's correct
    // The trigger might have run, or might be running, but we force update to be sure.
    // We use the same admin client which bypasses RLS.
    const { error: profileError } = await supabase
        .from('profiles')
        .update({ role: role as 'admin' | 'professor' | 'student' })
        .eq('id', user.user.id)

    // If update failed (e.g. profile didn't exist yet because trigger was slow), 
    // we might need to insert. But trigger should be fast. 
    // Let's try upsert to be safe.
    if (profileError) {
        // Fallback: upsert
        const { error: upsertError } = await supabase
            .from('profiles')
            .upsert({
                id: user.user.id,
                full_name: fullName,
                role: role as 'admin' | 'professor' | 'student',
                email: email // Optional if we added email to profile
            })

        if (upsertError) {
            console.error('Profile upsert error:', upsertError)
            return { error: 'User created but failed to set profile role.' }
        }
    }

    revalidatePath('/admin/users')
    return { success: true }
}

export async function deleteUser(userId: string) {
    const supabase = createAdminClient()

    const { error } = await supabase.auth.admin.deleteUser(userId)

    if (error) {
        console.error('Delete error:', error)
        return { error: error.message }
    }

    // Profile should cascade delete due to schema: id references auth.users on delete cascade
    revalidatePath('/admin/users')
    return { success: true }
}

export async function updateGrade(enrollmentId: string, grade: string) {
    const supabase = createAdminClient()

    // Admin override for grades
    const { error } = await supabase
        .from('enrollments')
        .update({ grade: grade || null }) // Handle empty string as null
        .eq('id', enrollmentId)

    if (error) {
        console.error('Grade update error:', error)
        return { error: error.message }
    }

    revalidatePath('/admin/courses')
    return { success: true }
}

export async function enrollStudent(courseId: string, studentId: string) {
    const supabase = createAdminClient()

    const { error } = await supabase.from('enrollments').insert({
        course_id: courseId,
        student_id: studentId,
        enrolled_at: new Date().toISOString()
    })

    if (error) {
        console.error('Enrollment error:', error)
        return { error: error.message }
    }

    revalidatePath('/admin/courses')
    return { success: true }
}
