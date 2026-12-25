-- Fix "permission denied for table admin_users" (PostgreSQL 42501).
-- Tables created via SQL Editor may not have default GRANTs for the
-- `anon` / `authenticated` roles. RLS policies alone are not enough:
-- PostgreSQL also requires table-level privileges for those roles.
--
-- Run this in Supabase SQL Editor. Safe to run more than once.
-- RLS remains enabled on every table; these grants never bypass RLS.

grant usage on schema public to anon, authenticated;

-- Admin authorization check (RLS policy "admin_users_select_own" restricts
-- each authenticated user to their own row only).
grant select on public.admin_users to authenticated;

-- Public portfolio reads (RLS restricts to published/visible rows).
grant select on
  public.projects,
  public.services,
  public.site_content,
  public.skills,
  public.experience,
  public.testimonials
to anon, authenticated;

-- RLS-protected dashboard CRUD for authorized admin users.
-- No public (anon) insert/update/delete is granted on any table.
grant select, insert, update, delete on
  public.projects,
  public.services,
  public.inquiries,
  public.site_content,
  public.skills,
  public.experience,
  public.testimonials
to authenticated;

-- Make sure RLS is enabled and the admin_users policy exists.
alter table public.admin_users enable row level security;
drop policy if exists "admin_users_select_own" on public.admin_users;
create policy "admin_users_select_own"
on public.admin_users for select
to authenticated
using (auth.uid() = user_id);

-- Verify with:
-- select tablename, rowsecurity from pg_tables where schemaname = 'public';
-- select grantee, privilege_type from information_schema.role_table_grants
--   where table_schema = 'public' and table_name = 'admin_users';
