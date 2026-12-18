
-- ========== role helpers ==========
create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('owner','staff'));
$$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'owner');
$$;

-- new sign-ups get a 'pending' profile with no access until an owner approves them
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ========== quote numbers: BO-2026-001 ==========
create table public.quote_counters (
  year int primary key,
  last_number int not null default 0
);

create or replace function public.assign_quote_number() returns trigger
language plpgsql security definer set search_path = '' as $$
declare y int := extract(year from now())::int; n int; prefix text;
begin
  if new.number is null or new.number = '' then
    insert into public.quote_counters (year, last_number) values (y, 1)
      on conflict (year) do update set last_number = public.quote_counters.last_number + 1
      returning last_number into n;
    select coalesce(s.quote_prefix, 'BO') into prefix from public.settings s limit 1;
    new.number := coalesce(prefix, 'BO') || '-' || y || '-' || lpad(n::text, 3, '0');
  end if;
  if new.valid_until is null then
    new.valid_until := current_date + coalesce((select s.validity_days from public.settings s limit 1), 30);
  end if;
  return new;
end $$;

create trigger t_quotes_number before insert on public.quotes
  for each row execute function public.assign_quote_number();

-- ========== change log ==========
create or replace function public.log_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare rec jsonb; eid uuid;
begin
  if tg_op = 'DELETE' then rec := to_jsonb(old); else rec := to_jsonb(new); end if;
  begin eid := (rec->>'id')::uuid; exception when others then eid := null; end;
  if tg_table_name = 'quotes' and tg_op = 'UPDATE' and old.status is not distinct from new.status then
    return new;  -- only log status changes for quotes
  end if;
  insert into public.activity_log (actor, entity, entity_id, action, details)
  values (auth.uid(), tg_table_name, eid, lower(tg_op),
    case tg_op
      when 'UPDATE' then jsonb_build_object('old', to_jsonb(old), 'new', to_jsonb(new))
      when 'DELETE' then jsonb_build_object('old', to_jsonb(old))
      else jsonb_build_object('new', to_jsonb(new)) end);
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

create trigger t_log_services after insert or update or delete on public.services for each row execute function public.log_change();
create trigger t_log_packages after insert or update or delete on public.packages for each row execute function public.log_change();
create trigger t_log_client_types after insert or update or delete on public.client_types for each row execute function public.log_change();
create trigger t_log_settings after update on public.settings for each row execute function public.log_change();
create trigger t_log_quotes after insert or update or delete on public.quotes for each row execute function public.log_change();

-- ========== row level security ==========
do $$
declare t text;
begin
  foreach t in array array['profiles','settings','client_types','service_categories','services','packages',
    'package_items','text_blocks','timeline_phases','leads','clients','quotes','quote_options','quote_lines',
    'quote_text','quote_versions','payments','activity_log','quote_counters']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- profiles: team can see the team; only owners change roles
create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_member()));
create policy profiles_update on public.profiles for update to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

-- rate card & settings: team reads, owners edit
do $$
declare t text;
begin
  foreach t in array array['settings','client_types','service_categories','services','packages',
    'package_items','text_blocks','timeline_phases']
  loop
    execute format('create policy %I on public.%I for select to authenticated using ((select public.is_member()))', t || '_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select public.is_owner()))', t || '_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select public.is_owner())) with check ((select public.is_owner()))', t || '_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select public.is_owner()))', t || '_delete', t);
  end loop;
end $$;

-- day-to-day work: any approved team member
do $$
declare t text;
begin
  foreach t in array array['leads','clients','quotes','quote_options','quote_lines','quote_text','quote_versions','payments']
  loop
    execute format('create policy %I on public.%I for all to authenticated using ((select public.is_member())) with check ((select public.is_member()))', t || '_member', t);
  end loop;
end $$;

-- change log: owners read only; rows come from triggers
create policy activity_log_select on public.activity_log for select to authenticated
  using ((select public.is_owner()));
-- quote_counters: no policies, only the numbering trigger touches it

-- ========== client-facing functions (no login, by secret link) ==========
-- Returns a quote WITHOUT costs, margins or internal notes.
create or replace function public.get_public_quote(p_token uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare q public.quotes; result jsonb;
begin
  select * into q from public.quotes where public_token = p_token and status <> 'draft';
  if not found then return null; end if;

  if q.status = 'sent' then
    update public.quotes set status = 'viewed', first_viewed_at = coalesce(first_viewed_at, now())
      where id = q.id;
    q.status := 'viewed';
  end if;

  select jsonb_build_object(
    'number', q.number, 'title', q.title, 'summary', q.summary, 'status', q.status,
    'currency', q.currency, 'fx_rate', q.fx_rate, 'tax_rate', q.tax_rate, 'tax_label', q.tax_label,
    'discount_pct', q.discount_pct, 'surcharge_pct', q.surcharge_pct,
    'payment_schedule', q.payment_schedule, 'po_number', q.po_number,
    'valid_until', q.valid_until, 'selected_option_id', q.selected_option_id,
    'version', q.current_version, 'accepted_at', q.accepted_at,
    'client', (select jsonb_build_object('business_name', c.business_name, 'contact_name', c.contact_name)
               from public.clients c where c.id = q.client_id),
    'options', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'name', o.name,
                  'description', o.description, 'is_recommended', o.is_recommended) order by o.sort)
                from public.quote_options o where o.quote_id = q.id), '[]'::jsonb),
    'lines', coalesce((select jsonb_agg(jsonb_build_object('option_id', l.option_id, 'name', l.name,
                  'description', l.description, 'qty', l.qty, 'unit', l.unit, 'unit_price', l.unit_price) order by l.sort)
                from public.quote_lines l where l.quote_id = q.id), '[]'::jsonb),
    'text', coalesce((select jsonb_agg(jsonb_build_object('kind', t.kind, 'title', t.title, 'body', t.body) order by t.kind, t.sort)
                from public.quote_text t where t.quote_id = q.id), '[]'::jsonb),
    'company', (select jsonb_build_object('name', s.company_name, 'email', s.email, 'whatsapp', s.whatsapp,
                  'phone', s.phone, 'address', s.address, 'rc_number', s.rc_number, 'logo_url', s.logo_url,
                  'bank_details', s.bank_details)
                from public.settings s limit 1)
  ) into result;
  return result;
end $$;

-- Client accepts one option by secret link.
create or replace function public.accept_public_quote(p_token uuid, p_option_id uuid, p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare q public.quotes;
begin
  select * into q from public.quotes where public_token = p_token for update;
  if not found then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
  if q.status not in ('sent','viewed') then return jsonb_build_object('ok', false, 'error', 'not_open'); end if;
  if q.valid_until is not null and q.valid_until < current_date then
    update public.quotes set status = 'expired' where id = q.id;
    return jsonb_build_object('ok', false, 'error', 'expired');
  end if;
  if p_option_id is not null and not exists
     (select 1 from public.quote_options o where o.id = p_option_id and o.quote_id = q.id) then
    return jsonb_build_object('ok', false, 'error', 'bad_option');
  end if;
  if coalesce(trim(p_name), '') = '' or length(p_name) > 200 then
    return jsonb_build_object('ok', false, 'error', 'name_required');
  end if;
  update public.quotes
     set status = 'accepted', accepted_at = now(), accepted_by_name = trim(p_name),
         selected_option_id = coalesce(p_option_id, selected_option_id)
   where id = q.id;
  return jsonb_build_object('ok', true, 'number', q.number);
end $$;

-- lock down function execution
revoke execute on function public.get_public_quote(uuid) from public;
revoke execute on function public.accept_public_quote(uuid, uuid, text) from public;
grant execute on function public.get_public_quote(uuid) to anon, authenticated;
grant execute on function public.accept_public_quote(uuid, uuid, text) to anon, authenticated;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.assign_quote_number() from public, anon, authenticated;
revoke execute on function public.log_change() from public, anon, authenticated;
revoke execute on function public.is_member() from public, anon;
revoke execute on function public.is_owner() from public, anon;
grant execute on function public.is_member() to authenticated;
grant execute on function public.is_owner() to authenticated;;
