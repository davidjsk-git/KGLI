
-- Fix for handle_new_user trigger function
-- Run this in Supabase SQL Editor to make the user creation more robust

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role, avatar_url)
  values (
    new.id,
    -- Default to user's email local part if name is missing, or just leave null
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    -- Default to 'student' role if missing or invalid
    coalesce(
      nullif(new.raw_user_meta_data->>'role', '')::user_role, 
      'student'::user_role
    ),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;
