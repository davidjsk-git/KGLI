-- Check if notices exist
SELECT id, title, author_id, created_at, priority FROM notices ORDER BY created_at DESC;

-- Check RLS policies on notices table
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE tablename = 'notices';

-- Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'notices';
