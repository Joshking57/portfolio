# Yosef Kebede – Portfolio (Next.js)

## Run it on your computer
1. Install Node.js (LTS) from nodejs.org.
2. Open this folder in VS Code, then open the terminal (Ctrl + `).
3. Run:
   ```bash
   npm install
   npm run dev
   ```
4. Open http://localhost:3000

## Where to edit
- `data/site.js`      your name, bio, email and social links
- `data/projects.js`  your projects (add one block per project)
- `public/images/`    put your thumbnails here and use "/images/name.jpg" in projects.js
- `app/globals.css`   colours and layout

Each project gets its own page automatically at /projects/<slug>.

## Project inquiry — Telegram setup (required)

The inquiry form is **three steps**: service → project details → contact.
Pricing is never asked or displayed. When a client submits, the server sends
one professionally formatted Telegram message to you. The success screen is
shown **only after Telegram confirms delivery**.

### 1. Create a bot and get your chat ID
1. In Telegram, message **@BotFather**, send `/newbot`, and follow the steps.
   Copy the bot token it gives you.
2. Send any message to your new bot.
3. Visit `https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates` in a browser.
   Copy the `"chat": { "id": ... }` number (it can be negative).

### 2. Add environment variables
Copy `.env.example` to `.env.local` in this folder and fill in:

```
TELEGRAM_BOT_TOKEN=123456789:AA...
TELEGRAM_CHAT_ID=123456789
TELEGRAM_WEBHOOK_SECRET=<long-random-secret>
```

Generate the secret with:
`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

Restart `npm run dev`. The token is read only on the server and is never
included in browser code.

If either bot value is missing, the inquiry page displays a setup notice and
submission returns a clear error — it will not pretend the message was sent.

### 3. Deploy
On Vercel, add `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` and
`TELEGRAM_WEBHOOK_SECRET` under **Project Settings → Environment Variables**,
then redeploy.

### 4. Activate the @yosefprojectbot webhook
The bot replies to `/start` and inline buttons through
`POST /api/telegram/webhook` (Vercel serverless function). After the site is
deployed and the three variables above exist in Vercel, run once:

```bash
npm run webhook:set
```

This calls Telegram's official `setWebhook` with:
- URL: `https://yosef-editor.vercel.app/api/telegram/webhook`
- `secret_token`: `TELEGRAM_WEBHOOK_SECRET` (validated on every request)
- `allowed_updates`: `message`, `callback_query`

Useful commands: `npm run webhook:info` (status), `npm run webhook:delete`
(detach). Optional `TELEGRAM_WEBHOOK_URL` overrides the webhook URL.
The endpoint rejects requests without the matching
`X-Telegram-Bot-Api-Secret-Token` header and uses in-memory rate limiting and
update-ID de-duplication.

### Optional settings
- `INQUIRY_EMAIL_API_KEY`, `INQUIRY_EMAIL_TO`, `INQUIRY_EMAIL_FROM` — an extra
  best-effort email copy via Resend. Telegram remains the source of truth.
- `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_TELEGRAM_URL` — override the
  contact buttons on the success screen (defaults live in `data/site.js`).

Inquiries are also saved locally to `data/inquiries.sqlite` (table
`project_requests`) after successful delivery.

## Put it online
1. Create a GitHub repository and push this folder.
2. Go to vercel.com, sign in with GitHub, click "Add New → Project", pick the repository, and click Deploy.
   Add the environment variables from above before deploying.
3. Every time you push a change, the site updates by itself.

## Admin dashboard (Supabase)

The portfolio now includes a private admin dashboard at `/admin`.

### 1. Create a Supabase project
1. Go to https://supabase.com and create a project.
2. In **Project Settings -> API** (or **Connect -> Framework: Next.js**), copy:
   - Project URL -> `NEXT_PUBLIC_SUPABASE_URL`
   - **Publishable key** (`sb_publishable_...`, formerly the `anon` key) -> `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`  
     (older projects may use `NEXT_PUBLIC_SUPABASE_ANON_KEY` — both are accepted)
   - **Secret key** (formerly `service_role` key) -> `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`), **server-only**

The admin login, session verification, `admin_users` authorization, RLS-protected dashboard CRUD, and public portfolio reads work with just the Project URL + Publishable Key. The server Secret Key additionally enables server-only operations such as persisting contact form inquiries into Supabase.

Add your values to `.env.local` locally and to Vercel **Environment Variables** for Production/Preview. Never put the Secret Key in a `NEXT_PUBLIC_*` variable.

### 2. Run the database migration
1. Open Supabase **SQL Editor**.
2. Run the SQL in `supabase/migrations/001_admin_dashboard.sql`.
   This creates tables for projects, services, inquiries, site content, skills, experience, testimonials, admin users, and the `portfolio` storage bucket with RLS policies.

### 3. Create the admin user (no public registration)
1. In Supabase **Authentication -> Users**, create a user with email/password for Yosef.
2. Copy the user's UUID.
3. Run this SQL in Supabase SQL Editor:

```sql
insert into public.admin_users (user_id, email, role, is_active)
values ('YOUR_AUTH_USER_UUID_HERE', 'your-admin@email.com', 'admin', true)
on conflict (user_id) do update set email = excluded.email, is_active = true;
```

Only users listed in `admin_users` with `is_active = true` can access `/admin`.

### 4. Storage
The migration creates a public bucket named `portfolio` for images. Admin image uploads are sent through a protected server API route (`/api/admin/upload`) and stored in this bucket.

### 5. Local development
```bash
npm install
npm run dev
```
Open:
- Portfolio: http://localhost:3000
- Admin login: http://localhost:3000/admin/login

### 6. Vercel deployment
Add these environment variables in Vercel:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
- `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`) — server-only
- `SUPABASE_STORAGE_BUCKET` (optional, defaults to `portfolio`)
- existing Telegram variables (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, etc.)

Redeploy after setting variables.

### 7. What the dashboard manages
- Overview stats (projects, services, inquiries, unread messages, recent activity)
- Projects CRUD (publish/unpublish, image upload, GitHub/live URLs, technologies)
- Services CRUD (description, price label, image, visibility)
- Client inquiries (read/unread, status, search/filter, delete)
- Website content (hero, about, skills, experience, testimonials, contact, social links, resume/CV)

### 8. Contact form + Telegram
The existing inquiry form still sends Telegram notifications. After Telegram confirms delivery, the inquiry is also saved to Supabase so it appears in the admin dashboard.

### Security notes
- Admin routes are protected by middleware + server-side admin checks.
- Admin API routes require an authenticated admin user.
- Database tables use Row Level Security (RLS).
- The Supabase service role key is server-only.
- No public admin registration is exposed.
