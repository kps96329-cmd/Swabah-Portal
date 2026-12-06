-- Swabah Portal (29th Batch, Darul Huda Islamic University)
-- Run this in your Supabase SQL Editor

-- 1. Profiles Table (one per authenticated user)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text not null default '',
  avatar_url text default '',
  whatsapp_number text default '',
  dh_education_status text default 'Completed' check (dh_education_status in ('Completed', 'Pursuing', 'Dropped', 'Other')),
  dh_convocation_status text default 'Convocated' check (dh_convocation_status in ('Convocated', 'Next Year Convocation', 'Pending', 'Not Applicable')),
  external_education text default '',
  status_now text default '',
  major_achievements text default '',
  skills text[] default '{}',
  interests text[] default '{}',
  history jsonb default '[]'::jsonb, -- [{ type: 'education'|'work', title: '', organization: '', period: '', description: '' }]
  is_admin boolean default false,
  profile_completed boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. About Page CMS Content (Publicly readable, Admin editable)
create table if not exists public.about_content (
  id int primary key default 1,
  portal_title text default 'Swabah Portal',
  portal_subtitle text default '29th Batch • Darul Huda Islamic University',
  portal_description text default 'Swabah Portal is the official alumni & batch network of the 29th Batch (Swabah) of Darul Huda Islamic University. Built to keep every batchmate connected, share career & academic milestones, and support one another through the Academic Development Cell.',
  missions text default '• Foster lifelong brotherhood and academic collaboration among Swabah batchmates.\n• Track and celebrate our collective educational and professional journeys.\n• Empower members with job referrals, research opportunities, and mentorship.',
  batch_story text default 'The 29th Batch of Darul Huda Islamic University—proudly named Swabah—has completed its foundational journey at Darul Huda, with most members having celebrated their Convocation Ceremony and stepped into diverse academic, research, and professional roles worldwide.',
  updated_at timestamptz default now()
);

insert into public.about_content (id) values (1) on conflict (id) do nothing;

-- 3. Batch Committee Members (Publicly readable, Admin editable)
create table if not exists public.committee_members (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  role text not null,
  photo_url text default '',
  bio text default '',
  sort_order int default 0,
  created_at timestamptz default now()
);

-- 4. Academic Development Cell (ADC) Opportunities & Job Switch Requests
create table if not exists public.adc_posts (
  id uuid default gen_random_uuid() primary key,
  author_id uuid references public.profiles(id) on delete cascade not null,
  category text not null check (category in ('job_vacancy', 'academic_opportunity', 'seeking_job')),
  title text not null,
  organization text default '',
  location text default '',
  description text not null,
  link text default '',
  created_at timestamptz default now()
);

-- 5. Batch Updates & Notifications
create table if not exists public.updates (
  id uuid default gen_random_uuid() primary key,
  author_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  content text not null,
  tag text default 'General' check (tag in ('General', 'Academic', 'Instruction', 'Urgent')),
  created_at timestamptz default now()
);

-- 6. Push Notification Subscriptions (Web Push)
create table if not exists public.push_subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  subscription jsonb not null,
  created_at timestamptz default now(),
  unique(user_id, subscription)
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.about_content enable row level security;
alter table public.committee_members enable row level security;
alter table public.adc_posts enable row level security;
alter table public.updates enable row level security;
alter table public.push_subscriptions enable row level security;

-- Helper function to check admin
create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and is_admin = true
  );
$$ language sql security definer;

-- RLS Policies: Profiles (Private: authenticated users only)
create policy "Authenticated users can view all profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update own profile or admin can update any"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id or public.is_admin());

-- RLS Policies: About Content & Committee (Publicly readable, Admin editable)
create policy "Anyone can view about_content"
  on public.about_content for select
  to anon, authenticated
  using (true);

create policy "Admins can update about_content"
  on public.about_content for update
  to authenticated
  using (public.is_admin());

create policy "Anyone can view committee_members"
  on public.committee_members for select
  to anon, authenticated
  using (true);

create policy "Admins can manage committee_members"
  on public.committee_members for all
  to authenticated
  using (public.is_admin());

-- RLS Policies: ADC Posts (Authenticated only)
create policy "Authenticated users can view adc_posts"
  on public.adc_posts for select
  to authenticated
  using (true);

create policy "Authenticated users can create adc_posts"
  on public.adc_posts for insert
  to authenticated
  with check (auth.uid() = author_id);

create policy "Authors or admins can delete adc_posts"
  on public.adc_posts for delete
  to authenticated
  using (auth.uid() = author_id or public.is_admin());

-- RLS Policies: Updates (Authenticated only)
create policy "Authenticated users can view updates"
  on public.updates for select
  to authenticated
  using (true);

create policy "Authenticated users can create updates"
  on public.updates for insert
  to authenticated
  with check (auth.uid() = author_id);

create policy "Authors or admins can delete updates"
  on public.updates for delete
  to authenticated
  using (auth.uid() = author_id or public.is_admin());

-- RLS Policies: Push Subscriptions
create policy "Users manage own push subscriptions"
  on public.push_subscriptions for all
  to authenticated
  using (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Storage bucket for profile & committee photos
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "Anyone can view avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Authenticated users can upload avatars"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars');

create policy "Users can update avatars"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars');
