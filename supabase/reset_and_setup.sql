
-- KGLI LMS: RESET AND SETUP SCRIPT
-- ⚠️ WARNING: This will DELETE all existing data in the tables.
-- Run this in Supabase SQL Editor to fix any schema issues.

-- 1. CLEANUP (Drop everything to start fresh)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP TABLE IF EXISTS submissions CASCADE;
DROP TABLE IF EXISTS assignments CASCADE;
DROP TABLE IF EXISTS enrollments CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;

-- 2. SETUP (Re-create everything)

-- Extensions
create extension if not exists "uuid-ossp";

-- Types
create type user_role as enum ('admin', 'professor', 'student');

-- Tables
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  role user_role default 'student',
  avatar_url text,
  student_id text unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table courses (
  id uuid default uuid_generate_v4() primary key,
  code text not null unique,
  title text not null,
  professor_id uuid references profiles(id) on delete set null,
  semester text not null,
  credits int not null default 3,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table enrollments (
  id uuid default uuid_generate_v4() primary key,
  student_id uuid references profiles(id) on delete cascade not null,
  course_id uuid references courses(id) on delete cascade not null,
  grade text,
  enrolled_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(student_id, course_id)
);

create table assignments (
  id uuid default uuid_generate_v4() primary key,
  course_id uuid references courses(id) on delete cascade not null,
  title text not null,
  description text,
  due_date timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table submissions (
  id uuid default uuid_generate_v4() primary key,
  assignment_id uuid references assignments(id) on delete cascade not null,
  student_id uuid references profiles(id) on delete cascade not null,
  file_url text,
  content text,
  feedback text,
  score numeric,
  status text default 'submitted',
  submitted_at timestamp with time zone default timezone('utc'::text, now()) not null,
  graded_at timestamp with time zone
);

-- 3. ENABLE RLS
alter table profiles enable row level security;
alter table courses enable row level security;
alter table enrollments enable row level security;
alter table assignments enable row level security;
alter table submissions enable row level security;

-- 4. POLICIES

-- Profiles
create policy "Public profiles are viewable by everyone." on profiles for select using (true);
create policy "Users can insert their own profile." on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile." on profiles for update using (auth.uid() = id);
create policy "Admins can update any profile." on profiles for update using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- Courses
create policy "Courses are viewable by everyone." on courses for select using (true);
create policy "Admins can insert courses." on courses for insert with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Admins and Professors can update courses." on courses for update using (exists (select 1 from profiles where id = auth.uid() and (role = 'admin' or (role = 'professor' and id = professor_id))));

-- Enrollments
create policy "Students can view their own enrollments." on enrollments for select using (auth.uid() = student_id);
create policy "Professors can view enrollments for their courses." on enrollments for select using (exists (select 1 from courses where id = enrollments.course_id and professor_id = auth.uid()));
create policy "Admins can view all enrollments." on enrollments for select using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
create policy "Admins can insert enrollments." on enrollments for insert with check (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- Assignments
create policy "Assignments are viewable by enrolled students and course professors." on assignments for select using (
  exists (select 1 from enrollments where course_id = assignments.course_id and student_id = auth.uid()) or
  exists (select 1 from courses where id = assignments.course_id and professor_id = auth.uid()) or
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);
create policy "Professors can create assignments for their courses." on assignments for insert with check (exists (select 1 from courses where id = course_id and professor_id = auth.uid()));

-- Submissions
create policy "Students can view their own submissions." on submissions for select using (auth.uid() = student_id);
create policy "Students can insert their own submissions." on submissions for insert with check (auth.uid() = student_id);
create policy "Professors can view submissions for their assignments." on submissions for select using (
  exists (select 1 from assignments a join courses c on a.course_id = c.id where a.id = submissions.assignment_id and c.professor_id = auth.uid())
);
create policy "Professors can update submissions (grade)." on submissions for update using (
  exists (select 1 from assignments a join courses c on a.course_id = c.id where a.id = submissions.assignment_id and c.professor_id = auth.uid())
);

-- 5. TRIGGER & FUNCTIONS (ROBUST VERSION)

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role, avatar_url)
  values (
    new.id,
    -- Ensure full_name is never null
    coalesce(new.raw_user_meta_data->>'full_name', 'New User'),
    -- Safely cast role, default to student
    'student', 
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
exception when others then
  -- In case of ANY error in profile creation, log it but don't fail the auth user creation.
  -- This allows the user to log in, although they might have a missing profile (which we can fix later).
  -- Ideally, we fail to keep data consistent, but for debugging let's allow it and see.
  -- Update: Failing is safer. Let's stick to fail but with simple logic above.
  raise exception 'Failed to create profile: %', SQLERRM;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper function
create or replace function make_admin(user_email text)
returns void as $$
begin
  update public.profiles
  set role = 'admin'
  where id in (select id from auth.users where email = user_email);
end;
$$ language plpgsql security definer;
