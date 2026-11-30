-- A single Hybrid choice supports petrol fills and external charging.
-- Keep PLUGIN_HYBRID valid for vehicles saved before this change.
create or replace function public.enforce_vehicle_fuel_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile text;
  fuel text := new.payload->>'energy_type';
  units text := new.payload->>'unit';
  allowed text[];
begin
  select energy_type into profile from public.vehicles
  where id = new.vehicle_id for share;
  if not found then raise exception 'INVALID_VEHICLE'; end if;
  if units is distinct from (
    case when fuel = 'ELECTRIC' then 'KWH'
         when fuel in ('CNG', 'HYDROGEN') then 'KG'
         else 'L' end
  ) then raise exception 'FUEL_UNIT_INVALID'; end if;

  -- Historical entries keep their original physical fuel after a profile edit.
  if TG_OP = 'UPDATE' then
    if old.vehicle_id = new.vehicle_id
       and old.payload->>'energy_type' = fuel
       and old.payload->>'unit' = units then return new; end if;
  end if;

  allowed := case profile
    when 'PETROL_CNG' then array['PETROL', 'CNG']
    when 'PETROL_LPG' then array['PETROL', 'LPG']
    when 'HYBRID' then array['PETROL', 'ELECTRIC']
    when 'DIESEL_HYBRID' then array['DIESEL']
    when 'PLUGIN_HYBRID' then array['PETROL', 'ELECTRIC']
    else array[profile] end;
  if fuel is null or not (fuel = any(allowed)) then
    raise exception 'VEHICLE_FUEL_MISMATCH';
  end if;
  return new;
end;
$$;

revoke all on function public.enforce_vehicle_fuel_profile() from public, anon, authenticated;
