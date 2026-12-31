-- 4KMEDIA Free Website Program 2027
--
-- Access model
--   anon           no access at all
--   service_role   may call submit_application / record_eligibility_check /
--                  hit_rate_limit / set_crm_result only (used by the Next.js server)
--   authenticated  read-only through RLS, and only when listed in admin_users;
--                  every write goes through a SECURITY DEFINER function that
--                  checks the caller's role and writes the audit log
--
-- Supabase grants broad default privileges on the public schema, so everything
-- is revoked explicitly at the end of this file before the narrow grants.

create type public.application_status as enum (
  'new', 'under_review', 'verification_pending', 'shortlisted',
  'consultation_scheduled', 'selected', 'not_selected',
  'project_onboarding', 'completed'
);
create type public.eligibility_state as enum ('eligible', 'ineligible');
create type public.admin_role as enum ('viewer', 'reviewer', 'admin');

-- ─── Tables ────────────────────────────────────────────────────────────────

create table public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null check (length(full_name) between 1 and 120),
  role       public.admin_role not null default 'viewer',
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.campaign_settings (
  campaign          text primary key,
  selection_limit   integer not null default 5 check (selection_limit between 0 and 1000),
  applications_open boolean not null default true,
  score_weights     jsonb not null,
  updated_at        timestamptz not null default now(),
  updated_by        uuid references public.admin_users (user_id) on delete set null
);

insert into public.campaign_settings (campaign, score_weights) values (
  'free-website-2027',
  '{"business_verification":20,"operational_status":15,"credibility":15,"content_readiness":10,"website_requirements":15,"growth_potential":15,"consultation_commitment":10}'
);

create table public.applications (
  id                 uuid primary key default gen_random_uuid(),
  reference          text not null unique,
  campaign           text not null default 'free-website-2027' references public.campaign_settings (campaign),
  idempotency_key    uuid not null unique,
  status             public.application_status not null default 'new',
  eligibility        public.eligibility_state not null default 'eligible',
  eligibility_reason text,

  -- Columns used for search, filtering and duplicate detection. The complete
  -- validated submission lives in `answers`.
  full_name          text not null,
  email              text not null,
  mobile             text not null,
  business_name      text not null,
  brand_name         text,
  business_type      text not null,
  industry           text not null,
  city               text not null,
  state              text not null,
  gstin              text,
  domain             text,
  project_type       text not null,
  answers            jsonb not null,

  score_suggested    jsonb not null default '{}',
  score              jsonb,
  score_total        integer check (score_total between 0 and 100),

  utm                jsonb not null default '{}',
  crm_status         text not null default 'not_configured'
                     check (crm_status in ('not_configured', 'pending', 'synced', 'failed')),
  crm_record_id      text,
  crm_error          text,
  crm_synced_at      timestamptz,

  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index applications_status_idx  on public.applications (status, created_at desc);
create index applications_created_idx on public.applications (created_at desc);
create index applications_email_idx   on public.applications (lower(email));
create index applications_mobile_idx  on public.applications (mobile);
create index applications_gstin_idx   on public.applications (gstin) where gstin is not null;
create index applications_domain_idx  on public.applications (domain) where domain is not null;

create table public.consent_records (
  id             bigint generated always as identity primary key,
  application_id uuid not null references public.applications (id) on delete cascade,
  consent        text not null,
  granted        boolean not null,
  policy_version text not null,
  ip_hash        text,
  recorded_at    timestamptz not null default now()
);
create index consent_records_app_idx on public.consent_records (application_id);

-- Anonymous: outcome of step 1 only, nothing that identifies a person.
create table public.eligibility_checks (
  id         bigint generated always as identity primary key,
  eligible   boolean not null,
  failed     text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table public.application_notes (
  id             bigint generated always as identity primary key,
  application_id uuid not null references public.applications (id) on delete cascade,
  author_id      uuid references public.admin_users (user_id) on delete set null,
  body           text not null check (length(body) between 1 and 4000),
  created_at     timestamptz not null default now()
);
create index application_notes_app_idx on public.application_notes (application_id, created_at desc);

create table public.verification_records (
  id             bigint generated always as identity primary key,
  application_id uuid not null references public.applications (id) on delete cascade,
  recorded_by    uuid references public.admin_users (user_id) on delete set null,
  check_type     text not null check (check_type in
                 ('gst', 'udyam', 'registration', 'alternative_proof', 'domain', 'identity_authority', 'other')),
  outcome        text not null check (outcome in ('verified', 'failed', 'needs_more_information')),
  details        text check (length(details) <= 2000),
  created_at     timestamptz not null default now()
);
create index verification_records_app_idx on public.verification_records (application_id, created_at desc);

create table public.consultations (
  id             bigint generated always as identity primary key,
  application_id uuid not null references public.applications (id) on delete cascade,
  scheduled_by   uuid references public.admin_users (user_id) on delete set null,
  scheduled_for  timestamptz not null,
  mode           text not null check (mode in ('phone', 'video', 'in_person')),
  details        text check (length(details) <= 1000),
  created_at     timestamptz not null default now()
);
create index consultations_app_idx on public.consultations (application_id, scheduled_for desc);

-- Append-only. application_id has no foreign key so the trail outlives a
-- record that is erased on request.
create table public.audit_log (
  id             bigint generated always as identity primary key,
  actor_id       uuid,
  actor_name     text not null,
  action         text not null,
  application_id uuid,
  reference      text,
  details        jsonb not null default '{}',
  created_at     timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log (created_at desc);
create index audit_log_app_idx     on public.audit_log (application_id, created_at desc);

create table public.rate_limits (
  key          text not null,
  window_start timestamptz not null,
  hits         integer not null default 1,
  primary key (key, window_start)
);
create index rate_limits_window_idx on public.rate_limits (window_start);

-- ─── Internal helpers ──────────────────────────────────────────────────────

create function public.current_admin_role() returns public.admin_role
language sql stable security definer set search_path = '' as $$
  select role from public.admin_users where user_id = (select auth.uid()) and active;
$$;

create function public.require_role(p_min public.admin_role) returns public.admin_users
language plpgsql stable security definer set search_path = '' as $$
declare v public.admin_users;
begin
  select * into v from public.admin_users where user_id = auth.uid() and active;
  if v.user_id is null or v.role < p_min then
    raise exception 'not_authorized' using errcode = '42501';
  end if;
  return v;
end $$;

create function public.write_audit(
  p_actor public.admin_users, p_action text, p_application uuid, p_details jsonb
) returns void
language sql security definer set search_path = '' as $$
  insert into public.audit_log (actor_id, actor_name, action, application_id, reference, details)
  values ((p_actor).user_id, coalesce((p_actor).full_name, 'System'), p_action, p_application,
          (select reference from public.applications where id = p_application), coalesce(p_details, '{}'));
$$;

create function public.new_reference() returns text
language plpgsql volatile set search_path = '' as $$
declare
  -- 32 symbols without I, L, O, U, so references survive being read aloud.
  c constant text := '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  b bytea := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
  r text := '';
begin
  -- Bytes 6 and 8 of a v4 UUID hold fixed version bits; use 9-15.
  for i in 9..15 loop
    r := r || substr(c, (get_byte(b, i) % 32) + 1, 1);
  end loop;
  return '4KM-27-' || r;
end $$;

-- ─── Called by the Next.js server (service_role) ───────────────────────────

create function public.hit_rate_limit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  n integer;
begin
  insert into public.rate_limits as r (key, window_start) values (p_key, w)
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning hits into n;
  delete from public.rate_limits where window_start < now() - interval '2 days';
  return n <= p_limit;
end $$;

create function public.record_eligibility_check(p_eligible boolean, p_failed text[])
returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.eligibility_checks (eligible, failed) values (p_eligible, coalesce(p_failed, '{}'));
  return (select applications_open from public.campaign_settings where campaign = 'free-website-2027');
end $$;

-- Idempotent: the same key always returns the same reference.
create function public.submit_application(
  p_idempotency_key uuid,
  p_row             jsonb,
  p_answers         jsonb,
  p_score_suggested jsonb,
  p_utm             jsonb,
  p_consents        jsonb,
  p_policy_version  text,
  p_ip_hash         text,
  p_crm_status      text
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.applications;
begin
  select * into v from public.applications where idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object('id', v.id, 'reference', v.reference, 'created', false);
  end if;

  if not (select applications_open from public.campaign_settings where campaign = 'free-website-2027') then
    raise exception 'applications_closed' using errcode = 'P0001';
  end if;

  loop
    begin
      insert into public.applications (
        reference, idempotency_key, full_name, email, mobile, business_name, brand_name,
        business_type, industry, city, state, gstin, domain, project_type,
        answers, score_suggested, utm, crm_status
      ) values (
        public.new_reference(), p_idempotency_key, p_row->>'full_name', lower(p_row->>'email'),
        p_row->>'mobile', p_row->>'business_name', p_row->>'brand_name', p_row->>'business_type',
        p_row->>'industry', p_row->>'city', p_row->>'state', p_row->>'gstin', lower(p_row->>'domain'),
        p_row->>'project_type', p_answers, p_score_suggested, coalesce(p_utm, '{}'), p_crm_status
      ) returning * into v;
      exit;
    exception when unique_violation then
      -- Either a concurrent request with the same key won, or the random
      -- reference collided; return the winner or draw another reference.
      select * into v from public.applications where idempotency_key = p_idempotency_key;
      if found then
        return jsonb_build_object('id', v.id, 'reference', v.reference, 'created', false);
      end if;
    end;
  end loop;

  insert into public.consent_records (application_id, consent, granted, policy_version, ip_hash)
  select v.id, key, value::boolean, p_policy_version, p_ip_hash from jsonb_each_text(p_consents);

  insert into public.audit_log (actor_name, action, application_id, reference)
  values ('Applicant', 'application_submitted', v.id, v.reference);

  return jsonb_build_object('id', v.id, 'reference', v.reference, 'created', true);
end $$;

create function public.set_crm_result(p_id uuid, p_status text, p_record_id text, p_error text)
returns void
language sql security definer set search_path = '' as $$
  update public.applications set
    crm_status = p_status,
    crm_record_id = coalesce(p_record_id, crm_record_id),
    crm_error = left(p_error, 500),
    crm_synced_at = case when p_status = 'synced' then now() else crm_synced_at end
  where id = p_id;
$$;

-- ─── Called by signed-in administrators ────────────────────────────────────

create function public.admin_set_status(p_id uuid, p_status public.application_status, p_reason text default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  a public.admin_users := public.require_role('reviewer');
  v public.applications;
  v_limit integer;
  -- A business holds one of the places from selection until completion.
  holds constant public.application_status[] := array['selected', 'project_onboarding', 'completed']::public.application_status[];
begin
  -- Lock the campaign row first so two concurrent selections are serialised.
  select selection_limit into v_limit from public.campaign_settings
    where campaign = 'free-website-2027' for update;
  select * into v from public.applications where id = p_id for update;
  if not found then raise exception 'application_not_found'; end if;
  if v.status = p_status then return; end if;

  if p_status = any (holds) or v.status = any (holds) then
    perform public.require_role('admin');
  end if;
  if p_status = any (holds) and not v.status = any (holds) then
    if v.eligibility = 'ineligible' then raise exception 'application_ineligible'; end if;
    if (select count(*) from public.applications where campaign = v.campaign and status = any (holds)) >= v_limit then
      raise exception 'selection_limit_reached';
    end if;
  end if;

  update public.applications set status = p_status, updated_at = now() where id = p_id;
  perform public.write_audit(a, 'status_changed', p_id,
    jsonb_strip_nulls(jsonb_build_object('from', v.status, 'to', p_status, 'reason', nullif(trim(p_reason), ''))));
end $$;

create function public.admin_set_eligibility(p_id uuid, p_state public.eligibility_state, p_reason text)
returns void
language plpgsql security definer set search_path = '' as $$
declare a public.admin_users := public.require_role('reviewer');
begin
  if p_state = 'ineligible' and coalesce(trim(p_reason), '') = '' then raise exception 'reason_required'; end if;
  update public.applications set eligibility = p_state, eligibility_reason = nullif(trim(p_reason), ''), updated_at = now()
    where id = p_id and (p_state = 'eligible' or status not in ('selected', 'project_onboarding', 'completed'));
  if not found then raise exception 'change_status_first'; end if;
  perform public.write_audit(a, 'eligibility_changed', p_id, jsonb_build_object('to', p_state, 'reason', p_reason));
end $$;

create function public.admin_add_note(p_id uuid, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.admin_users := public.require_role('reviewer');
begin
  insert into public.application_notes (application_id, author_id, body) values (p_id, a.user_id, trim(p_body));
  perform public.write_audit(a, 'note_added', p_id, '{}');
end $$;

create function public.admin_record_verification(p_id uuid, p_check text, p_outcome text, p_details text) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.admin_users := public.require_role('reviewer');
begin
  insert into public.verification_records (application_id, recorded_by, check_type, outcome, details)
  values (p_id, a.user_id, p_check, p_outcome, nullif(trim(p_details), ''));
  perform public.write_audit(a, 'verification_recorded', p_id, jsonb_build_object('check', p_check, 'outcome', p_outcome));
end $$;

create function public.admin_schedule_consultation(p_id uuid, p_when timestamptz, p_mode text, p_details text) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.admin_users := public.require_role('reviewer');
begin
  if p_when < now() then raise exception 'consultation_in_past'; end if;
  insert into public.consultations (application_id, scheduled_by, scheduled_for, mode, details)
  values (p_id, a.user_id, p_when, p_mode, nullif(trim(p_details), ''));
  perform public.write_audit(a, 'consultation_scheduled', p_id, jsonb_build_object('for', p_when, 'mode', p_mode));
  if (select status from public.applications where id = p_id)
     in ('new', 'under_review', 'verification_pending', 'shortlisted') then
    perform public.admin_set_status(p_id, 'consultation_scheduled');
  end if;
end $$;

-- Scores are points per criterion, each capped by the configured weight.
create function public.admin_save_score(p_id uuid, p_score jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  a public.admin_users := public.require_role('reviewer');
  w jsonb; k text; pts integer; total integer := 0; clean jsonb := '{}';
begin
  select score_weights into w from public.campaign_settings where campaign = 'free-website-2027';
  for k in select jsonb_object_keys(w) loop
    pts := (p_score->>k)::integer;
    if pts is null or pts < 0 or pts > (w->>k)::integer then
      raise exception 'invalid_score';
    end if;
    total := total + pts;
    clean := clean || jsonb_build_object(k, pts);
  end loop;
  update public.applications set score = clean, score_total = total, updated_at = now() where id = p_id;
  if not found then raise exception 'application_not_found'; end if;
  perform public.write_audit(a, 'score_saved', p_id, jsonb_build_object('total', total, 'score', clean));
end $$;

create function public.admin_update_settings(p_limit integer, p_open boolean, p_weights jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  a public.admin_users := public.require_role('admin');
  old public.campaign_settings;
  k text;
begin
  select * into old from public.campaign_settings where campaign = 'free-website-2027' for update;
  for k in select jsonb_object_keys(old.score_weights) loop
    if (p_weights->>k)::integer is null or (p_weights->>k)::integer < 0 then raise exception 'invalid_weights'; end if;
  end loop;
  if (select count(*) from jsonb_object_keys(p_weights)) <> (select count(*) from jsonb_object_keys(old.score_weights))
     or (select sum(value::integer) from jsonb_each_text(p_weights)) <> 100 then
    raise exception 'weights_must_total_100';
  end if;
  update public.campaign_settings
    set selection_limit = p_limit, applications_open = p_open, score_weights = p_weights,
        updated_at = now(), updated_by = a.user_id
    where campaign = 'free-website-2027';
  perform public.write_audit(a, 'settings_changed', null, jsonb_build_object(
    'selection_limit', jsonb_build_array(old.selection_limit, p_limit),
    'applications_open', jsonb_build_array(old.applications_open, p_open),
    'score_weights', p_weights));
end $$;

create function public.admin_log_export(p_count integer, p_filters jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.admin_users := public.require_role('admin');
begin
  perform public.write_audit(a, 'csv_exported', null, jsonb_build_object('rows', p_count, 'filters', p_filters));
end $$;

-- Permanently removes one applicant's record (privacy requests). Notes,
-- verification, consultations and consents cascade; the audit entry stays.
create function public.admin_delete_application(p_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare a public.admin_users := public.require_role('admin');
begin
  if coalesce(trim(p_reason), '') = '' then raise exception 'reason_required'; end if;
  perform 1 from public.applications where id = p_id;
  if not found then raise exception 'application_not_found'; end if;
  perform public.write_audit(a, 'application_deleted', p_id, jsonb_build_object('reason', p_reason));
  delete from public.applications where id = p_id;
end $$;

create function public.admin_dashboard() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('viewer');
  return (select jsonb_build_object(
    'total', count(*),
    'eligible', count(*) filter (where eligibility = 'eligible'),
    'ineligible', count(*) filter (where eligibility = 'ineligible'),
    'shortlisted', count(*) filter (where status = 'shortlisted'),
    'consultations', count(*) filter (where status = 'consultation_scheduled'),
    'selected', count(*) filter (where status in ('selected', 'project_onboarding', 'completed')),
    'rejected', count(*) filter (where status = 'not_selected'),
    'screened_out', (select count(*) from public.eligibility_checks where not eligible)
  ) from public.applications);
end $$;

-- Other applications sharing an email, mobile, GSTIN or domain.
create function public.admin_duplicates(p_ids uuid[]) returns table (
  application_id uuid, duplicate_id uuid, reference text, business_name text, matched text[]
)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_role('viewer');
  return query
  select a.id, b.id, b.reference, b.business_name, array_remove(array[
      case when a.email = b.email then 'email' end,
      case when a.mobile = b.mobile then 'mobile' end,
      case when a.gstin = b.gstin then 'GSTIN' end,
      case when a.domain = b.domain then 'domain' end], null)
  from public.applications a
  join public.applications b on b.id <> a.id and
    (a.email = b.email or a.mobile = b.mobile or a.gstin = b.gstin or a.domain = b.domain)
  where a.id = any (p_ids);
end $$;

-- ─── Row level security ────────────────────────────────────────────────────

alter table public.admin_users          enable row level security;
alter table public.campaign_settings    enable row level security;
alter table public.applications         enable row level security;
alter table public.consent_records      enable row level security;
alter table public.eligibility_checks   enable row level security;
alter table public.application_notes    enable row level security;
alter table public.verification_records enable row level security;
alter table public.consultations        enable row level security;
alter table public.audit_log            enable row level security;
alter table public.rate_limits          enable row level security;

do $$
declare t text;
begin
  foreach t in array array['admin_users', 'campaign_settings', 'applications', 'consent_records',
    'application_notes', 'verification_records', 'consultations', 'audit_log'] loop
    execute format('create policy "admins read" on public.%I for select to authenticated
      using ((select public.current_admin_role()) is not null)', t);
  end loop;
end $$;

-- ─── Privileges ────────────────────────────────────────────────────────────

revoke all on
  public.admin_users, public.campaign_settings, public.applications, public.consent_records,
  public.eligibility_checks, public.application_notes, public.verification_records,
  public.consultations, public.audit_log, public.rate_limits
from public, anon, authenticated, service_role;

do $$
declare f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p where p.pronamespace = 'public'::regnamespace
      and p.proname in ('current_admin_role', 'require_role', 'write_audit', 'new_reference', 'hit_rate_limit',
        'record_eligibility_check', 'submit_application', 'set_crm_result', 'admin_set_status',
        'admin_set_eligibility', 'admin_add_note', 'admin_record_verification', 'admin_schedule_consultation',
        'admin_save_score', 'admin_update_settings', 'admin_log_export', 'admin_delete_application',
        'admin_dashboard', 'admin_duplicates')
  loop
    execute format('revoke all on function %s from public, anon, authenticated, service_role', f);
    if (select proname from pg_proc where oid = f) in
       ('hit_rate_limit', 'record_eligibility_check', 'submit_application', 'set_crm_result') then
      execute format('grant execute on function %s to service_role', f);
    elsif (select proname from pg_proc where oid = f) ~ '^(admin_|current_admin_role)' then
      execute format('grant execute on function %s to authenticated', f);
    end if;
  end loop;
end $$;

grant select on
  public.admin_users, public.campaign_settings, public.applications, public.consent_records,
  public.application_notes, public.verification_records, public.consultations, public.audit_log
to authenticated;
