-- supabase_kontakt_loeschfrist.sql (14.12.2026)
--
-- Löschfrist für Nachrichten aus dem Kontaktformular (Tabelle contact_messages): 6 Monate.
-- So steht es unter dem Formular („Nach 6 Monaten werden sie gelöscht“) und in PROJECT-CONTEXT.md.
--
-- Der Auftrag „kontakt-nachrichten-loeschen“ wurde am 08.10.2026 direkt in Supabase angelegt, aber nie als
-- Datei abgelegt. Diese Datei hält ihn fest und legt ihn neu an. Gibt es ihn schon, wird er ersetzt
-- (nicht doppelt angelegt). Die Datei darf also auch mehrfach ausgeführt werden.
--
-- Einmal im Supabase SQL Editor ausführen.
-- Täglich 03:15 UTC, vor dem Newsletter-Lauf (03:30) und den Akademie-Fragen (03:45).

-- pg_cron einschalten, falls noch nicht an (sonst ohne Wirkung)
create extension if not exists pg_cron;

select cron.unschedule('kontakt-nachrichten-loeschen')
where exists (select 1 from cron.job where jobname = 'kontakt-nachrichten-loeschen');

select cron.schedule(
  'kontakt-nachrichten-loeschen',
  '15 3 * * *',
  $$delete from public.contact_messages where created_at < now() - interval '6 months'$$
);

-- Kontrolle 1: der Auftrag ist da (eine Zeile)
select jobname, schedule, command, active from cron.job
where jobname = 'kontakt-nachrichten-loeschen';

-- Kontrolle 2: so viele Nachrichten würde der nächste Lauf löschen (das Formular gibt es seit Oktober 2026,
-- vor April 2027 ist das also 0)
select count(*) as faellig_zur_loeschung from public.contact_messages
where created_at < now() - interval '6 months';
