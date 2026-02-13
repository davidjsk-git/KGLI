-- Add RLS policies for notices table

-- Enable RLS (if not already enabled)
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read notices
DROP POLICY IF EXISTS "Anyone can view notices" ON notices;
CREATE POLICY "Anyone can view notices"
ON notices FOR SELECT
TO authenticated
USING (true);

-- Policy: Only admins can insert notices
DROP POLICY IF EXISTS "Admins can insert notices" ON notices;
CREATE POLICY "Admins can insert notices"
ON notices FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
);

-- Policy: Only admins can update notices
DROP POLICY IF EXISTS "Admins can update notices" ON notices;
CREATE POLICY "Admins can update notices"
ON notices FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
);

-- Policy: Only admins can delete notices
DROP POLICY IF EXISTS "Admins can delete notices" ON notices;
CREATE POLICY "Admins can delete notices"
ON notices FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
);
