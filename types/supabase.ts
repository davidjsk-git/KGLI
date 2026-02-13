
export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string
                    full_name: string | null
                    role: 'admin' | 'professor' | 'student'
                    avatar_url: string | null
                    student_id: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id: string
                    full_name?: string | null
                    role?: 'admin' | 'professor' | 'student'
                    avatar_url?: string | null
                    student_id?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    full_name?: string | null
                    role?: 'admin' | 'professor' | 'student'
                    avatar_url?: string | null
                    student_id?: string | null
                    created_at?: string
                    updated_at?: string
                }
            }
            courses: {
                Row: {
                    id: string
                    code: string
                    title: string
                    professor_id: string | null
                    semester: string
                    credits: number
                    description: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    code: string
                    title: string
                    professor_id?: string | null
                    semester: string
                    credits?: number
                    description?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    code?: string
                    title?: string
                    professor_id?: string | null
                    semester?: string
                    credits?: number
                    description?: string | null
                    created_at?: string
                }
            }
            enrollments: {
                Row: {
                    id: string
                    student_id: string
                    course_id: string
                    grade: string | null
                    enrolled_at: string
                }
                Insert: {
                    id?: string
                    student_id: string
                    course_id: string
                    grade?: string | null
                    enrolled_at?: string
                }
                Update: {
                    id?: string
                    student_id?: string
                    course_id?: string
                    grade?: string | null
                    enrolled_at?: string
                }
            }
            assignments: {
                Row: {
                    id: string
                    course_id: string
                    title: string
                    description: string | null
                    due_date: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    course_id: string
                    title: string
                    description?: string | null
                    due_date?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    course_id?: string
                    title?: string
                    description?: string | null
                    due_date?: string | null
                    created_at?: string
                }
            }
            submissions: {
                Row: {
                    id: string
                    assignment_id: string
                    student_id: string
                    file_url: string | null
                    content: string | null
                    feedback: string | null
                    score: number | null
                    status: string | null
                    submitted_at: string
                    graded_at: string | null
                }
                Insert: {
                    id?: string
                    assignment_id: string
                    student_id: string
                    file_url?: string | null
                    content?: string | null
                    feedback?: string | null
                    score?: number | null
                    status?: string | null
                    submitted_at?: string
                    graded_at?: string | null
                }
                Update: {
                    id?: string
                    assignment_id?: string
                    student_id?: string
                    file_url?: string | null
                    content?: string | null
                    feedback?: string | null
                    score?: number | null
                    status?: string | null
                    submitted_at?: string
                }
            }
            notices: {
                Row: {
                    id: string
                    title: string
                    content: string
                    author_id: string | null
                    created_at: string
                    priority: boolean
                }
                Insert: {
                    id?: string
                    title: string
                    content: string
                    author_id?: string | null
                    created_at?: string
                    priority?: boolean
                }
                Update: {
                    id?: string
                    title?: string
                    content?: string
                    author_id?: string | null
                    created_at?: string
                    priority?: boolean
                }
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            [_ in never]: never
        }
        Enums: {
            user_role: 'admin' | 'professor' | 'student'
        }
    }
}
