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
