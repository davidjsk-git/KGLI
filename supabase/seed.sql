-- Create a trigger that auto-assigns role based on email domain or specific email
-- For now, let's just make the first user an admin manually via SQL console if needed, 
-- or use this function to update a specific user.

-- FUNCTION: Promote a user to Admin
create or replace function make_admin(user_email text)
returns void as $$
begin
  update public.profiles
  set role = 'admin'
  where id in (select id from auth.users where email = user_email);
end;
$$ language plpgsql security definer;

-- FUNCTION: Promote a user to Professor
create or replace function make_professor(user_email text)
returns void as $$
begin
  update public.profiles
  set role = 'professor'
  where id in (select id from auth.users where email = user_email);
end;
$$ language plpgsql security definer;

-- SEED DATA for Courses (optional, can be run in SQL editor)
-- insert into public.courses (code, title, semester, credits, description)
-- values 
-- ('MISS801', 'Advanced Missiology', 'Spring 2024', 3, 'Core course for doctoral students.'),
-- ('RES900', 'Research Methods', 'Spring 2024', 3, 'Methodology for dissertation.');
