\set ON_ERROR_STOP on
\set QUIET on
create schema test;
create function test.expect_error(q text, pattern text) returns void language plpgsql as $$
begin
  begin execute q;
  exception when others then
    if sqlerrm !~ pattern then raise exception 'expected "%" but got "%" from: %', pattern, sqlerrm, q; end if;
    return;
  end;
  raise exception 'expected "%" but nothing failed: %', pattern, q;
end $$;
create function test.ok(c boolean, label text) returns void language plpgsql as $$
begin if c is not true then raise exception 'FAILED: %', label; end if; raise notice 'ok - %', label; end $$;
create function test.act_as(u text) returns void language sql as
  $$ select set_config('request.jwt.claims', json_build_object('sub', u)::text, false) $$;
create function test.submit(k uuid, em text, mob text default null) returns jsonb language sql as $$
  select public.submit_application(k, jsonb_build_object('full_name','A','email',em,'mobile',coalesce(mob, substr(translate(md5(em),'abcdef','123456'),1,10)),
    'business_name','B','business_type','llp','industry','X','city','C','state','S','project_type','new'),
    '{}','{}','{}','{"accuracy":true,"marketing":false}','v1','iphash','not_configured') $$;
grant usage on schema test to anon, authenticated, service_role;

insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b'),
  ('00000000-0000-0000-0000-00000000000c'), ('00000000-0000-0000-0000-00000000000d');
insert into public.admin_users (user_id, full_name, role) values
  ('00000000-0000-0000-0000-00000000000a', 'Ada Admin', 'admin'),
  ('00000000-0000-0000-0000-00000000000b', 'Ravi Reviewer', 'reviewer'),
  ('00000000-0000-0000-0000-00000000000c', 'Vic Viewer', 'viewer');

-- anon: nothing
set role anon;
select test.expect_error('select * from public.applications', 'permission denied');
select test.expect_error('select public.admin_dashboard()', 'permission denied');
select test.expect_error($$select test.submit(gen_random_uuid(), 'x@y.z')$$, 'permission denied');
reset role;

-- service_role: functions only
set role service_role;
select test.expect_error('select * from public.applications', 'permission denied');
select test.expect_error($$select public.admin_set_status(gen_random_uuid(), 'selected')$$, 'permission denied');
select test.ok(test.submit('11111111-1111-1111-1111-111111111111', 'One@X.in')->>'reference' ~ '^4KM-27-[0-9A-HJKMNP-TV-Z]{7}$', 'reference format');
select test.ok((test.submit('11111111-1111-1111-1111-111111111111', 'One@X.in')->>'created') = 'false', 'resubmitting the same key creates nothing');
select count(test.submit(gen_random_uuid(), 'n' || g || '@x.in')) from generate_series(1, 7) g \g /dev/null
select test.expect_error($$select test.submit(gen_random_uuid(), 'ONE@x.in', '9000000000')$$, 'already_applied');
select test.submit(gen_random_uuid(), 'n8@x.in', '9000000008') \g /dev/null
select test.expect_error($$select test.submit(gen_random_uuid(), 'other@x.in', '9000000008')$$, 'already_applied');
select test.ok(public.has_applied('N8@x.in', '9000000008'), 'a returning applicant is recognised');
select test.ok(not public.has_applied('n8@x.in', '9000000001'), 'one matching detail reveals nothing');
select test.ok(public.hit_rate_limit('k', 2, 3600) and public.hit_rate_limit('k', 2, 3600) and not public.hit_rate_limit('k', 2, 3600), 'rate limit trips on the third hit');
reset role;
select test.ok(count(*) = 9, 'nine applications stored') from public.applications;
select test.ok(count(*) = 2, 'consents recorded') from public.consent_records c join public.applications a on a.id = c.application_id where a.email = 'one@x.in';

-- signed in but not an administrator
set role authenticated;
select test.act_as('00000000-0000-0000-0000-00000000000d');
select test.ok(count(*) = 0, 'non-admin sees no applications') from public.applications;
select test.expect_error('select public.admin_dashboard()', 'not_authorized');

-- viewer reads, cannot write
select test.act_as('00000000-0000-0000-0000-00000000000c');
select test.ok(count(*) = 9, 'viewer reads applications') from public.applications;
select test.expect_error($$update public.applications set status = 'selected'$$, 'permission denied');
select test.expect_error($$update public.admin_users set role = 'admin'$$, 'permission denied');
select test.expect_error($$delete from public.audit_log$$, 'permission denied');
select test.expect_error($$select public.admin_add_note((select id from public.applications limit 1), 'x')$$, 'not_authorized');

-- reviewer works the pipeline but cannot select, export or change settings
select test.act_as('00000000-0000-0000-0000-00000000000b');
select public.admin_set_status((select id from public.applications where email = 'one@x.in'), 'under_review') \g /dev/null
select public.admin_schedule_consultation((select id from public.applications where email = 'one@x.in'), now() + interval '1 day', 'phone', null) \g /dev/null
select test.ok(status = 'consultation_scheduled', 'scheduling moves the stage') from public.applications where email = 'one@x.in';
select test.expect_error($$select public.admin_set_status((select id from public.applications limit 1), 'selected')$$, 'not_authorized');
select test.expect_error($$select public.admin_log_export(1, '{}')$$, 'not_authorized');
select test.expect_error($$select public.admin_update_settings(50, true, '{}')$$, 'not_authorized');
select test.expect_error($$select public.write_audit(null, 'forged', null, '{}')$$, 'permission denied');
select test.expect_error($$select public.admin_save_score((select id from public.applications limit 1), '{"business_verification":21}')$$, 'invalid_score');
select public.admin_save_score((select id from public.applications where email = 'one@x.in'),
  '{"business_verification":20,"operational_status":15,"credibility":10,"content_readiness":10,"website_requirements":10,"growth_potential":10,"consultation_commitment":10}') \g /dev/null
select test.ok(score_total = 85, 'score total computed in the database') from public.applications where email = 'one@x.in';

-- admin: at most five selected
select test.act_as('00000000-0000-0000-0000-00000000000a');
select count(public.admin_set_status(id, 'selected')) from (select id from public.applications where email like 'n%' order by email limit 5) s \g /dev/null
select test.expect_error($$select public.admin_set_status((select id from public.applications where email = 'one@x.in'), 'selected')$$, 'selection_limit_reached');
select public.admin_set_status((select id from public.applications where email = 'n1@x.in'), 'completed') \g /dev/null
select test.expect_error($$select public.admin_set_status((select id from public.applications where email = 'one@x.in'), 'project_onboarding')$$, 'selection_limit_reached');
select test.ok((public.admin_dashboard()->>'selected')::int = 5, 'completed projects still hold a place');
select test.expect_error($$select public.admin_update_settings(6, true, '{"business_verification":99}')$$, 'invalid_weights');
select public.admin_update_settings(6, true, (select score_weights from public.campaign_settings)) \g /dev/null
select public.admin_set_status((select id from public.applications where email = 'one@x.in'), 'selected') \g /dev/null
select test.ok((public.admin_dashboard()->>'selected')::int = 6, 'admin can raise the limit');
select test.expect_error($$select public.admin_set_eligibility((select id from public.applications where email = 'one@x.in'), 'ineligible', 'x')$$, 'change_status_first');
reset role;
update public.applications set mobile = '9000000008' where email = 'one@x.in';
set role authenticated;
select test.act_as('00000000-0000-0000-0000-00000000000a');
select test.ok(count(*) = 1, 'duplicates matched on mobile') from public.admin_duplicates(array[(select id from public.applications where email = 'one@x.in')]);
select public.admin_delete_application((select id from public.applications where email = 'n7@x.in'), 'Privacy request') \g /dev/null
select test.ok(count(*) = 1, 'deletion stays in the audit log') from public.audit_log where action = 'application_deleted' and reference is not null;
select test.ok(count(*) = 1, 'settings change audited') from public.audit_log where action = 'settings_changed';
select public.admin_update_settings(6, false, (select score_weights from public.campaign_settings)) \g /dev/null
reset role;
set role service_role;
select test.expect_error($$select test.submit(gen_random_uuid(), 'late@x.in')$$, 'applications_closed');
select test.ok(test.submit('11111111-1111-1111-1111-111111111111', 'One@X.in')->>'created' = 'false', 'a retry still resolves after closing');
reset role;

-- a deactivated admin loses access immediately
update public.admin_users set active = false where user_id = '00000000-0000-0000-0000-00000000000a';
set role authenticated;
select test.ok(count(*) = 0, 'deactivated admin sees nothing') from public.applications;
reset role;

-- every table has RLS
select test.ok(bool_and(relrowsecurity), 'RLS enabled on every table') from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r';
