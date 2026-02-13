
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    })

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
                    response = NextResponse.next({
                        request: {
                            headers: request.headers,
                        },
                    })
                    cookiesToSet.forEach(({ name, value, options }) =>
                        response.cookies.set(name, value, options)
                    )
                },
            },
        }
    )

    const {
        data: { user },
    } = await supabase.auth.getUser()

    // 1. Redirect to login if accessing protected routes without user
    if (!user && (
        request.nextUrl.pathname.startsWith('/admin') ||
        request.nextUrl.pathname.startsWith('/professor') ||
        request.nextUrl.pathname.startsWith('/student')
    )) {
        return NextResponse.redirect(new URL('/login', request.url))
    }

    // 2. Redirect logged-in users to their dashboard if they hit root or login
    if (user && (request.nextUrl.pathname === '/' || request.nextUrl.pathname === '/login')) {
        // Fetch profile to know role
        const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single()

        if (profile) {
            if (profile.role === 'admin') return NextResponse.redirect(new URL('/admin', request.url))
            if (profile.role === 'professor') return NextResponse.redirect(new URL('/professor', request.url))
            if (profile.role === 'student') return NextResponse.redirect(new URL('/student', request.url))
        }
    }

    // 3. RBAC: Prevent users from accessing other roles' dashboards
    if (user) {
        // We need the profile to check role. 
        // Optimized: We might have already fetched it above, but logic flow separates it.
        // For performance, we could cache or use session metadata if reliable.
        // For now, let's fetch again or trust RLS to handle data access, 
        // BUT middleware should prevent page load.

        const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single()

        if (profile) {
            if (request.nextUrl.pathname.startsWith('/admin') && profile.role !== 'admin') {
                return NextResponse.redirect(new URL('/', request.url)) // Or unauthorized page
            }
            if (request.nextUrl.pathname.startsWith('/professor') && profile.role !== 'professor') {
                return NextResponse.redirect(new URL('/', request.url))
            }
            if (request.nextUrl.pathname.startsWith('/student') && profile.role !== 'student') {
                return NextResponse.redirect(new URL('/', request.url))
            }
        }
    }

    return response
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - auth/callback (important to exclude auth callback)
         */
        '/((?!_next/static|_next/image|favicon.ico|auth/callback|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
