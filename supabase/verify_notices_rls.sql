-- Check current RLS policies on notices table
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE tablename = 'notices';

-- Check if table exists and RLS is enabled
SELECT 
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public' 
AND tablename = 'notices';

-- Test query as authenticated user (run this after logging in)
SELECT id, title, created_at FROM notices LIMIT 5;
