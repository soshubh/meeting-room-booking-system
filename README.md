# Meeting Room Booking System

Internal meeting-room booking platform for GradRight. The app supports:

- Slack-based room booking and cancellation
- Web login with Slack OAuth via Supabase
- Admin room, booking, audit-log, and notification management
- Employee self-service booking, editing, and cancellation

This project is built with Next.js App Router, Supabase, and Slack platform integrations.

## Product surface

### Web app
- `/login`
  - Slack sign-in entry point
- `/employee`
  - employee dashboard for availability, booking history, edit, and cancel
- `/admin/overview`
  - operational overview, booking activity, timeline, and today’s bookings
- `/admin/bookings`
  - admin booking management
- `/admin/rooms`
  - room creation, editing, status management, and hard delete flow
- `/admin/audit-log`
  - recent activity and audit history
- `/admin/notifciation`
  - admin notifications UI for channel messaging

### Slack app
- `/slack/command`
  - slash commands such as room booking and cancellation
- `/slack/interactions`
  - modal interactions and submissions
- `/slack/events`
  - app mention handling
- `/slack/options`
  - reserved for dynamic option loading

## Tech stack

- Next.js 16
- React 19
- TypeScript
- Supabase
- Slack platform APIs
- Recharts
- Radix/shadcn-style UI primitives

## Local development

### 1. Install dependencies

```bash
npm install
```

### 2. Create `.env`

Use these variables:

```env
PORT=5050
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
APP_URL=http://localhost:3000

SLACK_SIGNING_SECRET=
SLACK_VERIFICATION_TOKEN=
SLACK_CLIENT_ID=
SLACK_CLIENT_SECRET=
SLACK_BOT_TOKEN=
SLACK_TEAM_ID=
```

Notes:
- local Next dev still runs on `3000` unless you explicitly start it on another port
- `APP_URL` should match the public app origin you are testing against
- for local Slack testing, that usually means an ngrok URL, not localhost

### 3. Run the app

```bash
npm run dev
```

Open:

- [http://localhost:3000](http://localhost:3000)

## Supabase setup

### Required auth configuration

In Supabase `Authentication -> URL Configuration`:

- `Site URL`
  - local: your ngrok URL
  - production: your deployed domain
- `Redirect URLs`
  - app origin
  - app origin + `/auth/popup-callback`

Example production values:

- `https://gradright-booking.vercel.app`
- `https://gradright-booking.vercel.app/auth/popup-callback`

### Required database objects

The app expects:

- `users`
- `rooms`
- `amenities`
- `room_amenities`
- `bookings`
- `audit_logs`
- `notifications`

The notifications feature also expects:

- enum `notification_status`
- view `notification_details`

### Notification schema

If notifications are not yet set up, run the SQL used by this project in Supabase SQL Editor:

```sql
begin;

do $$ begin
  create type public.notification_status as enum ('DRAFT', 'SCHEDULED', 'SENT', 'FAILED');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  channel text not null,
  message text not null,
  description text,
  start_time timestamptz,
  end_time timestamptz,
  send_time timestamptz,
  status public.notification_status not null default 'DRAFT',
  sent_at timestamptz,
  slack_channel_id text,
  slack_message_ts text,
  failure_reason text,
  created_by uuid references public.users(id) on delete set null,
  updated_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notifications_title_trimmed check (length(trim(title)) > 0),
  constraint notifications_channel_trimmed check (length(trim(channel)) > 0),
  constraint notifications_message_trimmed check (length(trim(message)) > 0),
  constraint notifications_time_range_valid check (
    start_time is null
    or end_time is null
    or start_time <= end_time
  )
);

create index if not exists idx_notifications_status
  on public.notifications(status);

create index if not exists idx_notifications_send_time
  on public.notifications(send_time);

create index if not exists idx_notifications_created_at
  on public.notifications(created_at desc);

create index if not exists idx_notifications_channel
  on public.notifications(channel);

drop trigger if exists trg_notifications_updated_at on public.notifications;
create trigger trg_notifications_updated_at
before update on public.notifications
for each row
execute function public.set_updated_at();

create or replace view public.notification_details as
select
  n.id,
  n.title,
  n.channel,
  n.message,
  n.description,
  n.start_time,
  n.end_time,
  n.send_time,
  n.status,
  n.sent_at,
  n.slack_channel_id,
  n.slack_message_ts,
  n.failure_reason,
  n.created_by,
  creator.name as created_by_name,
  n.updated_by,
  updater.name as updated_by_name,
  n.created_at,
  n.updated_at
from public.notifications n
left join public.users creator on creator.id = n.created_by
left join public.users updater on updater.id = n.updated_by;

commit;
```

## Slack setup

### Required request URLs

Set these in your Slack app:

- Slash commands
  - `/slack/command`
- Interactivity
  - `/slack/interactions`
- Event subscriptions
  - `/slack/events`

Production example:

- `https://gradright-booking.vercel.app/slack/command`
- `https://gradright-booking.vercel.app/slack/interactions`
- `https://gradright-booking.vercel.app/slack/events`

### Required bot scopes

At minimum, this app expects Slack scopes that cover:

- posting messages
- reading app mentions
- modal interactions
- opening direct messages / app home messaging

The exact Slack setup may evolve, but if mention help or channel posts fail, check:

- `chat:write`
- `app_mentions:read`
- `im:write`

After changing scopes:

- save changes
- reinstall the Slack app

## Notification behavior

Admin notifications currently behave as follows:

- `DRAFT`
  - save only
- `SCHEDULED`
  - save only
- `SENT`
  - save and send immediately to the Slack channel

Scheduled delivery is not yet automated. `send_time` is persisted, but no background runner is currently sending scheduled notifications automatically.

## Deleted room behavior

Room deletion is hard delete for the actual room record, but booking history is preserved.

Current model:

- the room record is deleted
- booking history survives
- bookings can keep room snapshot fields
- upcoming/ongoing bookings are cancelled during deletion flow

This preserves auditability without keeping the original room as an active room record.

## Deployment

Recommended production host:

- Vercel

### Required Vercel environment variables

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `APP_URL`
- `SLACK_SIGNING_SECRET`
- `SLACK_VERIFICATION_TOKEN`
- `SLACK_CLIENT_ID`
- `SLACK_CLIENT_SECRET`
- `SLACK_BOT_TOKEN`
- `SLACK_TEAM_ID`

For production:

```env
APP_URL=https://gradright-booking.vercel.app
```

After updating env vars:

- redeploy the project

## Important implementation notes

- Slack booking and cancel modal submissions are optimized to return the Slack modal response immediately
- follow-up channel messages are non-blocking, so Slack does not show false submit errors after a successful booking/cancellation
- the root TypeScript config is scoped to the Next.js app runtime and excludes legacy non-Next files from deploy-blocking type checks

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Repository structure

```text
src/app
  admin/
  api/
  auth/
  employee/
  login/
  slack/

src/components
  admin/
  employee/
  public/
  ui/

src/lib
  config/
  controllers/
  services/
  slack/
  types/
  utils/
```

## Current status

Implemented:

- web booking flow
- Slack booking flow
- Slack cancellation flow
- admin room management
- admin booking management
- admin audit log
- admin notification management UI + immediate send flow
- employee booking history and edit/cancel flow

Not fully automated yet:

- scheduled notification sending
- background notification runner
- long-term operational jobs beyond manual or separately deployed flows
