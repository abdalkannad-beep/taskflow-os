-- TaskFlow OS Student Pro Cloud Database
-- افتح Supabase Dashboard > SQL Editor والصق هذا الملف ثم اضغط Run.

create extension if not exists pgcrypto;

create table if not exists public.taskflow_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  password_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.taskflow_backups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.taskflow_users(id) on delete cascade,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists taskflow_backups_user_created_idx
  on public.taskflow_backups(user_id, created_at desc);

create or replace function public.set_taskflow_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists taskflow_users_updated_at on public.taskflow_users;
create trigger taskflow_users_updated_at
before update on public.taskflow_users
for each row execute function public.set_taskflow_updated_at();

-- هذه الجداول تستخدمها Netlify Functions بواسطة Service Role Key، لذلك لا نحتاج RLS هنا.
-- لا تضع SUPABASE_SERVICE_ROLE_KEY داخل كود الواجهة أبدًا؛ ضعه فقط في Environment variables داخل Netlify.
