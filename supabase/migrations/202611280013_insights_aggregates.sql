-- Bounded analytics aggregation. Existing RLS policies remain the authority:
-- this function is SECURITY INVOKER and never accepts an account/user id.
alter table public.fuel_logs add column event_at timestamptz;
alter table public.expenses add column event_at timestamptz;

-- Archived ledger rows are immutable by the existing guard_ledger_deletion
-- trigger. They are excluded from analytics, so leave their new snapshot column
-- null instead of bypassing that protection to backfill historical deleted data.
update public.fuel_logs
  set event_at = coalesce(nullif(payload->>'event_at','')::timestamptz, created_at)
  where status <> 'ARCHIVED';
update public.expenses
  set event_at = coalesce(nullif(payload->>'event_at','')::timestamptz, created_at)
  where status <> 'ARCHIVED';

create index fuel_vehicle_event_range_insights
  on public.fuel_logs(vehicle_id, event_at, currency_code)
  where status <> 'ARCHIVED';
create index expense_vehicle_event_range_insights
  on public.expenses(vehicle_id, event_at, currency_code)
  where status <> 'ARCHIVED';

create function public.sync_financial_event_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.event_at := coalesce(nullif(new.payload->>'event_at','')::timestamptz, new.created_at);
  return new;
end;
$$;
create trigger sync_fuel_event_at before insert or update of payload, created_at
  on public.fuel_logs for each row execute function public.sync_financial_event_at();
create trigger sync_expense_event_at before insert or update of payload, created_at
  on public.expenses for each row execute function public.sync_financial_event_at();

create or replace function public.insights_aggregate(
  p_vehicle uuid,
  p_start date default null,
  p_end date default null,
  p_bucket text default 'day'
) returns table (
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
language sql stable security invoker set search_path = '' as $$
  with vehicle_scope as materialized (
    select v.id, v.timezone
    from public.vehicles v
    where v.id = p_vehicle and v.archived_at is null
      and public.has_vehicle_permission(v.id, 'reports.read')
  ), financial as (
    select 'fuel'::text as record_type,
      (f.event_at at time zone v.timezone)::date as event_date,
      f.currency_code,
      f.amount_minor::numeric as amount_minor,
      null::text as category,
      nullif(f.payload->>'unit','') as quantity_unit,
      nullif(f.payload->>'quantity','')::numeric as quantity,
      coalesce(nullif(f.payload->>'unit_price_minor','')::numeric, nullif(f.payload->>'unit_price_paise','')::numeric) as unit_price_minor
    from public.fuel_logs f
    join vehicle_scope v on v.id = f.vehicle_id
    where f.status <> 'ARCHIVED'
      and public.has_vehicle_permission(v.id, 'fuel.read')
      and (p_start is null or f.event_at >= (p_start::timestamp at time zone v.timezone))
      and (p_end is null or f.event_at < ((p_end + 1)::timestamp at time zone v.timezone))
    union all
    select 'expenses'::text,
      (e.event_at at time zone v.timezone)::date,
      e.currency_code,
      e.amount_minor::numeric,
      coalesce(nullif(e.payload->>'category',''), 'OTHER'),
      null::text,
      null::numeric,
      null::numeric
    from public.expenses e
    join vehicle_scope v on v.id = e.vehicle_id
    where e.status <> 'ARCHIVED'
      and public.has_vehicle_permission(v.id, 'expenses.read')
      and (p_start is null or e.event_at >= (p_start::timestamp at time zone v.timezone))
      and (p_end is null or e.event_at < ((p_end + 1)::timestamp at time zone v.timezone))
  ), bucketed as (
    select f.*, case p_bucket
      when 'day' then f.event_date::text
      when 'week' then (date_trunc('week', f.event_date::timestamp)::date)::text
      when 'month' then to_char(f.event_date, 'YYYY-MM')
      when 'quarter' then to_char(f.event_date, 'YYYY') || '-Q' || extract(quarter from f.event_date)::integer::text
      when 'year' then to_char(f.event_date, 'YYYY')
    end as bucket
    from financial f
    where p_bucket in ('day', 'week', 'month', 'quarter', 'year')
      and (p_start is null or p_end is null or p_start <= p_end)
  )
  select b.record_type, b.bucket, b.currency_code,
    sum(b.amount_minor)::text, count(*)::bigint, b.category,
    b.quantity_unit, sum(b.quantity)::text,
    case when b.quantity_unit is null then null
      else avg(b.unit_price_minor)::text end
  from bucketed b
  group by b.record_type, b.bucket, b.currency_code, b.category, b.quantity_unit
  order by b.bucket, b.record_type, b.currency_code, b.category nulls first, b.quantity_unit nulls first;
$$;
revoke all on function public.insights_aggregate(uuid,date,date,text) from public, anon;
grant execute on function public.insights_aggregate(uuid,date,date,text) to authenticated;
