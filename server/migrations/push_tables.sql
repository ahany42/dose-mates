-- Notifications that arrive while Dose Mates is closed. Run this before deploying the code that uses it.

-- The browsers and phones that agreed to notifications.
create table if not exists dosemates.push_devices (
  endpoint text primary key,
  user_id uuid not null references dosemates.users (id),
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
create index if not exists push_devices_user_id_idx on dosemates.push_devices (user_id);

-- What each person was already told, so nobody is told twice.
create table if not exists dosemates.push_sent (
  user_id uuid not null references dosemates.users (id),
  medicine_id uuid not null references dosemates.medicines (id),
  date text not null,
  time text not null,
  stage text not null check (stage in ('due', 'missed')),
  at timestamptz not null default now(),
  primary key (user_id, medicine_id, date, time, stage)
);

create table if not exists dosemates.push_snoozes (
  user_id uuid not null references dosemates.users (id),
  medicine_id uuid not null references dosemates.medicines (id),
  date text not null,
  time text not null,
  until timestamptz not null,
  primary key (user_id, medicine_id, date, time)
);

-- Keys the server makes for itself. Only the server's own database user can read them.
create table if not exists dosemates.secrets (key text primary key, value text not null);
insert into dosemates.secrets (key, value)
values ('reminders', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
on conflict (key) do nothing;

alter table dosemates.push_devices enable row level security;
alter table dosemates.push_sent enable row level security;
alter table dosemates.push_snoozes enable row level security;
alter table dosemates.secrets enable row level security;
