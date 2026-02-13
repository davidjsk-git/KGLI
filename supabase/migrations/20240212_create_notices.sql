-- Create notices table
create table public.notices (
  id uuid not null default gen_random_uuid(),
  title text not null,
  content text not null,
  author_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  priority boolean default false,
  
  constraint notices_pkey primary key (id)
);

-- RLS Policies
alter table public.notices enable row level security;

-- Everyone can read notices
create policy "Notices are visible to everyone"
  on public.notices for select
  using ( true );

-- Only Admins can insert/update/delete notices
-- Note: managing RLS for "admin" role usually requires checking public.profiles
-- We use a subquery to check if the current user is an admin
create policy "Admins can insert notices"
  on public.notices for insert
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
      and profiles.role = 'admin'
    )
  );

create policy "Admins can update notices"
  on public.notices for update
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
      and profiles.role = 'admin'
    )
  );

create policy "Admins can delete notices"
  on public.notices for delete
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
      and profiles.role = 'admin'
    )
  );
