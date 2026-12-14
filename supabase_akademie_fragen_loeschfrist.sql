-- supabase_akademie_fragen_loeschfrist.sql (14.12.2026)
--
-- Löschfrist für Fragen aus „Frage nicht gefunden?“ (Tabelle academy_questions): 6 Monate, wie beim Kontaktformular.
-- Die Fragen enthalten keine E-Mail-Adresse, können aber im Freitext Persönliches enthalten. Was in FAQ oder Akademie
-- übernommen wurde, steht dann dort in eigenen Worten; die gespeicherte Frage wird nicht mehr gebraucht.
--
-- Einmal im Supabase SQL Editor ausführen. pg_cron ist schon an (Kontaktformular, Newsletter).
-- Täglich 03:45 UTC, nach dem Newsletter-Lauf (03:30).

select cron.unschedule('akademie-fragen-loeschen')
where exists (select 1 from cron.job where jobname = 'akademie-fragen-loeschen');

select cron.schedule(
  'akademie-fragen-loeschen',
  '45 3 * * *',
  $$delete from public.academy_questions where created_at < now() - interval '6 months'$$
);

-- Kontrolle: alle drei Lösch-Aufträge vorhanden
select jobname, schedule, command from cron.job
where jobname in ('kontakt-nachrichten-loeschen', 'newsletter-unbestaetigt-loeschen', 'akademie-fragen-loeschen')
order by jobname;
