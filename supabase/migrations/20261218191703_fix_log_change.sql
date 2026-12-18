
create or replace function public.log_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare rec jsonb; eid uuid;
begin
  if tg_op = 'DELETE' then rec := to_jsonb(old); else rec := to_jsonb(new); end if;
  begin eid := (rec->>'id')::uuid; exception when others then eid := null; end;
  if tg_table_name = 'quotes' and tg_op = 'UPDATE' then
    if (to_jsonb(old)->>'status') is not distinct from (to_jsonb(new)->>'status') then
      return new;  -- only log status changes for quotes
    end if;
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
revoke execute on function public.log_change() from public, anon, authenticated;;
