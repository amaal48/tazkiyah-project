-- supabase_newsletter.sql
--
-- Newsletter zum Wochenbericht (Double-Opt-in), siehe api/newsletter.js und src/newsletter/service.js.
-- Einmal im Supabase SQL Editor ausführen. Kann erneut ausgeführt werden.
--
-- Datenschutz: gespeichert werden nur E-Mail-Adresse, Herkunft (Formular/Konto) und Zeitpunkte
-- (Anmeldung, Bestätigung = Nachweis der Einwilligung). Abmelden löscht die Zeile ganz.
-- Unbestätigte Anmeldungen werden nach 7 Tagen gelöscht (pg_cron unten).
-- Kein Zugriff für Besucher: RLS an, keine Policies; nur der Service-Role-Key (Server) liest und schreibt.

create table if not exists public.newsletter_subscribers (
  id                  uuid primary key default gen_random_uuid(),
  email               text not null unique check (email = lower(email) and length(email) <= 254),
  status              text not null default 'pending' check (status in ('pending', 'active')),
  source              text not null default 'formular' check (source in ('formular', 'konto')),
  confirm_token_hash  text,
  confirm_expires_at  timestamptz,
  confirm_sent_at     timestamptz,
  unsubscribe_token   text not null unique,
  created_at          timestamptz not null default now(),
  confirmed_at        timestamptz
);

create index if not exists newsletter_subscribers_confirm_idx on public.newsletter_subscribers (confirm_token_hash);
create index if not exists newsletter_subscribers_status_idx on public.newsletter_subscribers (status);

alter table public.newsletter_subscribers enable row level security;

-- Welche Ausgabe an wen ging (verhindert doppelten Versand, wenn der Lauf wiederholt wird)
create table if not exists public.newsletter_deliveries (
  report_id      uuid not null references public.weekly_reports (id) on delete cascade,
  subscriber_id  uuid not null references public.newsletter_subscribers (id) on delete cascade,
  sent_at        timestamptz not null default now(),
  primary key (report_id, subscriber_id)
);

alter table public.newsletter_deliveries enable row level security;

-- Unbestätigte Anmeldungen nach 7 Tagen löschen (täglich 03:30 UTC). pg_cron ist schon an (Kontaktformular).
select cron.unschedule('newsletter-unbestaetigt-loeschen')
where exists (select 1 from cron.job where jobname = 'newsletter-unbestaetigt-loeschen');

select cron.schedule(
  'newsletter-unbestaetigt-loeschen',
  '30 3 * * *',
  $$delete from public.newsletter_subscribers where status = 'pending' and created_at < now() - interval '7 days'$$
);

-- Kontrolle: beide Tabellen mit RLS, keine Policies, Lösch-Auftrag vorhanden
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename like 'newsletter_%';
select count(*) as policies from pg_policies where schemaname = 'public' and tablename like 'newsletter_%';
select jobname, schedule from cron.job where jobname = 'newsletter-unbestaetigt-loeschen';
