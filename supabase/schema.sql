-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES: Stores user roles and details
create type user_role as enum ('admin', 'professor', 'student');

create table profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  role user_role default 'student',
  avatar_url text,
  student_id text unique, -- Optional, mainly for students
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Turn on RLS
alter table profiles enable row level security;

-- RLS Policies for Profiles
create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

create policy "Users can insert their own profile." on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile." on profiles
  for update using (auth.uid() = id);

-- COURSES: Academic courses
create table courses (
  id uuid default uuid_generate_v4() primary key,
  code text not null unique,
  title text not null,
  professor_id uuid references profiles(id) on delete set null,
  semester text not null, -- e.g., 'Spring 2024'
  credits int not null default 3,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table courses enable row level security;

-- Course RLS
create policy "Courses are viewable by everyone." on courses
  for select using (true);
  
create policy "Admins can insert courses." on courses
  for insert with check (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins and Professors can update courses." on courses
  for update using (
    exists (select 1 from profiles where id = auth.uid() and (role = 'admin' or (role = 'professor' and id = professor_id)))
  );

-- ENROLLMENTS: Student registration in courses
create table enrollments (
  id uuid default uuid_generate_v4() primary key,
  student_id uuid references profiles(id) on delete cascade not null,
  course_id uuid references courses(id) on delete cascade not null,
  grade text, -- e.g., 'A', 'B+', 'Incomplete'
  enrolled_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(student_id, course_id)
);

alter table enrollments enable row level security;

-- Enrollment RLS
create policy "Students can view their own enrollments." on enrollments
  for select using (auth.uid() = student_id);

create policy "Professors can view enrollments for their courses." on enrollments
  for select using (
    exists (select 1 from courses where id = enrollments.course_id and professor_id = auth.uid())
  );

create policy "Admins can view all enrollments." on enrollments
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- ASSIGNMENTS: Tasks for courses
create table assignments (
  id uuid default uuid_generate_v4() primary key,
  course_id uuid references courses(id) on delete cascade not null,
  title text not null,
  description text,
  due_date timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table assignments enable row level security;

-- Assignment RLS
create policy "Assignments are viewable by enrolled students and course professors." on assignments
  for select using (
    exists (select 1 from enrollments where course_id = assignments.course_id and student_id = auth.uid()) or
    exists (select 1 from courses where id = assignments.course_id and professor_id = auth.uid()) or
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Professors can create assignments for their courses." on assignments
  for insert with check (
    exists (select 1 from courses where id = course_id and professor_id = auth.uid())
  );

-- SUBMISSIONS: Student work
create table submissions (
  id uuid default uuid_generate_v4() primary key,
  assignment_id uuid references assignments(id) on delete cascade not null,
  student_id uuid references profiles(id) on delete cascade not null,
  file_url text,
  content text, -- For text-based submissions
  feedback text,
  score numeric, -- e.g., 95.5
  status text default 'submitted', -- 'submitted', 'graded', 'returned'
  submitted_at timestamp with time zone default timezone('utc'::text, now()) not null,
  graded_at timestamp with time zone
);

alter table submissions enable row level security;

-- Submission RLS
create policy "Students can view their own submissions." on submissions
  for select using (auth.uid() = student_id);
  
create policy "Students can insert their own submissions." on submissions
  for insert with check (auth.uid() = student_id);

create policy "Professors can view submissions for their assignments." on submissions
  for select using (
    exists (select 1 from assignments a 
            join courses c on a.course_id = c.id 
            where a.id = submissions.assignment_id and c.professor_id = auth.uid())
  );

create policy "Professors can update submissions (grade)." on submissions
  for update using (
    exists (select 1 from assignments a 
            join courses c on a.course_id = c.id 
            where a.id = submissions.assignment_id and c.professor_id = auth.uid())
  );

-- Function to handle new user signup (auto-create profile)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', (new.raw_user_meta_data->>'role')::user_role, new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
