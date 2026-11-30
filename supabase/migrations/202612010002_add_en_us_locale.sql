-- Add US English as a selectable profile locale. Existing profiles are unchanged.
insert into public.supported_locales
  (code, language_code, region_code, direction, active, catalog_version)
values
  ('en-US', 'en', 'US', 'ltr', true, '2026-12-en-US')
on conflict (code) do update
set language_code = excluded.language_code,
    region_code = excluded.region_code,
    direction = excluded.direction,
    active = excluded.active,
    catalog_version = excluded.catalog_version;
