# Nayan Quiz
Flask + Supabase. Share a quiz link, collect answers, read them at `/admin`.
Anyone can message Nayan at `/reply` (name + message); Nayan reads and replies at `/Nayan` with the admin password.
Quizzes, questions, responses, answers and Nayan messages are stored in your Supabase project.

## 1. Supabase
1. Create a project at supabase.com.
2. SQL Editor > New query > paste `supabase_schema.sql` > Run. This creates the tables and turns on
   Row Level Security with no policies, so the public anon key cannot read anything.
3. Project Settings > API: copy the **Project URL** and the **service_role** key.
   The service_role key is a secret: use it only as a server env var, never in frontend code or git.

## 2. Environment variables
    SECRET_KEY=...                  # long random string, signs the admin session
    ADMIN_PASSWORD=...              # your admin login
    SUPABASE_URL=https://xxxx.supabase.co
    SUPABASE_SERVICE_ROLE_KEY=...
    COOKIE_SECURE=1                 # use 0 only on http://localhost

## 3. Run locally
    pip install -r requirements.txt
    (export the variables above, COOKIE_SECURE=0)
    python app.py                   # http://localhost:5000/admin

## 4. Deploy (Render / Railway / Fly)
Build: `pip install -r requirements.txt`. Start: `gunicorn app:app --workers 2 --bind 0.0.0.0:$PORT`.
Add the env vars above. No disk is needed because data lives in Supabase.

## Message pages
- `/reply` — public. Type your name and a message. Nayan's replies appear below on the same device/browser.
- `/Nayan` (or `/nayan`) — sign in with `ADMIN_PASSWORD`. Filter All / Unread / Needs reply / Replied, reply, edit or remove a reply, mark read/unread, delete.
- `/a` — a two-way chat with Nayan. **No password: anyone who has the link can read the whole conversation and send messages.** Nayan answers in the **Chat with A** tab at `/Nayan`.
  Messages are stored in the Supabase `chat` table (not in the browser), and new ones appear within a few seconds.
- Already set up Supabase before this update? Run `supabase_schema.sql` again: it only adds missing tables, existing data is untouched.

## Notes
- `test_flow.py` runs the full flow against the Supabase project in your env vars and leaves a test quiz called "Friends" behind. Use a separate test project, not production.
- Supabase's API returns at most 1000 rows per request; responses lists are capped at 1000 per quiz.
