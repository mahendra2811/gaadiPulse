-- Scoped multi-vehicle analytics and safe Owner-only creator filtering.
-- This remains SECURITY INVOKER for ledger/document reads so existing RLS
-- policies, pilot history windows, and vehicle permissions remain authoritative.
create index fuel_vehicle_creator_event_insights
  on public.fuel_logs(vehicle_id, created_by, event_at)
  where status <> 'ARCHIVED';
create index expense_vehicle_creator_event_insights
  on public.expenses(vehicle_id, created_by, event_at)
  where status <> 'ARCHIVED';
create index expense_vehicle_category_event_insights
  on public.expenses(
    vehicle_id,
    (coalesce(nullif(payload->>'category',''), 'OTHER')),
    event_at
  ) where status <> 'ARCHIVED';
create index document_vehicle_status_insights
  on public.documents(vehicle_id, status)
  where status <> 'ARCHIVED';

create or replace function public.insights_aggregate_scoped(
  p_vehicles uuid[],
  p_start date default null,
  p_end date default null,
  p_bucket text default 'day',
  p_creator uuid default null,
  p_record_type text default null,
  p_category text default null
) returns table (
  vehicle_id uuid,
  record_type text,
  bucket text,
  currency_code text,
  amount_minor text,
  record_count bigint,
  category text,
  quantity_unit text,
  quantity text,
  unit_price_minor text
)
language plpgsql stable security invoker set search_path = '' as $$
begin
  if coalesce(cardinality(p_vehicles), 0) < 1 or cardinality(p_vehicles) > 10 then
    raise exception 'INVALID_VEHICLE_FILTER';
  end if;
  if p_bucket not in ('day', 'week', 'month', 'quarter', 'year')
     or (p_start is not null and p_end is not null and p_start > p_end)
     or p_record_type not in ('fuel', 'expenses') and p_record_type is not null then
    raise exception 'INVALID_INSIGHTS_FILTER';
  end if;
  if p_creator is not null and exists (
    select 1 from unnest(p_vehicles) selected(id)
    where not public.is_vehicle_owner(selected.id)
  ) then
    raise exception 'OWNER_REQUIRED' using errcode = '42501';
  end if;

  return query
  with vehicle_scope as materialized (
    select distinct v.id, v.timezone
    from public.vehicles v
    where v.id = any(p_vehicles) and v.archived_at is null
      and public.has_vehicle_permission(v.id, 'reports.read')
  ), financial as (
    select f.vehicle_id, 'fuel'::text as record_type,
      (f.event_at at time zone v.timezone)::date as event_date,
      f.currency_code, f.amount_minor::numeric as amount_minor,
      null::text as category,
      nullif(f.payload->>'unit','') as quantity_unit,
      coalesce(nullif(f.payload->>'quantity','')::numeric, 0) as quantity,
      coalesce(
        nullif(f.payload->>'unit_price_minor','')::numeric,
        nullif(f.payload->>'unit_price_paise','')::numeric
      ) as unit_price_minor
    from public.fuel_logs f
    join vehicle_scope v on v.id = f.vehicle_id
    where f.status <> 'ARCHIVED'
      and (p_record_type is null or p_record_type = 'fuel')
      and (p_creator is null or f.created_by = p_creator)
      and public.has_vehicle_permission(v.id, 'fuel.read')
      and (p_start is null or f.event_at >= (p_start::timestamp at time zone v.timezone))
      and (p_end is null or f.event_at < ((p_end + 1)::timestamp at time zone v.timezone))
    union all
    select e.vehicle_id, 'expenses'::text,
      (e.event_at at time zone v.timezone)::date,
      e.currency_code, e.amount_minor::numeric,
      coalesce(nullif(e.payload->>'category',''), 'OTHER'),
      null::text, null::numeric, null::numeric
    from public.expenses e
    join vehicle_scope v on v.id = e.vehicle_id
    where e.status <> 'ARCHIVED'
      and (p_record_type is null or p_record_type = 'expenses')
      and (p_creator is null or e.created_by = p_creator)
      and (p_category is null or coalesce(nullif(e.payload->>'category',''), 'OTHER') = p_category)
      and public.has_vehicle_permission(v.id, 'expenses.read')
      and (p_start is null or e.event_at >= (p_start::timestamp at time zone v.timezone))
      and (p_end is null or e.event_at < ((p_end + 1)::timestamp at time zone v.timezone))
  ), bucketed as (
    select f.*, case p_bucket
      when 'day' then f.event_date::text
      when 'week' then date_trunc('week', f.event_date::timestamp)::date::text
      when 'month' then to_char(f.event_date, 'YYYY-MM')
      when 'quarter' then to_char(f.event_date, 'YYYY') || '-Q' || extract(quarter from f.event_date)::integer::text
      when 'year' then to_char(f.event_date, 'YYYY')
    end as period
    from financial f
  )
  select b.vehicle_id, b.record_type, b.period, b.currency_code,
    sum(b.amount_minor)::text, count(*)::bigint, b.category,
    b.quantity_unit, sum(b.quantity)::text,
    case when b.quantity_unit is null or sum(b.quantity) <= 0 then null
      else (sum(b.amount_minor) / sum(b.quantity))::text end
  from bucketed b
  group by b.vehicle_id, b.record_type, b.period, b.currency_code, b.category, b.quantity_unit
  order by b.vehicle_id, b.period, b.record_type, b.currency_code, b.category nulls first, b.quantity_unit nulls first;
end;
$$;
revoke all on function public.insights_aggregate_scoped(uuid[],date,date,text,uuid,text,text) from public, anon;
grant execute on function public.insights_aggregate_scoped(uuid[],date,date,text,uuid,text,text) to authenticated;

-- Expose creator names only to vehicle Owners and only for records in their
-- selected vehicles. Email addresses and unrelated profile data are excluded.
create function public.insights_creators(p_vehicles uuid[])
returns table(creator_id uuid, display_name text)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.require_verified();
  if coalesce(cardinality(p_vehicles), 0) < 1 or cardinality(p_vehicles) > 10 then
    raise exception 'INVALID_VEHICLE_FILTER';
  end if;
  if exists (
    select 1 from unnest(p_vehicles) selected(id)
    where not public.is_vehicle_owner(selected.id)
       or not public.has_vehicle_permission(selected.id, 'reports.read')
  ) then
    raise exception 'OWNER_REQUIRED' using errcode = '42501';
  end if;
  return query
  with authors as (
    select f.created_by from public.fuel_logs f
      where f.vehicle_id = any(p_vehicles) and f.status <> 'ARCHIVED'
    union
    select e.created_by from public.expenses e
      where e.vehicle_id = any(p_vehicles) and e.status <> 'ARCHIVED'
  )
  select a.created_by,
    coalesce(nullif(trim(p.display_name), ''), 'Vehicle member')
  from authors a join public.profiles p on p.id = a.created_by
  order by 2, 1;
end;
$$;
revoke all on function public.insights_creators(uuid[]) from public, anon;
grant execute on function public.insights_creators(uuid[]) to authenticated;

-- Metadata-only upcoming and expired document summary. It returns no document
-- contents or identifiers and enforces both report and document permissions.
create function public.insights_document_summary(p_vehicles uuid[])
returns table(vehicle_id uuid, total_count bigint, upcoming_count bigint, overdue_count bigint, without_expiry_count bigint)
language sql stable security invoker set search_path = '' as $$
  select v.id,
    count(docs.document_id),
    count(docs.document_id) filter (where docs.due_date >= (now() at time zone v.timezone)::date
      and docs.due_date <= (now() at time zone v.timezone)::date + 30),
    count(docs.document_id) filter (where docs.due_date < (now() at time zone v.timezone)::date),
    count(docs.document_id) filter (where docs.due_date is null)
  from public.vehicles v
  left join lateral (
    select d.id as document_id, case
      when nullif(d.payload->>'due_at', '') is null then null
      else (d.payload->>'due_at')::timestamptz at time zone v.timezone
    end::date as due_date
    from public.documents d
    where d.vehicle_id = v.id and d.status <> 'ARCHIVED'
      and public.has_vehicle_permission(v.id, 'documents.read')
  ) docs on true
  where v.id = any(p_vehicles) and v.archived_at is null
    and public.has_vehicle_permission(v.id, 'reports.read')
  group by v.id, v.timezone;
$$;
revoke all on function public.insights_document_summary(uuid[]) from public, anon;
grant execute on function public.insights_document_summary(uuid[]) to authenticated;
