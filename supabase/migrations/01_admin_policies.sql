-- Allow Admins to View All Profiles (already covered by "Public profiles are viewable by everyone" but good to be explicit for sensitive data if public policy changes)
-- Main requirement: Admins need to UPDATE roles.

create policy "Admins can update any profile." on profiles
  for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins can delete profiles." on profiles
  for delete using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );
