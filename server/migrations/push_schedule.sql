-- Asks the API every 5 minutes to send the reminders that are due. Run this on Supabase after deploying the API.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule('dose-mates-reminders', '*/5 * * * *', $$
  select net.http_post(
    url := 'https://dose-mates-api.vercel.app/api/push/run',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select value from dosemates.secrets where key = 'reminders')
    ),
    timeout_milliseconds := 30000
  ) where exists (select 1 from dosemates.push_devices)
$$);

-- Keeps the free database small.
select cron.schedule('dose-mates-cleanup', '23 3 * * *', $$
  delete from dosemates.push_sent where at < now() - interval '3 days';
  delete from dosemates.push_snoozes where until < now() - interval '1 day';
  delete from cron.job_run_details where end_time < now() - interval '3 days';
$$);
