import { createClient } from '@/lib/supabase/server'
import { GraduationCap, BookOpen, Clock, Award } from 'lucide-react'

export default async function StudentGradesPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return <div>Please log in</div>

    // Fetch student profile for student_id
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    // Fetch enrollments with course details
    const { data: enrollments, error } = await supabase
        .from('enrollments')
        .select(`
            id,
            grade,
            enrolled_at,
            courses (
                id,
                code,
                title,
                credits,
                semester
            )
        `)
        .eq('student_id', user.id)

    if (error) {
        console.error('Error fetching grades:', error)
    }

    // Helper functions for GPA calculation
    const getGradePoints = (grade: string | null) => {
        if (!grade) return null
        const upperGrade = grade.trim().toUpperCase()
        if (upperGrade === 'A') return 4.0
        if (upperGrade === 'B') return 3.0
        if (upperGrade === 'C') return 2.0
        if (upperGrade === 'D') return 1.0
        if (upperGrade === 'F') return 0.0
        // Attempt to parse if it's a number
        const num = parseFloat(grade)
        if (!isNaN(num)) {
            if (num >= 90) return 4.0
            if (num >= 80) return 3.0
            if (num >= 70) return 2.0
            if (num >= 60) return 1.0
            return 0.0
        }
        return null
    }

    let totalPoints = 0
    let totalCredits = 0
    const gradedEnrollments = enrollments?.filter(e => e.grade) || []

    gradedEnrollments.forEach(e => {
        const points = getGradePoints(e.grade)
        const credits = (e.courses as any)?.credits || 0
        if (points !== null) {
            totalPoints += points * credits
            totalCredits += credits
        }
    })

    const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 'N/A'
    const completedCredits = enrollments?.filter(e => e.grade).reduce((acc, e) => acc + ((e.courses as any)?.credits || 0), 0) || 0

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Academic Records</h1>
                <p className="mt-1 text-sm text-gray-500">Track your grades and overall academic status.</p>
            </div>

            {/* GPA Summary Cards */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <div className="overflow-hidden rounded-lg bg-white p-6 shadow border border-gray-100">
                    <div className="flex items-center">
                        <div className="flex-shrink-0 rounded-md bg-indigo-500 p-3">
                            <GraduationCap className="h-6 w-6 text-white" />
                        </div>
                        <div className="ml-5">
                            <p className="text-sm font-medium text-gray-500">Cumulative GPA</p>
                            <p className="text-3xl font-bold text-gray-900">{gpa}</p>
                        </div>
                    </div>
                </div>

                <div className="overflow-hidden rounded-lg bg-white p-6 shadow border border-gray-100">
                    <div className="flex items-center">
                        <div className="flex-shrink-0 rounded-md bg-green-500 p-3">
                            <Award className="h-6 w-6 text-white" />
                        </div>
                        <div className="ml-5">
                            <p className="text-sm font-medium text-gray-500">Completed Credits</p>
                            <p className="text-3xl font-bold text-gray-900">{completedCredits}</p>
                        </div>
                    </div>
                </div>

                <div className="overflow-hidden rounded-lg bg-white p-6 shadow border border-gray-100">
                    <div className="flex items-center">
                        <div className="flex-shrink-0 rounded-md bg-blue-500 p-3">
                            <BookOpen className="h-6 w-6 text-white" />
                        </div>
                        <div className="ml-5">
                            <p className="text-sm font-medium text-gray-500">Total Courses</p>
                            <p className="text-3xl font-bold text-gray-900">{enrollments?.length || 0}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Grades Table */}
            <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                    <h3 className="text-lg font-medium leading-6 text-gray-900">Transcript</h3>
                </div>
                <div className="min-w-full overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course Code</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Semester</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Credits</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {enrollments && enrollments.length > 0 ? (
                                enrollments.map((enr) => (
                                    <tr key={enr.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-indigo-600">
                                            {(enr.courses as any)?.code}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {(enr.courses as any)?.title}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {(enr.courses as any)?.semester}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {(enr.courses as any)?.credits}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {enr.grade ? (
                                                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${['A', '9'].some(v => enr.grade?.includes(v)) ? 'bg-green-100 text-green-800' :
                                                        ['B', '8'].some(v => enr.grade?.includes(v)) ? 'bg-blue-100 text-blue-800' :
                                                            'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {enr.grade}
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center text-xs text-gray-400">
                                                    <Clock className="mr-1 h-3 w-3" />
                                                    In Progress
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-10 text-center text-sm text-gray-500">
                                        No enrollment records found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
