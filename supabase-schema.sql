create extension if not exists pgcrypto;
create table if not exists public.site_plans (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  project_name text not null,
  site_type text not null check (site_type in ('store','company','restaurant','personal')),
  sitemap_data jsonb not null default '{"pages":[],"connections":[]}'::jsonb,
  image_url text,
  reviewed boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists site_plans_created_at_idx on public.site_plans (created_at desc);
create index if not exists site_plans_reviewed_idx on public.site_plans (reviewed);
alter table public.site_plans enable row level security;
-- جميع عمليات القراءة والكتابة تتم من الخادم باستخدام Service Role Key.
-- لا تضع Service Role Key في متغير يبدأ بـ NEXT_PUBLIC_.