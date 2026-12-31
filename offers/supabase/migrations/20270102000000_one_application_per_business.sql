-- One application per business.
--
-- A second application that shares an email, mobile number, GSTIN or domain with
-- an earlier one in the same campaign is refused, whatever the first one's stage.
-- Deleting the earlier application in the admin area lets the business apply again.

create function public.refuse_repeat_application() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Serialise submissions so two sent at the same moment cannot both pass.
  perform pg_advisory_xact_lock(hashtext('submit_application:' || new.campaign));
  if exists (
    select 1 from public.applications a
    where a.campaign = new.campaign
      -- The same key is a retry; submit_application answers it with the first reference.
      and a.idempotency_key <> new.idempotency_key
      and (a.email = new.email or a.mobile = new.mobile or a.gstin = new.gstin or a.domain = new.domain)
  ) then
    raise exception 'already_applied' using errcode = 'P0001';
  end if;
  return new;
end $$;

create trigger refuse_repeat_application before insert on public.applications
  for each row execute function public.refuse_repeat_application();

-- Early check for the form. Both details must match the same application, so
-- knowing only someone's email or only their number reveals nothing.
create function public.has_applied(p_email text, p_mobile text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.applications
    where campaign = 'free-website-2027' and email = lower(p_email) and mobile = p_mobile
  );
$$;

revoke all on function public.refuse_repeat_application() from public, anon, authenticated, service_role;
revoke all on function public.has_applied(text, text) from public, anon, authenticated, service_role;
grant execute on function public.has_applied(text, text) to service_role;
