-- Force schema cache refresh by notifying PostgREST
NOTIFY pgrst, 'reload schema';

-- Alternative: Check if foreign key exists
SELECT
    conname AS constraint_name,
    conrelid::regclass AS table_name,
    a.attname AS column_name,
    confrelid::regclass AS foreign_table,
    af.attname AS foreign_column
FROM pg_constraint c
JOIN pg_attribute a ON a.attnum = ANY(c.conkey) AND a.attrelid = c.conrelid
JOIN pg_attribute af ON af.attnum = ANY(c.confkey) AND af.attrelid = c.confrelid
WHERE conrelid = 'notices'::regclass
AND contype = 'f';

-- If foreign key doesn't exist, create it
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'notices_author_id_fkey'
    ) THEN
        ALTER TABLE notices
        ADD CONSTRAINT notices_author_id_fkey
        FOREIGN KEY (author_id)
        REFERENCES profiles(id)
        ON DELETE SET NULL;
    END IF;
END $$;

-- Verify it was created
SELECT constraint_name, table_name 
FROM information_schema.table_constraints 
WHERE table_name = 'notices' 
AND constraint_type = 'FOREIGN KEY';
