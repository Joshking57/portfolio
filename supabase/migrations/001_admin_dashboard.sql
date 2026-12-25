-- Yosef Kebede Portfolio Admin Dashboard
-- Run this in Supabase SQL Editor (or via Supabase migrations).
-- Safe to run more than once where possible.

create extension if not exists pgcrypto;

-- ---------- Helpers ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Admin users ----------
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'admin',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_admin_users_updated_at on public.admin_users;
create trigger trg_admin_users_updated_at before update on public.admin_users
for each row execute function public.set_updated_at();

alter table public.admin_users enable row level security;

drop policy if exists "admin_users_select_own" on public.admin_users;
create policy "admin_users_select_own"
on public.admin_users for select
to authenticated
using (auth.uid() = user_id);

-- No insert/update/delete policies for anon/authenticated users.
-- Manage admin_users from Supabase SQL editor or service role only.

-- ---------- Projects ----------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  title_am text,
  category text not null default 'web',
  description text,
  description_am text,
  image_url text,
  video_url text,
  project_url text,
  github_url text,
  technologies text[] not null default '{}',
  is_concept boolean not null default false,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at before update on public.projects
for each row execute function public.set_updated_at();

alter table public.projects enable row level security;

drop policy if exists "projects_public_read_published" on public.projects;
create policy "projects_public_read_published"
on public.projects for select
to anon, authenticated
using (is_published = true);

drop policy if exists "projects_admin_select" on public.projects;
create policy "projects_admin_select"
on public.projects for select
to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));

drop policy if exists "projects_admin_insert" on public.projects;
create policy "projects_admin_insert"
on public.projects for insert
to authenticated
with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));

drop policy if exists "projects_admin_update" on public.projects;
create policy "projects_admin_update"
on public.projects for update
to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true))
with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));

drop policy if exists "projects_admin_delete" on public.projects;
create policy "projects_admin_delete"
on public.projects for delete
to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));

-- ---------- Services ----------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  price_label text,
  image_url text,
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_services_updated_at on public.services;
create trigger trg_services_updated_at before update on public.services
for each row execute function public.set_updated_at();

alter table public.services enable row level security;

drop policy if exists "services_public_read_visible" on public.services;
create policy "services_public_read_visible"
on public.services for select
to anon, authenticated
using (is_visible = true);

drop policy if exists "services_admin_select" on public.services;
create policy "services_admin_select" on public.services for select to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "services_admin_insert" on public.services;
create policy "services_admin_insert" on public.services for insert to authenticated
with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "services_admin_update" on public.services;
create policy "services_admin_update" on public.services for update to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true))
with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "services_admin_delete" on public.services;
create policy "services_admin_delete" on public.services for delete to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));

-- ---------- Inquiries ----------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  reference text unique,
  name text,
  email text,
  phone text,
  telegram text,
  instagram text,
  country text,
  services text[] not null default '{}',
  service_ids text[] not null default '{}',
  description text,
  goal text,
  budget text,
  reference_link text,
  preferred_start text,
  deadline text,
  details jsonb not null default '{}'::jsonb,
  status text not null default 'new',
  is_read boolean not null default false,
  admin_notes text,
  source text not null default 'website',
  telegram_message_id text,
  submitted_at timestamptz,
  time_zone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_inquiries_updated_at on public.inquiries;
create trigger trg_inquiries_updated_at before update on public.inquiries
for each row execute function public.set_updated_at();

alter table public.inquiries enable row level security;

drop policy if exists "inquiries_admin_select" on public.inquiries;
create policy "inquiries_admin_select" on public.inquiries for select to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "inquiries_admin_insert" on public.inquiries;
create policy "inquiries_admin_insert" on public.inquiries for insert to authenticated
with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "inquiries_admin_update" on public.inquiries;
create policy "inquiries_admin_update" on public.inquiries for update to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true))
with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "inquiries_admin_delete" on public.inquiries;
create policy "inquiries_admin_delete" on public.inquiries for delete to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));

-- Note: public website inserts inquiries through the server API using the service role key,
-- which bypasses RLS. Do NOT add a public insert policy.

-- ---------- Site content (key/value sections) ----------
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_content_updated_at on public.site_content;
create trigger trg_site_content_updated_at before update on public.site_content
for each row execute function public.set_updated_at();

alter table public.site_content enable row level security;

drop policy if exists "site_content_public_read" on public.site_content;
create policy "site_content_public_read" on public.site_content for select to anon, authenticated using (true);

drop policy if exists "site_content_admin_insert" on public.site_content;
create policy "site_content_admin_insert" on public.site_content for insert to authenticated
with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "site_content_admin_update" on public.site_content;
create policy "site_content_admin_update" on public.site_content for update to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true))
with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "site_content_admin_delete" on public.site_content;
create policy "site_content_admin_delete" on public.site_content for delete to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));

-- ---------- Skills ----------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  level text,
  proficiency integer not null default 80,
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_skills_updated_at on public.skills;
create trigger trg_skills_updated_at before update on public.skills for each row execute function public.set_updated_at();
alter table public.skills enable row level security;
drop policy if exists "skills_public_read_visible" on public.skills;
create policy "skills_public_read_visible" on public.skills for select to anon, authenticated using (is_visible = true);
drop policy if exists "skills_admin_select" on public.skills;
create policy "skills_admin_select" on public.skills for select to authenticated using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "skills_admin_insert" on public.skills;
create policy "skills_admin_insert" on public.skills for insert to authenticated with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "skills_admin_update" on public.skills;
create policy "skills_admin_update" on public.skills for update to authenticated using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true)) with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "skills_admin_delete" on public.skills;
create policy "skills_admin_delete" on public.skills for delete to authenticated using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));

-- ---------- Experience ----------
create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  role text not null,
  company text,
  period text,
  description text,
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_experience_updated_at on public.experience;
create trigger trg_experience_updated_at before update on public.experience for each row execute function public.set_updated_at();
alter table public.experience enable row level security;
drop policy if exists "experience_public_read_visible" on public.experience;
create policy "experience_public_read_visible" on public.experience for select to anon, authenticated using (is_visible = true);
drop policy if exists "experience_admin_select" on public.experience;
create policy "experience_admin_select" on public.experience for select to authenticated using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "experience_admin_insert" on public.experience;
create policy "experience_admin_insert" on public.experience for insert to authenticated with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "experience_admin_update" on public.experience;
create policy "experience_admin_update" on public.experience for update to authenticated using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true)) with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "experience_admin_delete" on public.experience;
create policy "experience_admin_delete" on public.experience for delete to authenticated using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));

-- ---------- Testimonials ----------
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  company text,
  quote text not null,
  avatar_url text,
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists trg_testimonials_updated_at on public.testimonials;
create trigger trg_testimonials_updated_at before update on public.testimonials for each row execute function public.set_updated_at();
alter table public.testimonials enable row level security;
drop policy if exists "testimonials_public_read_visible" on public.testimonials;
create policy "testimonials_public_read_visible" on public.testimonials for select to anon, authenticated using (is_visible = true);
drop policy if exists "testimonials_admin_select" on public.testimonials;
create policy "testimonials_admin_select" on public.testimonials for select to authenticated using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "testimonials_admin_insert" on public.testimonials;
create policy "testimonials_admin_insert" on public.testimonials for insert to authenticated with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "testimonials_admin_update" on public.testimonials;
create policy "testimonials_admin_update" on public.testimonials for update to authenticated using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true)) with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));
drop policy if exists "testimonials_admin_delete" on public.testimonials;
create policy "testimonials_admin_delete" on public.testimonials for delete to authenticated using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));

-- ---------- Storage bucket for portfolio images ----------
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do update set public = excluded.public;

-- Storage policies (public read, admin write)
drop policy if exists "portfolio_public_read" on storage.objects;
create policy "portfolio_public_read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'portfolio');

drop policy if exists "portfolio_admin_insert" on storage.objects;
create policy "portfolio_admin_insert"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'portfolio'
  and exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true)
);

drop policy if exists "portfolio_admin_update" on storage.objects;
create policy "portfolio_admin_update"
on storage.objects for update
to authenticated
using (
  bucket_id = 'portfolio'
  and exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true)
);

drop policy if exists "portfolio_admin_delete" on storage.objects;
create policy "portfolio_admin_delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'portfolio'
  and exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true)
);

-- ---------- Seed default services (safe) ----------
insert into public.services (slug, name, description, price_label, sort_order, is_visible)
values
  ('video-editing', 'Video Editing', 'Short-form and long-form editing, cinematic storytelling, subtitles, color, and delivery-ready exports.', 'Custom quote', 1, true),
  ('graphic-design', 'Graphic Design', 'Brand visuals, posters, thumbnails, packaging, and polished marketing materials.', 'Custom quote', 2, true),
  ('mobile-app-development', 'Mobile App Development', 'Android and iOS app experiences built with clean UI and practical functionality.', 'Custom quote', 3, true),
  ('website-development', 'Website Development', 'Fast, responsive websites and web apps that represent your brand professionally.', 'Custom quote', 4, true),
  ('social-media-management', 'Social Media Management', 'Content planning, channel growth support, and consistent social presence.', 'Custom quote', 5, true)
on conflict (slug) do nothing;

-- ---------- Seed default site content (safe) ----------
insert into public.site_content (key, value)
values
  ('hero', jsonb_build_object(
    'eyebrow', 'Video, Design, Apps, Web & Social',
    'headline', 'I turn ideas into digital experiences.',
    'intro', 'I transform ideas into powerful digital experiences through cinematic storytelling, distinctive visual identities, and innovative web and mobile solutions. One creative partner, bringing every vision to life — from concept to launch.',
    'primaryCtaLabel', 'Explore my work',
    'secondaryCtaLabel', 'Start a project',
    'panelLabel', 'What I create',
    'panelItems', jsonb_build_array(
      jsonb_build_object('en','Video editing','am',''),
      jsonb_build_object('en','Graphic design & branding','am',''),
      jsonb_build_object('en','iOS & Android apps','am',''),
      jsonb_build_object('en','Websites & web apps','am','')
    ),
    'panelFooterTitle', 'One vision. Complete delivery.',
    'panelFooterSub', 'From concept to launch'
  )),
  ('about', jsonb_build_object(
    'title', 'About me',
    'bio', 'I''m Yosef Kebede, a multidisciplinary creative professional based in Hawassa, Ethiopia, working at the intersection of creativity, technology, and digital innovation.

I specialize in short-form and long-form video editing, graphic design, Android and iOS app development, website development, and social media management. I combine creative vision with technical expertise to help brands, businesses, and creators build a strong digital presence and bring their ideas to life.

Whether working on-site or remotely, I collaborate with clients locally and internationally, delivering creative solutions tailored to their goals. From the first concept to the final launch, I provide an integrated creative experience that brings every element together — ensuring consistency, quality, and a seamless workflow.

My mission is simple: Turn ideas into impactful digital experiences through creativity, technology, and strategic thinking.',
    'tools', ''
  )),
  ('contact', jsonb_build_object(
    'title', 'Let''s work together',
    'text', 'Have a project in mind, or just want to say hi? I''d love to hear from you.',
    'email', 'yosefkebedecheto@gmail.com',
    'telegram', 'https://t.me/jo_hustlers',
    'instagram', 'https://www.instagram.com/jooohits',
    'instagramUsername', 'jooohits',
    'youtube', jsonb_build_array(
      jsonb_build_object('label','YouTube (JO TECH)','url','https://youtube.com/@jotech1234'),
      jsonb_build_object('label','YouTube (JOMA FILE)','url','https://youtube.com/@jomafile')
    )
  )),
  ('socials', jsonb_build_object(
    'telegram', 'https://t.me/jo_hustlers',
    'instagram', 'https://www.instagram.com/jooohits',
    'youtube', jsonb_build_array(
      jsonb_build_object('label','YouTube (JO TECH)','url','https://youtube.com/@jotech1234'),
      jsonb_build_object('label','YouTube (JOMA FILE)','url','https://youtube.com/@jomafile')
    ),
    'tiktok', '',
    'facebook', '',
    'linkedin', ''
  )),
  ('resume', jsonb_build_object('label', 'Resume / CV', 'url', '', 'summary', '')),
  ('settings', jsonb_build_object('siteName', 'Yosef Kebede', 'logoText', 'Yosef Kebede', 'location', 'Hawassa, Ethiopia'))
on conflict (key) do nothing;

-- ---------- Seed existing projects (safe) ----------
insert into public.projects (slug, title, title_am, category, description, description_am, image_url, video_url, project_url, is_concept, is_published, sort_order)
values
  ('free-internet', 'Free Internet Trick | JO TECH', 'ነፃ የኢንተርኔት ዘዴ | JO TECH', 'video', 'Amharic tech video from my JO TECH channel.', 'ከ JO TECH ቻናል የአማርኛ ቴክ ቪዲዮ።', null, 'https://youtu.be/X2NkJzAn-9g', null, false, true, 10),
  ('thumbnail-on-phone', 'How to Make a Thumbnail on Your Phone', 'በስልክዎ ታምንይል እንዴት መስራት ይቻላል', 'video', 'Tutorial on making a thumbnail with just a phone.', 'በስልክ ብቻ ታምንይል እንዴት እንደሚሰራ አጋዥ ቪዲዮ።', null, 'https://youtu.be/rkLLNGiWXSc', null, false, true, 20),
  ('three-billionaires', 'The Three Billionaires | JOMA FILE', 'ሶስቱ ቢሊየነሮች | JOMA FILE', 'video', 'Amharic documentary video from my JOMA FILE channel.', 'ከ JOMA FILE ቻናል የአማርኛ ዶክመንተሪ ቪዲዮ።', null, 'https://youtu.be/iRUoHnG-a7o', null, false, true, 30),
  ('coffee-shop-identity', 'Joma Cafe — Brand Identity Concept', 'ጆማ ካፌ — የብራንድ ማንነት ጽንሰ-ሀሳብ', 'design', 'Self-initiated café branding concept: logo, packaging and menu board.', 'የካፌ ብራንዲንግ ጽንሰ-ሀሳብ፡ ሎጎ፣ ማሸጊያ እና ሜኑ ቦርድ።', '/images/joma_cafe_branding.webp', null, null, true, true, 40),
  ('event-poster-series', 'Four-Night Music Festival — Poster Concept', 'የአራት ምሽት የሙዚቃ ፌስቲቫል — የፖስተር ጽንሰ-ሀሳብ', 'design', 'Event poster concept for a four-night live music festival.', 'ለአራት ምሽት የቀጥታ ሙዚቃ ፌስቲቫል የፖስተር ጽንሰ-ሀሳብ።', '/images/eventposter.webp', null, null, true, true, 50),
  ('delivery-tracking-app', 'Habesha Delivery — App Concept', 'ሐበሻ ዴሊቨሪ — የመተግበሪያ ጽንሰ-ሀሳብ', 'app', 'App interface concept showing live delivery tracking, order status and alerts.', 'የቀጥታ ዴሊቨሪ ክትትል፣ የትዕዛዝ ሁኔታ እና ማሳወቂያዎችን የሚያሳይ የመተግበሪያ ጽንሰ-ሀሳብ።', '/images/habesha_delibery.webp', null, null, true, true, 60),
  ('habit-tracker', 'Habit Tracker — App Concept', 'የልማድ መከታተያ — የመተግበሪያ ጽንሰ-ሀሳብ', 'app', 'Mobile interface concept for daily habit check-ins, reminders and progress.', 'ለዕለታዊ የልማድ ክትትል፣ ማስታወሻዎች እና እድገት የተዘጋጀ የሞባይል ጽንሰ-ሀሳብ።', '/images/habit_tracker.webp', null, null, true, true, 70),
  ('clinic-booking-website', 'Clinic Booking — Website Concept', 'የክሊኒክ ቀጠሮ — የድር ጣቢያ ጽንሰ-ሀሳብ', 'web', 'Responsive website concept for browsing doctors and booking appointments online.', 'ዶክተሮችን ለመመልከት እና ቀጠሮ ለመያዝ የሚያስችል የድር ጣቢያ ጽንሰ-ሀሳብ።', '/images/clinic_booking.webp', null, null, true, true, 80),
  ('jo-tech-channel', 'JO TECH YouTube Channel', 'JO TECH የዩቲዩብ ቻናል', 'social', 'My Amharic YouTube channel for tech updates, crypto news and YouTube growth tips.', 'የቴክኖሎጂ ዜናዎች፣ የክሪፕቶ ዜና እና የዩቲዩብ እድገት ምክሮች የሚሰጥ የአማርኛ ቻናል።', '/images/jotech.webp', null, 'https://youtube.com/@jotech1234', false, true, 90),
  ('second-channel', 'JOMA FILE YouTube Channel', 'JOMA FILE የዩቲዩብ ቻናል', 'social', 'My second YouTube channel for Amharic documentary and long-form videos.', 'ለአማርኛ ዶክመንተሪ እና ረጅም ቪዲዮዎች የሚያገለግል ሁለተኛ የዩቲዩብ ቻናል።', null, null, 'https://www.youtube.com/@jomafile', false, true, 100)
on conflict (slug) do nothing;

-- ---------- Table privileges (RLS still enforced) ----------
-- Tables created via SQL Editor don't always receive default grants for
-- anon/authenticated. Without these, Supabase returns "permission denied".
grant usage on schema public to anon, authenticated;
grant select on public.admin_users to authenticated;
grant select on public.projects, public.services, public.site_content, public.skills, public.experience, public.testimonials to anon, authenticated;
grant select, insert, update, delete on public.projects, public.services, public.inquiries, public.site_content, public.skills, public.experience, public.testimonials to authenticated;

-- ---------- IMPORTANT: create your admin account ----------
-- 1. In Supabase Dashboard -> Authentication -> Users, create a user with email/password.
-- 2. Copy that user's UUID and run:
--
-- insert into public.admin_users (user_id, email, role, is_active)
-- values ('YOUR_AUTH_USER_UUID_HERE', 'your-admin@email.com', 'admin', true)
-- on conflict (user_id) do update set email = excluded.email, is_active = true;
--
-- Do NOT create public signup. Only users listed in admin_users can access /admin.
